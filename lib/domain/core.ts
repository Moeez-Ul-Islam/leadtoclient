export type Stage = "new" | "enriched" | "drafted" | "approved" | "contacted" | "replied" | "suppressed" | "bounced";
export type Evidence = { claim: string; sourceUrl: string; researchedAt: string };
export type Lead = {
  id: string; company: string; website?: string; description?: string; location?: string;
  contactName?: string; contactRole?: string; email?: string; emailSourceUrl?: string;
  emailKind?: "named" | "shared" | "unknown"; linkedinUrl?: string; stage: Stage;
  isClinic?: boolean; activeWebsite?: boolean; appointmentPath?: boolean;
  multipleServicesOrLocations?: boolean; disqualifiers?: string[]; evidence: Evidence[];
  lastActivityAt?: string; followUpAt?: string;
};
export type Draft = { id: string; leadId: string; channel: "email" | "linkedin"; subject?: string; body: string; status: "draft" | "approved" | "sending" | "sent" | "failed" | "unknown" | "rejected"; approvedTextHash?: string };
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
export type ScoreResult = { score: number; disqualified: boolean; breakdown: { criterion: string; points: number; max: number; evidence: string }[]; unknown: string[] };
export function scoreLead(lead: Lead): ScoreResult {
  const checks = [
    ["Medical or dental clinic", 30, lead.isClinic],
    ["Active public website", 15, lead.activeWebsite],
    ["Appointment, reception, or patient enquiry path", 20, lead.appointmentPath],
    ["Multiple services or locations", 15, lead.multipleServicesOrLocations],
    ["Named owner, manager, or operations role", 10, Boolean(lead.contactName && lead.contactRole)],
    ["Published business email", 10, Boolean(lead.email && lead.emailSourceUrl)],
  ] as const;
  const breakdown = checks.map(([criterion, max, ok]) => ({ criterion, max, points: ok ? max : 0, evidence: ok ? "Evidence recorded" : "Unknown or not evidenced" }));
  const unknown = checks.filter(([, , ok]) => !ok).map(([name]) => name);
  return { score: breakdown.reduce((s, x) => s + x.points, 0), disqualified: Boolean(lead.disqualifiers?.length), breakdown, unknown };
}
const spamWords = ["guaranteed", "free money", "act now", "limited time", "100%", "risk-free", "winner", "urgent"];
export function spamCheck(text: string) {
  const lower = text.toLowerCase();
  return spamWords.filter((w) => lower.includes(w));
}
export function draftEmail(lead: Lead) {
  const fact = lead.evidence[0]?.claim || "your clinic has a public website";
  const body = `Hi${lead.contactName ? ` ${lead.contactName.split(" ")[0]}` : ""},\n\nI saw ${fact}. Many clinics lose appointment enquiries when reception is busy.\n\nI build AI receptionist systems that help clinics answer patient enquiries and support bookings.\n\nWould a short demo be useful?\n\nMoeez\n\nReply no and I will not contact you again.`;
  return { subject: "Clinic receptionist help", body, words: body.split(/\s+/).length, spam: spamCheck(body), sourceUrl: lead.evidence[0]?.sourceUrl };
}
export function draftLinkedIn(lead: Lead) {
  const note = `Hi${lead.contactName ? ` ${lead.contactName.split(" ")[0]}` : ""}, I work with medical clinics on AI receptionist systems. Happy to connect.`;
  return { note: note.slice(0, 200), firstMessage: `Thanks for connecting. I noticed ${lead.evidence[0]?.claim || "your clinic online"}. I help clinics with AI receptionist systems for patient enquiries. Open to a short intro?`, followUps: ["Just floating this up in case it is useful for your clinic.", "Should I close the loop on this?"] };
}
export type ReplyLabel = "interested" | "question" | "not_now" | "not_interested" | "unsubscribe" | "out_of_office" | "bounce" | "unclear";
export function classifyReply(text: string): { label: ReplyLabel; confidence: number; evidence: string } {
  const t = text.toLowerCase();
  const rules: [ReplyLabel, string[]][] = [
    ["unsubscribe", ["unsubscribe", "remove me", "stop emailing", "band karo", "mujhe email na karo", "dobara email na"]],
    ["bounce", ["delivery failed", "mailbox unavailable", "undeliverable", "address not found"]],
    ["out_of_office", ["out of office", "on leave", "away from office"]],
    ["not_interested", ["not interested", "no thanks", "nahi chahiye"]],
    ["not_now", ["not now", "later", "next month", "abhi nahi"]],
    ["interested", ["interested", "send details", "book a call", "demo"]],
    ["question", ["?", "price", "cost", "how does"]],
  ];
  for (const [label, words] of rules) { const hit = words.find((w) => t.includes(w)); if (hit) return { label, confidence: 0.9, evidence: hit }; }
  return { label: "unclear", confidence: 0.4, evidence: "No clear signal" };
}
export function parseCsv(text: string) {
  const [head, ...lines] = text.trim().split(/\r?\n/).filter(Boolean);
  const headers = head.split(",").map((x) => x.trim());
  return lines.map((line) => { const cells = line.split(",").map((x) => x.trim()); return Object.fromEntries(headers.map((h, i) => [h, cells[i] || ""])); });
}
export function csvDryRun(rows: Record<string,string>[], existing: Lead[], suppression: string[]) {
  return rows.map((row) => {
    const lead: Lead = { id: crypto.randomUUID(), company: row.company || "", website: row.website, email: row.email, contactName: row.contactName, stage: "new", evidence: [] };
    if (!lead.company || (lead.email && !lead.email.includes("@"))) return { row, status: "invalid" };
    if (isSuppressed(lead, suppression)) return { row, status: "suppressed" };
    const dup = existing.find((x) => duplicateReason(lead, x));
    return { row, status: dup ? "duplicate" : "new", reason: dup ? duplicateReason(lead, dup) : undefined };
  });
}
export function dailyBrief(leads: Lead[], drafts: Draft[], now = new Date()) {
  return {
    replies: leads.filter((x) => x.stage === "replied"),
    pendingApprovals: drafts.filter((x) => x.status === "draft"),
    dueFollowUps: leads.filter((x) => x.followUpAt && new Date(x.followUpAt) <= now && !["suppressed","bounced"].includes(x.stage)),
    stalled: leads.filter((x) => x.lastActivityAt && now.getTime() - new Date(x.lastActivityAt).getTime() > 7 * 86400000 && x.stage === "contacted"),
  };
}
export function sendGuard(input: { draft: Draft; lead: Lead; suppression: string[]; testMode: boolean; allowlist: string[]; confirmed: boolean }) {
  if (!input.confirmed) return "confirmation required";
  if (input.draft.status !== "approved") return "draft is not approved";
  if (isSuppressed(input.lead, input.suppression)) return "suppressed";
  if (!input.lead.email || !input.lead.email.includes("@")) return "invalid recipient";
  if (input.testMode && !input.allowlist.map(normalizeEmail).includes(normalizeEmail(input.lead.email))) return "recipient not in TEST_ALLOWLIST";
  return undefined;
}
