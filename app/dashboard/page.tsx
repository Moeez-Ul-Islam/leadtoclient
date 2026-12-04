"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Bell, CalendarClock, CheckCircle2, ClipboardCheck, MessageSquareText, Moon, Sparkles, Sun, Users } from "lucide-react";
import Logo from "../../components/Logo";
import Sidebar from "../../components/dashboard/Sidebar";
import PipelinePanel from "../../components/dashboard/PipelinePanel";
import LeadWorkspace from "../../components/dashboard/LeadWorkspace";
import OperationsPanel from "../../components/dashboard/OperationsPanel";
import CommandPalette from "../../components/dashboard/CommandPalette";
import { useLeadToClientWorkspace } from "../../hooks/useLeadToClientWorkspace";
import { dailyBrief } from "../../lib/domain/brief";
import { sampleLeads } from "../../lib/domain/sample-data";

export default function DashboardPage() {
  const [toast, setToast] = useState("");
  const notify = useCallback((message: string) => { setToast(message); window.setTimeout(() => setToast(""), 2600); }, []);
  const workspace = useLeadToClientWorkspace(notify);
  const { leads, drafts, suppression, liveNeon, selectedId, setSelectedId } = workspace;
  const [reply, setReply] = useState("");
  const [csv, setCsv] = useState("company,website,email,contactName\nNew Sample Clinic,https://new-sample-clinic.test,hello@new-sample-clinic.test,");
  const [manualLog, setManualLog] = useState("");
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("all");
  const [dark, setDark] = useState(false);
  const [palette, setPalette] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const brief = useMemo(() => dailyBrief(leads, drafts), [leads, drafts]);
  const filtered = leads.filter((lead) => (stage === "all" || lead.stage === stage) && `${lead.company} ${lead.description} ${lead.location}`.toLowerCase().includes(query.toLowerCase()));
  const selected = leads.find((lead) => lead.id === selectedId) || leads[0] || sampleLeads[0];
  const pipeline = ["new", "enriched", "contacted", "replied"].map((name) => ({ name, count: leads.filter((lead) => lead.stage === name).length }));
  const stats = [
    { label: "Clinic leads", value: leads.length, help: liveNeon ? "Live Neon pipeline" : "Sign in to load Neon data", icon: Users },
    { label: "Pending approvals", value: brief.pendingApprovals.length, help: "Exact draft approval required", icon: ClipboardCheck },
    { label: "Due follow-ups", value: brief.dueFollowUps.length, help: brief.dueFollowUps.map((lead) => lead.company).join(", ") || "Nothing due", icon: CalendarClock },
    { label: "Replies", value: brief.replies.length, help: "Connect mailbox to sync", icon: MessageSquareText },
  ];
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setPalette((value) => !value); }
      if (event.key === "Escape") setPalette(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dark]);
  async function updateDraft(id: string, status: "approved" | "rejected") {
    try { await workspace.updateDraft(id, status); notify(status === "approved" ? "Exact draft approved" : "Draft rejected"); }
    catch { notify("Draft update failed in Neon"); }
  }
  return (
    <div className={`shell ${sidebarOpen ? "sidebar-expanded" : "sidebar-collapsed"}`}>
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} openPalette={() => setPalette(true)} leadCount={leads.length} pendingCount={brief.pendingApprovals.length} />
      <main className="main" id="overview">
        <header className="topbar">
          <div><div className="eyebrow"><Sparkles size={15} /> Daily command center</div><h1>Clinic pipeline,<br />clearly in view.</h1><p className="lead">Research medical clinics, score fit from evidence, approve outreach, and follow up without losing the thread.</p></div>
          <div className="top-actions"><button className="icon-button secondary" aria-label="Notifications" onClick={() => notify("No new notifications")}><Bell size={19} /></button><button className="icon-button secondary" aria-label="Toggle theme" onClick={() => setDark(!dark)}>{dark ? <Sun size={19} /> : <Moon size={19} />}</button><div className="pill"><span className="dot" /> {liveNeon ? "Live Neon workspace" : "Sign in for Neon data"}</div></div>
        </header>
        <section className="stats" aria-label="Daily brief">
          {stats.map(({ label, value, help, icon: Icon }, index) => <motion.article className="card stat-card" key={label} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }}><div className="stat-icon"><Icon size={21} /></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-help">{help}</div></motion.article>)}
        </section>
        <PipelinePanel leads={leads} pipeline={pipeline} liveNeon={liveNeon} />
        <LeadWorkspace leads={leads} filtered={filtered} selected={selected} selectedId={selectedId} setSelectedId={setSelectedId} query={query} setQuery={setQuery} stage={stage} setStage={setStage} drafts={drafts} suppression={suppression} updateDraft={updateDraft} />
        <OperationsPanel csv={csv} setCsv={setCsv} leads={leads} suppression={suppression} reply={reply} setReply={setReply} manualLog={manualLog} setManualLog={setManualLog} />
        <footer className="footer-card"><Logo size={38} /><div><strong>LeadToClient</strong><span>Evidence first. Approval always. Built for medical clinic growth.</span></div><a href="#overview">Back to top <ArrowUpRight size={16} /></a></footer>
      </main>
      <CommandPalette open={palette} close={() => setPalette(false)} query={query} setQuery={setQuery} leads={leads} select={setSelectedId} />
      <AnimatePresence>{toast && <motion.div className="toast" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}><CheckCircle2 size={18} />{toast}</motion.div>}</AnimatePresence>
    </div>
  );
}
