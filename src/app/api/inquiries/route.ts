import { NextRequest, NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { sendEmail, renderTemplate } from "@/lib/email/sender";
import {
  shouldSilentDrop,
  isValidEmail,
  looksLikeBotContent,
  INQUIRY_COLUMNS,
  inquiryRecipient,
} from "@/lib/inquiry-guard";
import { COUNTRY } from "@/lib/country";
import { recordDelivery } from "@/lib/inquiry-delivery";
import { SITE_URL } from "@/lib/constants";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      listing_id,
      name,
      email,
      phone,
      mortgage_type,
      message,
      honeypot,
      renderedAt,
    } = body;

    // Silent drop — honeypot / sub-2.5s only. Return ok so bots learn nothing (TDL #455 W1).
    if (shouldSilentDrop({ honeypot, renderedAt })) {
      return NextResponse.json({ success: true });
    }

    // Validate required fields
    if (!name || !email || !listing_id) {
      return NextResponse.json(
        { error: "Name, email, and listing are required." },
        { status: 400 }
      );
    }

    // Malformed/junk submitter email -> 400 so a human typo is correctable.
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const supabase = await createServiceRoleClient();

    const { data: listing, error: lookupError } = await supabase
      .from("mortgage_listings")
      .select(INQUIRY_COLUMNS)
      .eq("country", COUNTRY)
      .eq("id", listing_id)
      .single();

    const forwardTo = inquiryRecipient(listing);
    if (lookupError || !listing || !forwardTo) {
      return NextResponse.json(
        { error: "This listing is not accepting inquiries." },
        { status: 403 }
      );
    }

    const status = looksLikeBotContent({ name, message, email }) ? "spam_review" : "new";
    const { data: inquiry, error: inquiryError } = await supabase
      .from("mortgage_inquiries")
      .insert({
        listing_id: listing.id,
        sender_name: name,
        sender_email: email,
        sender_phone: phone || null,
        loan_type: mortgage_type || null,
        message: message || "",
        status,
      })
      .select("id")
      .single();

    if (inquiryError || !inquiry) {
      console.error("Error inserting inquiry:", inquiryError);
      return NextResponse.json(
        { error: "Failed to submit inquiry. Please try again." },
        { status: 500 }
      );
    }

    // tdl455canary / SMOKE_TEST: skip real dispatch for test traffic; the disposition row still persists.
    const testPrefix = (listing.slug || "").startsWith("zz-test-") ? "[TEST] " : "";
    const smoke = /tdl455canary/i.test(email || "") || process.env.SMOKE_TEST === "1";

    // Quarantined spam: stored, never forwarded, never notified.
    if (status === "spam_review") {
      return NextResponse.json({ success: true, id: inquiry.id, forwarded: false });
    }

    let notifyRes: Awaited<ReturnType<typeof sendEmail>> | null = null;
    if (!smoke) {
      const { data: notificationTemplate, error: notificationTemplateError } =
        await supabase
          .from("mortgage_email_templates")
          .select("*")
          .eq("name", "inquiry_notification")
          .single();

      if (notificationTemplateError || !notificationTemplate) {
        console.error(
          "Error loading inquiry_notification template:",
          notificationTemplateError
        );
      }

      if (notificationTemplate) {
        const templateVars: Record<string, string> = {
          broker_name: listing.name,
          inquirer_name: name,
          inquirer_email: email,
          inquirer_phone: phone || "Not provided",
          mortgage_type: mortgage_type || "Not specified",
          message: message || "No message provided",
          // TDL #1296: the stored inquiry_notification template uses these names; without them the broker
          // received raw {{placeholders}} and no sender contact details.
          sender_name: name,
          sender_email: email,
          sender_phone: phone || "Not provided",
          loan_type: mortgage_type || "Not specified",
          dashboard_url: `${SITE_URL}/owner/login`,
        };
        const html = renderTemplate(notificationTemplate.html_body, templateVars);
        const subject = renderTemplate(notificationTemplate.subject, templateVars);
        notifyRes = await sendEmail({
          to: forwardTo,
          subject: `${testPrefix}${subject}`,
          html,
          templateName: "inquiry_notification",
          metadata: { inquiry_id: inquiry.id, listing_id },
        });
      }

      // TDL #1296: record the lead-forward outcome on the ledger row; [INQUIRY-ALERT] the operator on failure.
      await recordDelivery({
        inquiryId: inquiry.id,
        slug: listing.slug,
        forwardTo,
        ownerEmail: listing.owner_email,
        status: notifyRes?.success ? "sent" : "failed",
        messageId: notifyRes?.id,
        error: notifyRes ? notifyRes.error : "inquiry_notification template missing",
      });

      // Branded confirmation to the inquirer.
      const { data: confirmationTemplate, error: confirmationTemplateError } =
        await supabase
          .from("mortgage_email_templates")
          .select("*")
          .eq("name", "inquiry_confirmation")
          .single();

      if (confirmationTemplateError || !confirmationTemplate) {
        console.error(
          "Error loading inquiry_confirmation template:",
          confirmationTemplateError
        );
      }

      if (confirmationTemplate) {
        const confirmVars: Record<string, string> = {
          inquirer_name: name,
          broker_name: listing.name,
          mortgage_type: mortgage_type || "Not specified",
          sender_name: name,
          loan_type: mortgage_type || "Not specified",
        };
        const html = renderTemplate(confirmationTemplate.html_body, confirmVars);
        const subject = renderTemplate(confirmationTemplate.subject, confirmVars);
        const confirmRes = await sendEmail({
          to: email,
          subject: `${testPrefix}${subject}`,
          html,
          templateName: "inquiry_confirmation",
          metadata: { inquiry_id: inquiry.id, listing_id },
        });
        // The visitor copy is non-critical; a failure is logged (and in mortgage_email_log), never swallowed.
        if (!confirmRes.success) console.error("[inquiry] confirmation send failed", inquiry.id, confirmRes.error);
      }
    }

    return NextResponse.json({ success: true, id: inquiry.id, forwarded: notifyRes?.success === true });
  } catch (error) {
    console.error("Inquiry API error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
