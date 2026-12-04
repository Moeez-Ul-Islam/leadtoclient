import type { Draft, Lead } from "./types";
export function dailyBrief(leads: Lead[], drafts: Draft[], now = new Date()) {
  return {
    replies: leads.filter((x) => x.stage === "replied"),
    pendingApprovals: drafts.filter((x) => x.status === "draft"),
    dueFollowUps: leads.filter((x) => x.followUpAt && new Date(x.followUpAt) <= now && !["suppressed","bounced"].includes(x.stage)),
    stalled: leads.filter((x) => x.lastActivityAt && now.getTime() - new Date(x.lastActivityAt).getTime() > 7 * 86400000 && x.stage === "contacted"),
  };
}
