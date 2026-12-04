import type { Lead } from "./types";
import { duplicateReason, isSuppressed } from "./normalize";
export function parseCsv(text: string) {
  const [head, ...lines] = text.trim().split(/\r?\n/).filter(Boolean);
  const headers = head.split(",").map((x) => x.trim());
  return lines.map((line) => { const cells = line.split(",").map((x) => x.trim()); return Object.fromEntries(headers.map((h, i) => [h, cells[i] || ""])); });
}
export function csvDryRun(rows: Record<string,string>[], existing: Lead[], suppression: string[]) {
  return rows.map((row) => {
    const lead: Lead = { id: crypto.randomUUID(), company: row.company || "", website: row.website, email: row.email, contactName: row.contactName, stage: "new", evidence: [] };
    if (!lead.company || (lead.email && !lead.email.includes("@"))) return { row, status: "invalid" };
    if (isSuppressed(lead, suppression)) return { row, status: "suppressed" };
    const dup = existing.find((x) => duplicateReason(lead, x));
    return { row, status: dup ? "duplicate" : "new", reason: dup ? duplicateReason(lead, dup) : undefined };
  });
}
