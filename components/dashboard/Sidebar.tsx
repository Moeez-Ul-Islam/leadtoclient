import { Bot, ClipboardCheck, FileUp, Inbox, LayoutDashboard, PanelLeftClose, PanelLeftOpen, Search, ShieldCheck, Users } from "lucide-react";
import Logo from "../Logo";
const nav = [["Overview", LayoutDashboard, "#overview"], ["Leads & research", Users, "#leads"], ["Approvals", ClipboardCheck, "#approvals"], ["CSV import", FileUp, "#import"], ["Replies", Inbox, "#replies"], ["Login", ShieldCheck, "../login/"]] as const;
export default function Sidebar({ open, setOpen, openPalette, leadCount, pendingCount }: { open: boolean; setOpen: (v: boolean) => void; openPalette: () => void; leadCount: number; pendingCount: number }) {
  return (
      <aside className="sidebar">
        <div className="brand"><Logo /><div className="sidebar-text"><strong>LeadToClient</strong><small>Clinic growth OS</small></div><button className="sidebar-toggle" onClick={() => setOpen(!open)} aria-label={open ? "Collapse sidebar" : "Expand sidebar"} title={open ? "Collapse sidebar" : "Expand sidebar"}>{open ? <PanelLeftClose size={19} /> : <PanelLeftOpen size={19} />}</button></div>
        <button className="command-trigger" onClick={() => openPalette()} title="Search workspace"><Search size={18} /><span className="sidebar-text">Search workspace</span><kbd>Ctrl K</kbd></button>
        <nav className="nav" aria-label="Dashboard">
          {nav.map(([label, Icon, href], index) => <a key={label} className={index === 0 ? "active" : ""} href={href} title={label}><span className="nav-label"><Icon size={18} /><span className="sidebar-text">{label}</span></span>{index < 3 && <span>{index === 0 ? leadCount : index === 1 ? leadCount : pendingCount}</span>}</a>)}
        </nav>
        <div className="ai-panel" title="AI operator"><div className="ai-orb"><Bot size={22} /></div><div className="sidebar-text"><strong>AI operator</strong><p>Evidence first. Approval always. No invented clinic facts.</p><span className="badge">Safe mode active</span></div></div>
        <div className="side-note" title="Protected sending"><ShieldCheck size={18} /><div className="sidebar-text"><strong>Protected sending</strong><br />TEST_MODE, suppression, allowlist, preview, and confirmation stay on.</div></div>
      </aside>
  );
}
