import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { beforeEach, test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { inquiryRecipient } from "../src/lib/inquiry-guard";

process.env.NEXT_PUBLIC_COUNTRY ||= "US";
process.env.SMOKE_TEST = "0";
Object.assign(globalThis, { React });
global.fetch = async () => { throw Error("Unexpected network request"); };

const paid = {
  id: "broker-id", name: "Broker", slug: "broker", country: process.env.NEXT_PUBLIC_COUNTRY,
  is_claimed: true, claimed: false, is_active: true, is_published: true,
  tier: "free", subscription_tier: "reviews_plus", is_premium: true,
  owner_email: " owner@broker.test ", email: "scraped@broker.test",
};
const visitor = { listing_id: paid.id, name: "Visitor", email: "visitor@client.test" };
const savedLead = { id: "old", sender_email: "saved@client.test", created_at: "2026-12-01" };
let row: Record<string, unknown> | null;
let lookupError: boolean;
const calls: string[] = [];
const sent: { to: string; templateName: string }[] = [];
const inserted: Record<string, unknown>[] = [];

beforeEach(() => {
  row = { ...paid };
  lookupError = false;
  calls.length = sent.length = inserted.length = 0;
});

function database(privileged: boolean) {
  return {
    from(table: string) {
      calls.push(table);
      const filters: Record<string, unknown> = {};
      let ownerLookup = false;
      return {
        select(columns: string) {
          if (table === "mortgage_listings") {
            if (!privileged) assert.doesNotMatch(columns, /\bowner_email\b/);
            else if (columns === "*") ownerLookup = true;
            else assert.deepEqual(columns.split(/,\s*/).sort(), [
              "id", "is_active", "is_claimed", "is_published",
              "name", "owner_email", "slug", "subscription_tier", "tier",
            ]);
          }
          return this;
        },
        eq(key: string, value: unknown) { filters[key] = value; return this; },
        neq() { return this; },
        order() { return this; },
        limit() {
          assert.equal(filters.listing_id, paid.id);
          return { data: [savedLead] };
        },
        insert(data: Record<string, unknown>) {
          assert.equal(table, "mortgage_inquiries");
          inserted.push(data);
          return this;
        },
        single() {
          if (table === "owner_session_meta") return { data: { revoked_at: null } };
          if (table === "mortgage_email_templates") return { data: { subject: "Inquiry", html_body: "Body" } };
          if (table === "mortgage_inquiries") return { data: { id: "new" } };
          assert.equal(table, "mortgage_listings");
          if (ownerLookup) {
            assert.equal(filters.slug, paid.slug);
            assert.equal(filters.owner_auth_token, "fixture");
          } else {
            assert.equal(filters.country, paid.country);
          }
          assert.ok(filters.id === paid.id || filters.slug === paid.slug);
          if (!privileged) return { data: { ...row, owner_email: undefined } };
          return { data: row, error: lookupError ? { message: "lookup failed" } : null };
        },
        maybeSingle() { return this.single(); },
      };
    },
  };
}

// As in the sitemap tests, install mocks before loading the real routes.
const require = createRequire(import.meta.url);
function mockModule(path: string, exports: object) {
  const id = require.resolve(path);
  require.cache[id] = { id, filename: id, loaded: true, exports } as NodeModule;
}
const admin = database(true);
mockModule("../src/lib/supabase/server", {
  createServiceRoleClient: () => admin,
  createServerSupabaseClient: () => database(false),
});
mockModule("../src/lib/supabase-admin", { supabaseAdmin: admin, LISTINGS_TABLE: "mortgage_listings" });
mockModule("../src/lib/email/sender", {
  renderTemplate: (value: string) => value,
  sendEmail: (mail: typeof sent[number]) => {
    sent.push({ to: mail.to, templateName: mail.templateName });
    return { success: true, id: "sent" };
  },
});
mockModule("../src/lib/inquiry-delivery", { recordDelivery: () => calls.push("delivery") });
// Exercise the real owner lookup and its projection, including secret stripping.
mockModule("next/headers", {
  cookies: () => ({ get: () => ({ value: paid.slug + ":fixture" }) }),
});
mockModule("../src/lib/knowledge", { getEnrichment: () => null });
mockModule("../src/lib/listing-photos", { listPhotosForListing: () => ({ photos: [] }) });
mockModule("../src/lib/owner-surface", { handOffIfCentralOnly: () => null });
mockModule("../src/lib/owner-location-edit", {
  addressEditClass: () => null, addressEditAllowed: () => false,
});
for (const component of ["ListingStrengthCard", "GbpConnectCard", "NextStepCard", "OwnerLogoutButton", "ReviewKit"]) {
  mockModule("../src/components/" + component, { __esModule: true, default: () => null });
}

const { POST } = require("../src/app/api/inquiries/route");
const { GET } = require("../src/app/api/owner/leads/route");
const listingPage = require("../src/app/listing/[slug]/page").default;
const ownerPage = require("../src/app/owner/[slug]/page").default;
const props = { params: Promise.resolve({ slug: paid.slug }), searchParams: Promise.resolve({}) };
const submit = () => POST({ json: async () => ({ ...visitor, owner_email: "spoof@broker.test" }) });

const denied = {
  "free unclaimed": { subscription_tier: "free", is_claimed: false },
  "free claimed even with premium and paid operational tier": { subscription_tier: "free", tier: "growth" },
  "missing subscription": { subscription_tier: null, tier: "website" },
  "unknown subscription": { subscription_tier: "mystery" },
  "unknown operational tier": { tier: "unknown" },
  "paid but unclaimed": { is_claimed: false, claimed: true },
  "missing verification despite legacy claim": { is_claimed: null, claimed: true },
  "payment hold": { tier: "payment_hold" },
  "payment review": { tier: "payment_error_review" },
  "subscription review": { subscription_tier: "payment_error_review" },
  "paused subscription": { subscription_tier: "paused" },
  "paused listing": { tier: "paused" },
  "inactive": { is_active: false },
  "unpublished": { is_published: false },
  "missing publication flag": { is_published: null },
  "missing owner email despite scraped address": { owner_email: null },
  "invalid email": { owner_email: "broken" },
  "malformed domain": { owner_email: "owner@broker..test" },
  "multiple addresses": { owner_email: "owner@broker.test,other@broker.test" },
  "placeholder email": { owner_email: "test@test.com" },
};
for (const [label, overrides] of Object.entries(denied)) {
  test(label + " fails the gate and POST without side effects", async () => {
    const listing = { ...paid, ...overrides };
    row = listing;
    assert.equal(inquiryRecipient(listing), null);
    assert.equal((await submit()).status, 403);
    assert.deepEqual(calls, ["mortgage_listings"]);
    assert.deepEqual(inserted, []);
    assert.deepEqual(sent, []);
  });
}

test("missing listing or error even with partial data fails closed", async () => {
  lookupError = true;
  assert.equal((await submit()).status, 403);
  lookupError = false;
  row = null;
  assert.equal((await submit()).status, 403);
  assert.deepEqual(calls, ["mortgage_listings", "mortgage_listings"]);
  assert.deepEqual(sent, []);
});

test("verified claims support legacy plans and current pricing IDs", () => {
  for (const subscription_tier of [
    "reviews", "reviews_plus", "leads_plus", "website", "growth", "sales-team",
    "sales_team", "agentic", "agentic-growth-engine", "Sales Team + Agentic Workforce",
  ]) {
    assert.equal(inquiryRecipient({ ...paid, subscription_tier }),
      paid.owner_email.trim(), subscription_tier);
  }
});

test("paid POST stores once, forwards to the stored owner and confirms to the visitor", async () => {
  assert.equal((await submit()).status, 200);
  assert.equal(inserted.length, 1);
  assert.equal(inserted[0].listing_id, paid.id);
  assert.deepEqual(sent, [
    { to: paid.owner_email.trim(), templateName: "inquiry_notification" },
    { to: visitor.email, templateName: "inquiry_confirmation" },
  ]);
  assert.ok(calls.includes("delivery"));
});

test("listing form, sidebar, FAQ and claim prompt follow eligibility", async () => {
  const render = async () => renderToStaticMarkup(await listingPage(props));
  const html = await render();
  assert.match(html, /id="inquiry-email"/);
  assert.match(html, /href="#inquiry-form"/);
  assert.doesNotMatch(html, /owner@broker|Claim your free listing here/);
  lookupError = true;
  assert.doesNotMatch(await render(), /inquiry-form|inquiry-email|inquiry form/i);
  lookupError = false;
  row = { ...paid, subscription_tier: "free" };
  assert.doesNotMatch(await render(), /inquiry-form|inquiry-email|inquiry form|Claim your free listing here/i);
  row.is_claimed = false;
  const unclaimed = await render();
  assert.match(unclaimed, /Claim your free listing here/);
  assert.doesNotMatch(unclaimed, /inquiry-form|inquiry-email|inquiry form/i);
});

test("owner portal and API stop reading historical details after downgrade", async () => {
  assert.match(renderToStaticMarkup(await ownerPage(props)), /saved@client.test/);
  assert.deepEqual(await (await GET()).json(), { leads: [savedLead] });
  calls.length = 0;
  row = { ...paid, subscription_tier: "free" };
  assert.doesNotMatch(renderToStaticMarkup(await ownerPage(props)), /saved@client.test|Inquiries/);
  assert.equal((await GET()).status, 403);
  assert.ok(!calls.includes("mortgage_inquiries"));
});

test("owner page hides details when verification or country is missing", async () => {
  for (const overrides of [{ is_claimed: null, claimed: true }, { country: null }]) {
    row = { ...paid, ...overrides };
    assert.doesNotMatch(renderToStaticMarkup(await ownerPage(props)), />Inquiries</);
  }
  assert.ok(!calls.includes("mortgage_inquiries"));
});
