import Logo from "../components/Logo";
import { ArrowRight, Bot, CheckCircle2, Gauge, SearchCheck, ShieldCheck, Sparkles } from "lucide-react";

export default function HomePage() {
  return <main className="hero"><section className="hero-card">
    <div className="brand"><Logo /><div><strong>LeadToClient</strong><small>Medical clinic sales system</small></div></div>
    <div className="eyebrow"><Sparkles size={15} /> Evidence first outreach</div>
    <h1>Find clinics. Prove fit. Approve every message.</h1>
    <p className="lead">Lead discovery, company research, enrichment, ICP scoring, outreach drafting, approval, email testing, reply sync, follow-up, and daily prioritization in one calm workspace.</p>
    <div className="feature-grid">
      <article className="feature"><SearchCheck /><h3>Research with sources</h3><p className="muted">Facts carry source URLs. Unknown information stays unknown.</p></article>
      <article className="feature"><Gauge /><h3>Transparent ICP score</h3><p className="muted">See every point, every unknown, and every disqualifier.</p></article>
      <article className="feature"><ShieldCheck /><h3>Safe sending</h3><p className="muted">Approval, suppression, TEST_MODE, allowlist, preview, and confirmation before any send.</p></article>
    </div>
    <div className="workflow-strip">
      {["Discover", "Research", "Score", "Draft", "Approve", "Follow up"].map((step, index) => <div key={step}><span>{index + 1}</span><strong>{step}</strong>{index < 5 && <ArrowRight size={16} />}</div>)}
    </div>
    <div className="actions"><a className="cta" href="dashboard/">Open dashboard <ArrowRight size={18} /></a><a className="cta secondary" href="login/">Login</a></div>
    <p className="muted"><Bot size={16} /> AI operator with human approval. <CheckCircle2 size={16} /> No invented clinic facts.</p>
  </section></main>;
}
