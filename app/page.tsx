export default function HomePage() {
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", maxWidth: 900, margin: "0 auto", padding: 32, lineHeight: 1.6 }}>
      <h1>LeadSpark</h1>
      <p>AI sales system for medical clinics: lead discovery, company research, enrichment, ICP scoring, outreach drafting, approval, email testing, reply sync, follow-up, and daily prioritization.</p>
      <p><a href="dashboard/">Open dashboard preview</a> · <a href="login/">Login</a></p>
      <p>Sample data only in this preview. No email sends without exact draft approval, suppression check, TEST_MODE and allowlist protection, preview, and explicit confirmation.</p>
    </main>
  );
}
