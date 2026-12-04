import type { Lead } from "./types";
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
