import Logo from "../components/Logo";

export default function HomePage() {
  return <main className="hero"><section className="hero-card">
    <div className="brand"><Logo /><div><strong>LeadSpark</strong><small>Medical clinic sales system</small></div></div>
    <div className="eyebrow">Evidence first outreach</div>
    <h1>Find clinics. Prove fit. Approve every message.</h1>
    <p className="lead">Lead discovery, company research, enrichment, ICP scoring, outreach drafting, approval, email testing, reply sync, follow-up, and daily prioritization in one calm workspace.</p>
    <div className="feature-grid">
      <article className="feature"><h3>Research with sources</h3><p className="muted">Facts carry source URLs. Unknown information stays unknown.</p></article>
      <article className="feature"><h3>Transparent ICP score</h3><p className="muted">See every point, every unknown, and every disqualifier.</p></article>
      <article className="feature"><h3>Safe sending</h3><p className="muted">Approval, suppression, TEST_MODE, allowlist, preview, and confirmation before any send.</p></article>
    </div>
    <div className="actions"><a className="cta" href="dashboard/">Open dashboard</a><a className="cta secondary" href="login/">Login</a></div>
  </section></main>;
}
