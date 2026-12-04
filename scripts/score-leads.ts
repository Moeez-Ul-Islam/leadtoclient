import { scoreLead } from "../lib/domain/core";
import { sampleLeads } from "../lib/domain/sample-data";
for (const lead of sampleLeads) console.log(lead.company, scoreLead(lead));
