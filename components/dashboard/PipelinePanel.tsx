import { motion } from "motion/react";
import { Activity, ChevronRight, MessageSquareText, Search, Send, UserPlus } from "lucide-react";
export default function PipelinePanel({ leads, pipeline, liveNeon }: { leads: unknown[]; pipeline: { name: string; count: number }[]; liveNeon: boolean }) {
  return (
        <section className="card section pipeline-card">
          <div className="section-head"><div><div className="eyebrow"><Activity size={15} /> Pipeline intelligence</div><h2>Where every clinic stands</h2></div><span className="badge">{liveNeon ? "Live Neon data" : "Sample preview"}</span></div>
          <div className="pipeline-summary"><div><strong>{leads.length}</strong><span>clinics in pipeline</span></div><div><strong>{Math.round((pipeline[2].count / Math.max(1, leads.length)) * 100)}%</strong><span>reached contacted</span></div><div><strong>{pipeline[3].count}</strong><span>replies received</span></div></div>
          <div className="pipeline">{pipeline.map((item, index) => { const icons = [UserPlus, Search, Send, MessageSquareText]; const Icon = icons[index]; const percent = Math.round((item.count / Math.max(1, leads.length)) * 100); return <motion.div className="pipeline-step" key={item.name} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}><div className="pipeline-node"><Icon size={22} /></div><div className="pipeline-bar"><motion.span initial={{ height: 0 }} animate={{ height: `${Math.max(14, percent)}%` }} transition={{ delay: 0.25 + index * 0.12, duration: 0.8 }} /><div className="pipeline-value"><strong>{item.count}</strong><small>{percent}% of pipeline</small></div></div><span className="pipeline-label">{item.name}</span><small className="pipeline-help">{["Fresh clinics to research", "Evidence and ICP ready", "Outreach in progress", "Conversations started"][index]}</small>{index < pipeline.length - 1 && <ChevronRight className="pipeline-arrow" />}</motion.div>; })}</div>
          <div className="pipeline-track"><motion.span initial={{ width: 0 }} animate={{ width: "66%" }} transition={{ duration: 1, delay: 0.4 }} /></div><div className="pipeline-track-labels"><span>Discovery</span><span>Research</span><span>Outreach</span><span>Reply</span></div>
        </section>
  );
}
