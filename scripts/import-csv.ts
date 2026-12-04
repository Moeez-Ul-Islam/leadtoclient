import { readFileSync } from "node:fs";
import { parseCsv, csvDryRun } from "../lib/domain/core";
import { sampleLeads, sampleSuppression } from "../lib/domain/sample-data";
const path = process.argv[2];
if (!path) { console.error("Usage: npm run import-csv -- sample.csv"); process.exit(1); }
const rows = parseCsv(readFileSync(path, "utf8"));
console.log(JSON.stringify(csvDryRun(rows, sampleLeads, sampleSuppression), null, 2));
console.log("Dry run only. Confirm before import.");
