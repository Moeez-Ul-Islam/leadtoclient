export type ReplyLabel = "interested" | "question" | "not_now" | "not_interested" | "unsubscribe" | "out_of_office" | "bounce" | "unclear";
export function classifyReply(text: string): { label: ReplyLabel; confidence: number; evidence: string } {
  const t = text.toLowerCase();
  const rules: [ReplyLabel, string[]][] = [
    ["unsubscribe", ["unsubscribe", "remove me", "stop emailing", "band karo", "mujhe email na karo", "dobara email na"]],
    ["bounce", ["delivery failed", "mailbox unavailable", "undeliverable", "address not found"]],
    ["out_of_office", ["out of office", "on leave", "away from office"]],
    ["not_interested", ["not interested", "no thanks", "nahi chahiye"]],
    ["not_now", ["not now", "later", "next month", "abhi nahi"]],
    ["interested", ["interested", "send details", "book a call", "demo"]],
    ["question", ["?", "price", "cost", "how does"]],
  ];
  for (const [label, words] of rules) { const hit = words.find((w) => t.includes(w)); if (hit) return { label, confidence: 0.9, evidence: hit }; }
  return { label: "unclear", confidence: 0.4, evidence: "No clear signal" };
}
