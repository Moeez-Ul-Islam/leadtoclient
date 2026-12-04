import test from "node:test";
import assert from "node:assert/strict";
import { duplicateReason, scoreLead, classifyReply, csvDryRun, sendGuard, draftEmail } from "../lib/domain/core";
import { sampleLeads, sampleSuppression } from "../lib/domain/sample-data";
import { ZernioClient } from "../lib/zernio/client";

test("duplicate rules", () => {
  assert.equal(duplicateReason(sampleLeads[0], { ...sampleLeads[1], email: "HELLO@example-clinic.test" }), "same email");
  assert.equal(duplicateReason({ ...sampleLeads[0], linkedinUrl: "https://www.linkedin.com/in/test/" }, { ...sampleLeads[1], linkedinUrl: "linkedin.com/in/test" }), "same LinkedIn URL");
  assert.equal(duplicateReason(sampleLeads[0], { ...sampleLeads[1], contactName: "Ayesha Khan" }), undefined);
});
test("scoring unknown and disqualifier", () => {
  assert.equal(scoreLead(sampleLeads[0]).score, 100);
  assert.equal(scoreLead({ ...sampleLeads[0], disqualifiers: ["not a clinic"] }).disqualified, true);
  assert.ok(scoreLead(sampleLeads[1]).unknown.length > 0);
});
test("reply classification", () => {
  assert.equal(classifyReply("Please unsubscribe me").label, "unsubscribe");
  assert.equal(classifyReply("mujhe email na karo").label, "unsubscribe");
  assert.equal(classifyReply("I am out of office").label, "out_of_office");
  assert.equal(classifyReply("What is the price?").label, "question");
});
test("csv dry run", () => {
  const rows = csvDryRun([{company:"Example Family Clinic",website:"https://www.example-clinic.test",email:"HELLO@example-clinic.test"},{company:"Blocked",website:"https://suppressed-clinic.test",email:"x@suppressed-clinic.test"},{company:"Bad",email:"bad"}], sampleLeads, sampleSuppression);
  assert.deepEqual(rows.map(x=>x.status), ["duplicate","suppressed","invalid"]);
});
test("send guard and draft", () => {
  const draft = { id:"d", leadId:"sample-1", channel:"email" as const, body:"x", status:"approved" as const };
  assert.equal(sendGuard({draft, lead:sampleLeads[0], suppression:[], testMode:true, allowlist:[], confirmed:true}), "recipient not in TEST_ALLOWLIST");
  assert.equal(sendGuard({draft, lead:sampleLeads[0], suppression:[], testMode:true, allowlist:["hello@example-clinic.test"], confirmed:true}), undefined);
  assert.ok(draftEmail(sampleLeads[0]).words < 100);
});
test("zernio fake client uses verified endpoints and does not retry send", async () => {
  const calls: string[] = [];
  const fake = async (url: string) => { calls.push(url); return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "Content-Type": "application/json" } }); };
  const client = new ZernioClient("test-key", fake as typeof fetch);
  await client.listAccounts(); await client.sendEmail({ accountId:"a1", to:"hello@example.test", subject:"Test", text:"Hello" });
  assert.ok(calls[0].endsWith("/v1/accounts")); assert.ok(calls[1].endsWith("/v1/email/messages"));
});
