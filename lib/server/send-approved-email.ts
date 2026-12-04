import { sendGuard, type Draft, type Lead } from "../domain/core";
import { ZernioClient } from "../zernio/client";

export type ApprovedSendInput = {
  draft: Draft;
  lead: Lead;
  suppression: string[];
  accountId: string;
  confirmed: boolean;
};

export async function sendApprovedEmail(input: ApprovedSendInput, client = new ZernioClient()) {
  const testMode = process.env.TEST_MODE !== "false";
  const allowlist = (process.env.TEST_ALLOWLIST || "").split(",").map((value) => value.trim()).filter(Boolean);
  const blocked = sendGuard({ draft: input.draft, lead: input.lead, suppression: input.suppression, testMode, allowlist, confirmed: input.confirmed });
  if (blocked) throw new Error(blocked);
  if (!input.lead.email) throw new Error("invalid recipient");
  return client.sendEmail({ accountId: input.accountId, to: input.lead.email, subject: input.draft.subject || "Clinic receptionist help", text: input.draft.body });
}
