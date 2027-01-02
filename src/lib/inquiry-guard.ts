// lib/inquiry-guard.ts
// Canonical inquiry guard for the empire (TDL #455). Do not fork per-vertical.

import { can } from "./tier-capabilities";

const EMAIL_RE = /^[^\s@<>,;:\\"]+@[^\s@]+\.[^\s@]+$/;
const DOMAIN_LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

// Scraper placeholders / known junk — treat as "no email".
const JUNK_EMAILS = new Set([
  "john@doe.com", "jane@doe.com", "test@test.com",
  "example@example.com", "email@email.com", "info@example.com",
]);

export function isValidEmail(email?: string | null): boolean {
  if (typeof email !== "string" || /[\r\n]/.test(email)) return false;
  const e = email.trim().toLowerCase();
  if (e.length > 254 || !EMAIL_RE.test(e)) return false;
  const [local, domain] = e.split("@");
  if (local.length > 64 || local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
  if (!domain.split(".").every((label) => DOMAIN_LABEL.test(label))) return false;
  if (JUNK_EMAILS.has(e)) return false;
  if (e.endsWith("@doe.com") || e.endsWith("@example.com")) return false;
  return true;
}

// Service role only. Never include owner_email in the public listing projection.
export const INQUIRY_COLUMNS =
  "id, slug, name, owner_email, is_claimed, is_active, is_published, tier, subscription_tier";

interface InquiryListing {
  is_claimed?: boolean | null;
  is_active?: boolean | null;
  is_published?: boolean | null;
  owner_email?: string | null;
  tier?: string | null;
  subscription_tier?: string | null;
}

// A pending claim can already have an owner_email. Only verification sets
// is_claimed, so a legacy claimed flag cannot fill in a missing value.
export function isInquiryClaimed(listing: InquiryListing): boolean {
  return listing.is_claimed === true;
}

// A paid subscription is required even when the operational tier looks paid.
// Only known normal operational values can coexist with that subscription.
// This rejects paused, payment_hold, payment_error_review and future holds.
export function inquiryRecipient(listing?: InquiryListing | null): string | null {
  if (
    !listing ||
    !isInquiryClaimed(listing) ||
    listing.is_active !== true ||
    listing.is_published !== true ||
    !can(listing.subscription_tier, "lead_forwarding")
  ) return null;

  const tier = listing.tier;
  if (
    tier != null &&
    !["seed", "free", "claimed"].includes(tier) &&
    !can(tier, "lead_forwarding")
  ) return null;

  const owner = listing.owner_email;
  return typeof owner === "string" && isValidEmail(owner) ? owner.trim() : null;
}

// Heuristic: the random-token bot signature (no spaces, long, mixed-case, vowel-starved).
function looksLikeRandomToken(s?: string): boolean {
  if (!s) return false;
  const t = s.trim();
  if (/\s/.test(t)) return false; // has spaces -> real human text
  if (t.length < 12) return false; // short single words are fine
  const letters = t.replace(/[^a-z]/gi, "");
  if (letters.length < 8) return false;
  const vowels = (letters.match(/[aeiou]/gi) || []).length;
  const vowelRatio = vowels / letters.length;
  const mixedCase = /[a-z]/.test(t) && /[A-Z]/.test(t);
  return mixedCase && vowelRatio < 0.25;
}

export type InquiryInput = {
  name?: string;
  email?: string;
  message?: string;
  honeypot?: string; // hidden field, must be empty for humans (Wave 2)
  renderedAt?: number; // epoch ms the form was rendered (Wave 2)
};

// SILENT DROP: honeypot tripped or impossibly-fast submit -> return ok:true silently,
// never tipping the bot. Does NOT include the email check — a malformed submitter
// email is a human typo and gets a 400 at the route so the visitor can fix it.
export function shouldSilentDrop(input: InquiryInput): boolean {
  if (input.honeypot && input.honeypot.trim() !== "") return true;
  if (typeof input.renderedAt === "number" && Date.now() - input.renderedAt < 2500) return true; // sub-2.5s = bot
  return false;
}

// QUARANTINE: store as spam_review, do not forward/notify. Fuzzy, so never drop.
export function looksLikeBotContent(input: InquiryInput): boolean {
  return looksLikeRandomToken(input.name) || looksLikeRandomToken(input.message);
}
