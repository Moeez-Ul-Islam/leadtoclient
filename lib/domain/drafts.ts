import type { Lead } from "./types";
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
