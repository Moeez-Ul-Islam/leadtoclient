import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, Search, Users, X } from "lucide-react";
import { scoreLead, type Lead } from "../../lib/domain/core";
type Props = { open: boolean; close: () => void; query: string; setQuery: (v: string) => void; leads: Lead[]; select: (id: string) => void };
export default function CommandPalette({ open, close, query, setQuery, leads, select }: Props) {
  return (
      <AnimatePresence>{open && <motion.div className="palette-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => close()}><motion.div className="command-palette" initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16 }} onClick={(e) => e.stopPropagation()}><div className="palette-head"><Search /><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search clinics or jump to a workspace area" /><button className="icon-button secondary" onClick={() => close()} aria-label="Close command palette"><X /></button></div>{leads.map((lead) => <button className="palette-item" key={lead.id} onClick={() => { select(lead.id); close(); document.querySelector("#leads")?.scrollIntoView({ behavior: "smooth" }); }}><Users size={18} /><span><strong>{lead.company}</strong><small>{lead.stage} · ICP {scoreLead(lead).score}</small></span><ChevronRight /></button>)}</motion.div></motion.div>}</AnimatePresence>
  );
}
