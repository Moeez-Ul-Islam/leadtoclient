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
