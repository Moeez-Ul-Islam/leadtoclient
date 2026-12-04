"use client";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Activity, ArrowUpRight, Bell, Bot, CalendarClock, CheckCircle2, ChevronRight, CircleGauge, ClipboardCheck, FileUp, Inbox, LayoutDashboard, Mail, MessageSquareText, Moon, PanelLeftClose, PanelLeftOpen, Search, Send, ShieldCheck, Sparkles, Sun, Target, UserPlus, Users, X } from "lucide-react";
import Logo from "../../components/Logo";
import { sampleLeads, sampleDrafts, sampleSuppression } from "../../lib/domain/sample-data";
import { scoreLead, draftEmail, draftLinkedIn, classifyReply, dailyBrief, csvDryRun, parseCsv, sendGuard, type Lead, type Draft } from "../../lib/domain/core";
import { neonClient } from "../../lib/neon/browser";

const nav = [
  ["Overview", LayoutDashboard, "#overview"], ["Leads & research", Users, "#leads"], ["Approvals", ClipboardCheck, "#approvals"],
  ["CSV import", FileUp, "#import"], ["Replies", Inbox, "#replies"], ["Login", ShieldCheck, "../login/"],
] as const;

export default function DashboardPage() {
  const [leads, setLeads] = useState<Lead[]>(sampleLeads);
  const [suppression, setSuppression] = useState(sampleSuppression);
  const [liveNeon, setLiveNeon] = useState(false);
  const [drafts, setDrafts] = useState<Draft[]>(sampleDrafts);
  const [reply, setReply] = useState("");
  const [csv, setCsv] = useState("company,website,email,contactName\nNew Sample Clinic,https://new-sample-clinic.test,hello@new-sample-clinic.test,");
  const [manualLog, setManualLog] = useState("");
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("all");
  const [selectedId, setSelectedId] = useState(sampleLeads[0].id);
  const [dark, setDark] = useState(false);
  const [palette, setPalette] = useState(false);
  const [toast, setToast] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const brief = useMemo(() => dailyBrief(leads, drafts, new Date()), [drafts]);
  const classification = reply ? classifyReply(reply) : undefined;
  const csvPreview = csvDryRun(parseCsv(csv), leads, suppression);
  const filtered = leads.filter((lead) => (stage === "all" || lead.stage === stage) && `${lead.company} ${lead.description} ${lead.location}`.toLowerCase().includes(query.toLowerCase()));
  const selected = leads.find((lead) => lead.id === selectedId) || leads[0] || sampleLeads[0];
  const selectedScore = scoreLead(selected);
  const selectedEmail = draftEmail(selected);
  const selectedLinkedIn = draftLinkedIn(selected);
  const pipeline = ["new", "enriched", "contacted", "replied"].map((name) => ({ name, count: leads.filter((x) => x.stage === name).length }));
  const stats = [
    { label: "Clinic leads", value: leads.length, help: liveNeon ? "Live Neon pipeline" : "Sign in to load Neon data", icon: Users },
    { label: "Pending approvals", value: brief.pendingApprovals.length, help: "Exact draft approval required", icon: ClipboardCheck },
    { label: "Due follow-ups", value: brief.dueFollowUps.length, help: brief.dueFollowUps.map((x) => x.company).join(", ") || "Nothing due", icon: CalendarClock },
    { label: "Replies", value: brief.replies.length, help: "Connect mailbox to sync", icon: MessageSquareText },
  ];
  useEffect(() => {
    async function loadNeon() {
      const session = await neonClient.auth.getSession();
      if (!session.data?.user) return;
      const [companiesResult, contactsResult, evidenceResult, draftsResult, suppressionResult] = await Promise.all([
        neonClient.from("companies").select("*"),
        neonClient.from("contacts").select("*"),
        neonClient.from("research_evidence").select("*"),
        neonClient.from("drafts").select("*"),
        neonClient.from("suppression_list").select("*"),
      ]);
      if (companiesResult.error || contactsResult.error) { notify("Neon data could not be loaded"); return; }
      const companies = companiesResult.data || [];
      const contacts = contactsResult.data || [];
      const evidence = evidenceResult.data || [];
      const mapped: Lead[] = contacts.map((contact: any) => {
        const company = companies.find((item: any) => item.id === contact.company_id);
        return {
          id: contact.id, company: company?.name || "Unknown clinic", website: company?.website || undefined,
          description: company?.description || undefined, location: company?.location || undefined,
          contactName: contact.name || undefined, contactRole: contact.role || undefined,
          email: contact.email || undefined, emailSourceUrl: contact.email_source_url || undefined,
          emailKind: contact.email_kind || undefined, linkedinUrl: contact.linkedin_url || undefined,
          stage: contact.stage, followUpAt: contact.follow_up_at || undefined,
          lastActivityAt: contact.last_activity_at || undefined,
          evidence: evidence.filter((item: any) => item.contact_id === contact.id || item.company_id === contact.company_id).map((item: any) => ({ claim: item.claim, sourceUrl: item.source_url, researchedAt: item.researched_at })),
        };
      });
      setLeads(mapped);
      setSelectedId(mapped[0]?.id || "");
      setDrafts((draftsResult.data || []).map((draft: any) => ({ id: draft.id, leadId: draft.contact_id, channel: draft.channel, subject: draft.subject || undefined, body: draft.body, status: draft.status })));
      setSuppression((suppressionResult.data || []).map((item: any) => item.normalized_value));
      setLiveNeon(true);
    }
    loadNeon().catch(() => notify("Neon data could not be loaded"));
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setPalette((v) => !v); }
      if (event.key === "Escape") setPalette(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dark]);
  function notify(message: string) { setToast(message); window.setTimeout(() => setToast(""), 2600); }
  async function updateDraft(id: string, status: "approved" | "rejected") {
    if (liveNeon) {
      const { error } = await neonClient.from("drafts").update({ status, approved_at: status === "approved" ? new Date().toISOString() : null, updated_at: new Date().toISOString() }).eq("id", id);
      if (error) { notify("Draft update failed in Neon"); return; }
    }
    setDrafts(drafts.map((x) => x.id === id ? { ...x, status } : x));
    notify(status === "approved" ? "Exact draft approved" : "Draft rejected");
  }
  return (
    <div className={`shell ${sidebarOpen ? "sidebar-expanded" : "sidebar-collapsed"}`}>
      <aside className="sidebar">
        <div className="brand"><Logo /><div className="sidebar-text"><strong>LeadSpark</strong><small>Clinic growth OS</small></div><button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"} title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}>{sidebarOpen ? <PanelLeftClose size={19} /> : <PanelLeftOpen size={19} />}</button></div>
        <button className="command-trigger" onClick={() => setPalette(true)} title="Search workspace"><Search size={18} /><span className="sidebar-text">Search workspace</span><kbd>Ctrl K</kbd></button>
        <nav className="nav" aria-label="Dashboard">
          {nav.map(([label, Icon, href], index) => <a key={label} className={index === 0 ? "active" : ""} href={href} title={label}><span className="nav-label"><Icon size={18} /><span className="sidebar-text">{label}</span></span>{index < 3 && <span>{index === 0 ? leads.length : index === 1 ? leads.length : brief.pendingApprovals.length}</span>}</a>)}
        </nav>
        <div className="ai-panel" title="AI operator"><div className="ai-orb"><Bot size={22} /></div><div className="sidebar-text"><strong>AI operator</strong><p>Evidence first. Approval always. No invented clinic facts.</p><span className="badge">Safe mode active</span></div></div>
        <div className="side-note" title="Protected sending"><ShieldCheck size={18} /><div className="sidebar-text"><strong>Protected sending</strong><br />TEST_MODE, suppression, allowlist, preview, and confirmation stay on.</div></div>
      </aside>
      <main className="main" id="overview">
        <header className="topbar">
          <div><div className="eyebrow"><Sparkles size={15} /> Daily command center</div><h1>Clinic pipeline,<br />clearly in view.</h1><p className="lead">Research medical clinics, score fit from evidence, approve outreach, and follow up without losing the thread.</p></div>
          <div className="top-actions"><button className="icon-button secondary" aria-label="Notifications" onClick={() => notify("No new notifications")}><Bell size={19} /></button><button className="icon-button secondary" aria-label="Toggle theme" onClick={() => setDark(!dark)}>{dark ? <Sun size={19} /> : <Moon size={19} />}</button><div className="pill"><span className="dot" /> {liveNeon ? "Live Neon workspace" : "Sign in for Neon data"}</div></div>
        </header>
        <section className="stats" aria-label="Daily brief">
          {stats.map(({ label, value, help, icon: Icon }, index) => <motion.article className="card stat-card" key={label} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }}><div className="stat-icon"><Icon size={21} /></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-help">{help}</div></motion.article>)}
        </section>
        <section className="card section pipeline-card">
          <div className="section-head"><div><div className="eyebrow"><Activity size={15} /> Pipeline intelligence</div><h2>Where every clinic stands</h2></div><span className="badge">{liveNeon ? "Live Neon data" : "Sample preview"}</span></div>
          <div className="pipeline-summary"><div><strong>{leads.length}</strong><span>clinics in pipeline</span></div><div><strong>{Math.round((pipeline[2].count / Math.max(1, leads.length)) * 100)}%</strong><span>reached contacted</span></div><div><strong>{pipeline[3].count}</strong><span>replies received</span></div></div>
          <div className="pipeline">{pipeline.map((item, index) => { const icons = [UserPlus, Search, Send, MessageSquareText]; const Icon = icons[index]; const percent = Math.round((item.count / Math.max(1, leads.length)) * 100); return <motion.div className="pipeline-step" key={item.name} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}><div className="pipeline-node"><Icon size={22} /></div><div className="pipeline-bar"><motion.span initial={{ height: 0 }} animate={{ height: `${Math.max(14, percent)}%` }} transition={{ delay: 0.25 + index * 0.12, duration: 0.8 }} /><div className="pipeline-value"><strong>{item.count}</strong><small>{percent}% of pipeline</small></div></div><span className="pipeline-label">{item.name}</span><small className="pipeline-help">{["Fresh clinics to research", "Evidence and ICP ready", "Outreach in progress", "Conversations started"][index]}</small>{index < pipeline.length - 1 && <ChevronRight className="pipeline-arrow" />}</motion.div>; })}</div>
          <div className="pipeline-track"><motion.span initial={{ width: 0 }} animate={{ width: "66%" }} transition={{ duration: 1, delay: 0.4 }} /></div><div className="pipeline-track-labels"><span>Discovery</span><span>Research</span><span>Outreach</span><span>Reply</span></div>
        </section>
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
        <div className="grid">
          <section className="card section" id="import"><div className="eyebrow"><FileUp size={15} /> Safe import</div><h2>CSV dry run</h2><label htmlFor="csv">CSV data</label><textarea id="csv" value={csv} onChange={(e) => setCsv(e.target.value)} rows={5} /><ul className="result-list">{csvPreview.map((x, i) => <li key={i}><strong>{x.row.company}</strong><span className="badge">{x.status}</span>{x.reason && <small>{x.reason}</small>}</li>)}</ul><p className="muted">Preview only. Confirm before import.</p></section>
          <section className="card section" id="replies"><div className="eyebrow"><Inbox size={15} /> Reply intelligence</div><h2>Classify replies</h2><label htmlFor="reply">Sample reply</label><textarea id="reply" value={reply} onChange={(e) => setReply(e.target.value)} rows={3} placeholder="Paste a sample reply" />{classification && <p className="notice"><strong>{classification.label}</strong> · confidence {classification.confidence} · evidence: {classification.evidence}</p>}<label htmlFor="linkedin">Manual LinkedIn reply log</label><textarea id="linkedin" value={manualLog} onChange={(e) => setManualLog(e.target.value)} rows={3} placeholder="Paste LinkedIn reply manually. No LinkedIn automation." />{manualLog && <p className="notice">Ready to log after confirmation. Stage will not change automatically.</p>}</section>
        </div>
        <footer className="footer-card"><Logo size={38} /><div><strong>LeadSpark</strong><span>Evidence first. Approval always. Built for medical clinic growth.</span></div><a href="#overview">Back to top <ArrowUpRight size={16} /></a></footer>
      </main>
      <AnimatePresence>{palette && <motion.div className="palette-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPalette(false)}><motion.div className="command-palette" initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16 }} onClick={(e) => e.stopPropagation()}><div className="palette-head"><Search /><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search clinics or jump to a workspace area" /><button className="icon-button secondary" onClick={() => setPalette(false)} aria-label="Close command palette"><X /></button></div>{leads.map((lead) => <button className="palette-item" key={lead.id} onClick={() => { setSelectedId(lead.id); setPalette(false); document.querySelector("#leads")?.scrollIntoView({ behavior: "smooth" }); }}><Users size={18} /><span><strong>{lead.company}</strong><small>{lead.stage} · ICP {scoreLead(lead).score}</small></span><ChevronRight /></button>)}</motion.div></motion.div>}</AnimatePresence>
      <AnimatePresence>{toast && <motion.div className="toast" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}><CheckCircle2 size={18} />{toast}</motion.div>}</AnimatePresence>
    </div>
  );
}
