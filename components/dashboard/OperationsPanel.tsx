import { FileUp, Inbox } from "lucide-react";
import { classifyReply, csvDryRun, parseCsv, type Lead } from "../../lib/domain/core";
type Props = { csv: string; setCsv: (v: string) => void; leads: Lead[]; suppression: string[]; reply: string; setReply: (v: string) => void; manualLog: string; setManualLog: (v: string) => void };
export default function OperationsPanel({ csv, setCsv, leads, suppression, reply, setReply, manualLog, setManualLog }: Props) {
  const classification = reply ? classifyReply(reply) : undefined; const csvPreview = csvDryRun(parseCsv(csv), leads, suppression);
  return (
        <div className="grid">
          <section className="card section" id="import"><div className="eyebrow"><FileUp size={15} /> Safe import</div><h2>CSV dry run</h2><label htmlFor="csv">CSV data</label><textarea id="csv" value={csv} onChange={(e) => setCsv(e.target.value)} rows={5} /><ul className="result-list">{csvPreview.map((x, i) => <li key={i}><strong>{x.row.company}</strong><span className="badge">{x.status}</span>{x.reason && <small>{x.reason}</small>}</li>)}</ul><p className="muted">Preview only. Confirm before import.</p></section>
          <section className="card section" id="replies"><div className="eyebrow"><Inbox size={15} /> Reply intelligence</div><h2>Classify replies</h2><label htmlFor="reply">Sample reply</label><textarea id="reply" value={reply} onChange={(e) => setReply(e.target.value)} rows={3} placeholder="Paste a sample reply" />{classification && <p className="notice"><strong>{classification.label}</strong> · confidence {classification.confidence} · evidence: {classification.evidence}</p>}<label htmlFor="linkedin">Manual LinkedIn reply log</label><textarea id="linkedin" value={manualLog} onChange={(e) => setManualLog(e.target.value)} rows={3} placeholder="Paste LinkedIn reply manually. No LinkedIn automation." />{manualLog && <p className="notice">Ready to log after confirmation. Stage will not change automatically.</p>}</section>
        </div>
  );
}
