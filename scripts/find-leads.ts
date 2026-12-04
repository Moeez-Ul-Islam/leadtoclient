const count = Math.min(Number(process.argv[2] || 5), 20);
const focusText = process.argv[3] || "medical clinics";
const queries = [
  `${focusText} appointment booking contact`,
  `${focusText} practice manager contact`,
  `${focusText} association directory`,
  `${focusText} multiple locations services`,
  `${focusText} reception patient enquiries`,
];
console.log(`LeadToClient find-leads preview. Requested maximum: ${count}`);
console.log("Search queries to review before any network search:");
queries.forEach((q, i) => console.log(`${i + 1}. ${q}`));
console.log("Next step: open company websites, capture evidence URLs, exclude disqualified or suppressed records, then show evidence table before saving selected rows.");
