"use client";
import { useMemo, useState } from "react";
import { sampleLeads, sampleDrafts, sampleSuppression } from "../../lib/domain/sample-data";
import { scoreLead, draftEmail, draftLinkedIn, classifyReply, dailyBrief, csvDryRun, parseCsv, sendGuard } from "../../lib/domain/core";

export default function DashboardPage() {
  const [drafts, setDrafts] = useState(sampleDrafts);
  const [reply, setReply] = useState("");
  const [csv, setCsv] = useState("company,website,email,contactName\nNew Sample Clinic,https://new-sample-clinic.test,hello@new-sample-clinic.test,");
  const [manualLog, setManualLog] = useState("");
  const brief = useMemo(() => dailyBrief(sampleLeads, drafts, new Date("2026-12-04T12:00:00+05:00")), [drafts]);
  const classification = reply ? classifyReply(reply) : undefined;
  const csvPreview = csvDryRun(parseCsv(csv), sampleLeads, sampleSuppression);
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", maxWidth: 1100, margin: "0 auto", padding: 28, lineHeight: 1.5 }}>
      <p><a href="../">LeadSpark home</a></p>
      <h1>LeadSpark Dashboard</h1>
      <p><strong>Sample data only.</strong> Medical clinics market. TEST_MODE stays true until Moeez changes .env.local himself. Nothing sends from this preview.</p>
      <section><h2>Daily brief</h2><ul>
        <li>Replies: {brief.replies.length}</li><li>Pending approvals: {brief.pendingApprovals.length}</li>
        <li>Due follow-ups: {brief.dueFollowUps.map((x) => x.company).join(", ") || "none"}</li>
        <li>Stalled leads: {brief.stalled.map((x) => x.company).join(", ") || "none"}</li></ul></section>
      <section><h2>Leads, research, enrichment, scoring</h2>
        {sampleLeads.map((lead) => { const score = scoreLead(lead); const email = draftEmail(lead); const li = draftLinkedIn(lead); return (
          <article key={lead.id} style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16, marginBottom: 16 }}>
            <h3>{lead.company}</h3><p>{lead.description}. Stage: {lead.stage}. ICP score: <strong>{score.disqualified ? "Disqualified" : score.score}</strong></p>
            <p>Evidence: {lead.evidence.map((e) => <span key={e.sourceUrl}>{e.claim} (<a href={e.sourceUrl}>source</a>, {e.researchedAt})</span>)}</p>
            <p>Unknown: {score.unknown.join(", ") || "none"}</p>
            <details><summary>Email draft preview</summary><p><strong>{email.subject}</strong></p><pre style={{ whiteSpace: "pre-wrap" }}>{email.body}</pre><p>{email.words} words. Spam flags: {email.spam.join(", ") || "none"}</p></details>
            <details><summary>LinkedIn manual drafts</summary><p>{li.note}</p><p>{li.firstMessage}</p><p>{li.followUps.join(" / ")}</p></details>
          </article>); })}
      </section>
      <section><h2>Approval queue</h2>
        {drafts.map((d) => <div key={d.id} style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
          <p><strong>{d.subject}</strong> - {d.status}</p><p>{d.body}</p>
          <button onClick={() => setDrafts(drafts.map((x) => x.id === d.id ? { ...x, status: "approved" } : x))}>Approve exact draft</button>{" "}
          <button onClick={() => setDrafts(drafts.map((x) => x.id === d.id ? { ...x, status: "rejected" } : x))}>Reject</button>
          <p>Send guard test: {sendGuard({ draft: d, lead: sampleLeads[0], suppression: sampleSuppression, testMode: true, allowlist: [], confirmed: true }) || "ready for confirmed test send"}</p>
        </div>)}
      </section>
      <section><h2>CSV import dry run</h2><textarea value={csv} onChange={(e) => setCsv(e.target.value)} rows={5} style={{ width: "100%" }} />
        <ul>{csvPreview.map((x, i) => <li key={i}>{x.row.company}: {x.status}{x.reason ? ` (${x.reason})` : ""}</li>)}</ul></section>
      <section><h2>Reply classification</h2><textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={3} style={{ width: "100%" }} placeholder="Paste a sample reply" />
        {classification && <p>{classification.label}, confidence {classification.confidence}, evidence: {classification.evidence}</p>}</section>
      <section><h2>Manual LinkedIn reply log</h2><textarea value={manualLog} onChange={(e) => setManualLog(e.target.value)} rows={3} style={{ width: "100%" }} placeholder="Paste LinkedIn reply manually. No LinkedIn automation." />
        {manualLog && <p>Ready to log as activity after confirmation. Stage will not change automatically.</p>}</section>
      <section><h2>Email and Zernio status</h2><p>Zernio client is built from the official OpenAPI spec. Account listing, mailbox connect link, message listing, send, and reply endpoints are implemented. No real send happens without approved draft, TEST_MODE and allowlist checks, preview, and explicit confirmation.</p></section>
    </main>
  );
}
