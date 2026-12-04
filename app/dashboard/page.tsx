"use client";
import { useMemo, useState } from "react";
import Logo from "../../components/Logo";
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
  const stats = [
    ["Clinic leads", sampleLeads.length, "Invented sample records"],
    ["Pending approvals", brief.pendingApprovals.length, "Exact draft approval required"],
    ["Due follow-ups", brief.dueFollowUps.length, brief.dueFollowUps.map((x) => x.company).join(", ") || "Nothing due"],
    ["Replies", brief.replies.length, "Reply sync ready after mailbox connect"],
  ];
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><Logo /><div><strong>LeadSpark</strong><small>Medical clinic sales</small></div></div>
        <nav className="nav" aria-label="Dashboard">
          <a className="active" href="#overview">Overview <span>{sampleLeads.length}</span></a>
          <a href="#leads">Leads & research <span>{sampleLeads.length}</span></a>
          <a href="#approvals">Approvals <span>{brief.pendingApprovals.length}</span></a>
          <a href="#import">CSV import</a>
          <a href="#replies">Replies</a>
          <a href="../login/">Login</a>
        </nav>
        <div className="side-note"><strong>Safe mode</strong><br />TEST_MODE is on. Nothing sends without exact approval, suppression check, allowlist check, preview, and confirmation.</div>
      </aside>
      <main className="main" id="overview">
        <header className="topbar">
          <div><div className="eyebrow">Daily command center</div><h1>Clinic pipeline, clearly in view.</h1><p className="lead">Research medical clinics, score fit from evidence, approve outreach, and follow up without losing the thread.</p></div>
          <div className="pill"><span className="dot" /> Sample workspace</div>
        </header>
        <section className="stats" aria-label="Daily brief">
          {stats.map(([label, value, help]) => <article className="card" key={label}><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-help">{help}</div></article>)}
        </section>
        <div className="grid">
          <section className="card section" id="leads">
            <h2>Leads, research & scoring</h2>
            <p className="muted">Every score is tied to evidence. Unknown stays unknown.</p>
            {sampleLeads.map((lead) => { const score = scoreLead(lead); const email = draftEmail(lead); const li = draftLinkedIn(lead); return (
              <article className="lead-card" key={lead.id}>
                <div className="lead-head"><div><span className="badge">{lead.stage}</span><h3>{lead.company}</h3><p className="muted">{lead.description} · {lead.location || "Location unknown"}</p></div><div className="score"><strong>{score.disqualified ? "DQ" : score.score}</strong><span>ICP score</span></div></div>
                <p><strong>Evidence:</strong> {lead.evidence.map((e) => <span key={e.sourceUrl}>{e.claim} (<a href={e.sourceUrl}>source</a>, {e.researchedAt})</span>)}</p>
                <p className="muted"><strong>Unknown:</strong> {score.unknown.join(", ") || "none"}</p>
                <details><summary>Email draft preview</summary><p><strong>{email.subject}</strong></p><pre>{email.body}</pre><p className="muted">{email.words} words · Spam flags: {email.spam.join(", ") || "none"}</p></details>
                <details><summary>LinkedIn manual drafts</summary><p>{li.note}</p><p>{li.firstMessage}</p><p className="muted">{li.followUps.join(" / ")}</p></details>
              </article>); })}
          </section>
          <div>
            <section className="card section" id="approvals">
              <h2>Approval queue</h2>
              {drafts.map((d) => <div key={d.id}>
                <span className="badge">{d.status}</span><h3>{d.subject}</h3><p>{d.body}</p>
                <div className="actions"><button onClick={() => setDrafts(drafts.map((x) => x.id === d.id ? { ...x, status: "approved" } : x))}>Approve exact draft</button><button className="danger" onClick={() => setDrafts(drafts.map((x) => x.id === d.id ? { ...x, status: "rejected" } : x))}>Reject</button></div>
                <p className="notice warning"><strong>Send guard:</strong> {sendGuard({ draft: d, lead: sampleLeads[0], suppression: sampleSuppression, testMode: true, allowlist: [], confirmed: true }) || "ready for confirmed test send"}</p>
              </div>)}
            </section>
            <section className="card section">
              <h2>Today’s priorities</h2>
              <p><strong>Follow up:</strong> {brief.dueFollowUps.map((x) => x.company).join(", ") || "none"}</p>
              <p><strong>Stalled:</strong> {brief.stalled.map((x) => x.company).join(", ") || "none"}</p>
              <p className="muted">Priorities come only from CRM records. No invented activity or metrics.</p>
            </section>
            <section className="card section">
              <h2>Email connection</h2>
              <p>Zernio client is ready from the official OpenAPI spec. Connect a mailbox to enable approved sending and reply sync.</p>
              <span className="badge">Not connected yet</span>
            </section>
          </div>
        </div>
        <div className="grid">
          <section className="card section" id="import"><h2>CSV import dry run</h2><label htmlFor="csv">CSV data</label><textarea id="csv" value={csv} onChange={(e) => setCsv(e.target.value)} rows={5} /><ul>{csvPreview.map((x, i) => <li key={i}><strong>{x.row.company}</strong>: {x.status}{x.reason ? ` (${x.reason})` : ""}</li>)}</ul><p className="muted">Preview only. Confirm before import.</p></section>
          <section className="card section" id="replies"><h2>Reply classification</h2><label htmlFor="reply">Sample reply</label><textarea id="reply" value={reply} onChange={(e) => setReply(e.target.value)} rows={3} placeholder="Paste a sample reply" />{classification && <p className="notice"><strong>{classification.label}</strong> · confidence {classification.confidence} · evidence: {classification.evidence}</p>}<label htmlFor="linkedin">Manual LinkedIn reply log</label><textarea id="linkedin" value={manualLog} onChange={(e) => setManualLog(e.target.value)} rows={3} placeholder="Paste LinkedIn reply manually. No LinkedIn automation." />{manualLog && <p className="notice">Ready to log after confirmation. Stage will not change automatically.</p>}</section>
        </div>
      </main>
    </div>
  );
}
