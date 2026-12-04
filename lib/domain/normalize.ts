import type { Lead } from "./types";
export const normalizeEmail = (v?: string) => v?.trim().toLowerCase() || undefined;
export function normalizeWebsite(v?: string) {
  if (!v) return undefined;
  try { const u = new URL(v.startsWith("http") ? v : `https://${v}`); return u.hostname.replace(/^www\./, "").toLowerCase(); }
  catch { return v.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, ""); }
}
export function normalizeLinkedIn(v?: string) {
  if (!v) return undefined;
  try { const u = new URL(v.startsWith("http") ? v : `https://${v}`); return `${u.hostname.replace(/^www\./,"").toLowerCase()}${u.pathname.replace(/\/$/,"").toLowerCase()}`; }
  catch { return v.trim().toLowerCase().replace(/\/$/, ""); }
}
export function duplicateReason(a: Lead, b: Lead): string | undefined {
  if (normalizeEmail(a.email) && normalizeEmail(a.email) === normalizeEmail(b.email)) return "same email";
  if (normalizeLinkedIn(a.linkedinUrl) && normalizeLinkedIn(a.linkedinUrl) === normalizeLinkedIn(b.linkedinUrl)) return "same LinkedIn URL";
  if (normalizeWebsite(a.website) && normalizeWebsite(a.website) === normalizeWebsite(b.website) && a.company.trim().toLowerCase() === b.company.trim().toLowerCase()) return "same company and website";
  return undefined;
}
export function isSuppressed(lead: Lead, suppression: string[]) {
  const values = new Set(suppression.map((x) => x.trim().toLowerCase()));
  return Boolean((lead.email && values.has(normalizeEmail(lead.email)!)) || (lead.website && values.has(normalizeWebsite(lead.website)!)));
}
