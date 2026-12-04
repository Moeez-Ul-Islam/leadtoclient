import type { Draft, Lead } from "./types";
import { isSuppressed, normalizeEmail } from "./normalize";
export function sendGuard(input: { draft: Draft; lead: Lead; suppression: string[]; testMode: boolean; allowlist: string[]; confirmed: boolean }) {
  if (!input.confirmed) return "confirmation required";
  if (input.draft.status !== "approved") return "draft is not approved";
  if (isSuppressed(input.lead, input.suppression)) return "suppressed";
  if (!input.lead.email || !input.lead.email.includes("@")) return "invalid recipient";
  if (input.testMode && !input.allowlist.map(normalizeEmail).includes(normalizeEmail(input.lead.email))) return "recipient not in TEST_ALLOWLIST";
  return undefined;
}
