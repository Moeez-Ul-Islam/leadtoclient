import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, CircleGauge, ClipboardCheck, Mail, Search, Target } from "lucide-react";
import { draftEmail, draftLinkedIn, scoreLead, sendGuard, type Draft, type Lead } from "../../lib/domain/core";
type Props = { leads: Lead[]; filtered: Lead[]; selected: Lead; selectedId: string; setSelectedId: (id: string) => void; query: string; setQuery: (v: string) => void; stage: string; setStage: (v: string) => void; drafts: Draft[]; suppression: string[]; updateDraft: (id: string, status: "approved" | "rejected") => void };
export default function LeadWorkspace({ leads, filtered, selected, selectedId, setSelectedId, query, setQuery, stage, setStage, drafts, suppression, updateDraft }: Props) {
  const selectedScore = scoreLead(selected); const selectedEmail = draftEmail(selected); const selectedLinkedIn = draftLinkedIn(selected);
  return (
        <div className="grid dashboard-grid">
          <div className="lead-column"><section className="card section" id="leads">
            <div className="section-head"><div><div className="eyebrow"><Target size={15} /> Evidence engine</div><h2>Leads, research & scoring</h2></div><span className="badge">{filtered.length} shown</span></div>
            <div className="toolbar"><label className="search-box"><Search size={18} /><input aria-label="Search leads" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search clinics, services, locations" /></label><div className="filter-row">{["all", "new", "enriched", "contacted"].map((item) => <button key={item} className={stage === item ? "chip active" : "chip"} onClick={() => setStage(item)}>{item}</button>)}</div></div>
            <AnimatePresence mode="popLayout">{filtered.map((lead) => { const score = scoreLead(lead); return (
              <motion.article layout className={`lead-card ${selectedId === lead.id ? "selected" : ""}`} key={lead.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}>
                <button className="lead-select" onClick={() => setSelectedId(lead.id)} aria-label={`Open ${lead.company}`}>
                  <div className="lead-head"><div><span className="badge">{lead.stage}</span><h3>{lead.company}</h3><p className="muted">{lead.description} · {lead.location || "Location unknown"}</p></div><div className="score-ring" style={{ "--score": `${score.score * 3.6}deg` } as React.CSSProperties}><strong>{score.disqualified ? "DQ" : score.score}</strong><span>ICP</span></div></div>
                </button>
                <div className="evidence-line"><CheckCircle2 size={17} /><p>{lead.evidence.map((e) => <span key={e.sourceUrl}>{e.claim} (<a href={e.sourceUrl}>source</a>)</span>)}</p></div>
                <div className="score-track"><motion.span initial={{ width: 0 }} whileInView={{ width: `${score.score}%` }} viewport={{ once: true }} transition={{ duration: 0.8 }} /></div>
                <p className="muted"><strong>Unknown:</strong> {score.unknown.join(", ") || "none"}</p>
              </motion.article>); })}</AnimatePresence>
            {!filtered.length && <div className="empty-state"><Search size={28} /><strong>No clinics match this view.</strong><span>Clear the search or choose another stage.</span></div>}
          </section>
          <section className="card section research-queue">
            <div className="eyebrow"><Search size={15} /> Research queue</div><h2>Next evidence to collect</h2>
            <div className="queue-list">
              {leads.map((lead) => { const score = scoreLead(lead); return <button key={lead.id} className="queue-item" onClick={() => setSelectedId(lead.id)}><span><strong>{lead.company}</strong><small>{score.unknown.length ? `Verify: ${score.unknown.slice(0, 2).join(", ")}` : "Evidence complete"}</small></span><span className="badge">{score.score} ICP</span></button>; })}
            </div>
            <p className="muted">Open each clinic website, capture the source URL, and keep unknown fields unknown until evidence confirms them.</p>
          </section></div>
          <div className="workspace-column">
            <section className="card section detail-panel">
              <div className="eyebrow"><CircleGauge size={15} /> Selected clinic</div><h2>{selected.company}</h2><p className="muted">{selected.contactName ? `${selected.contactName} · ${selected.contactRole}` : "Named contact unknown"}</p>
              <div className="detail-score"><strong>{selectedScore.score}</strong><span>evidence score / 100</span></div>
              <div className="breakdown">{selectedScore.breakdown.map((item) => <div key={item.criterion}><span>{item.criterion}</span><strong>{item.points}/{item.max}</strong></div>)}</div>
              <details open><summary>Email draft</summary><p><strong>{selectedEmail.subject}</strong></p><pre>{selectedEmail.body}</pre><p className="muted">{selectedEmail.words} words · Spam flags: {selectedEmail.spam.join(", ") || "none"}</p></details>
              <details><summary>LinkedIn manual drafts</summary><p>{selectedLinkedIn.note}</p><p>{selectedLinkedIn.firstMessage}</p><p className="muted">{selectedLinkedIn.followUps.join(" / ")}</p></details>
            </section>
            <section className="card section" id="approvals">
              <div className="eyebrow"><ClipboardCheck size={15} /> Human approval</div><h2>Approval queue</h2>
              {drafts.map((d) => <div key={d.id}><span className="badge">{d.status}</span><h3>{d.subject}</h3><p>{d.body}</p><div className="actions"><button onClick={() => updateDraft(d.id, "approved")}>Approve exact draft</button><button className="danger" onClick={() => updateDraft(d.id, "rejected")}>Reject</button></div><p className="notice warning"><strong>Send guard:</strong> {sendGuard({ draft: d, lead: selected, suppression, testMode: true, allowlist: [], confirmed: true }) || "ready for confirmed test send"}</p></div>)}
            </section>
            <section className="card section"><div className="eyebrow"><Mail size={15} /> Mailbox</div><h2>Email connection</h2><p>Zernio client is ready from the official OpenAPI spec. Connect a mailbox to enable approved sending and reply sync.</p><span className="badge">Not connected yet</span></section>
          </div>
        </div>
  );
}
