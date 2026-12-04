import type { Lead, Draft } from "./core";
export const sampleLeads: Lead[] = [
  { id:"sample-1", company:"Example Family Clinic", website:"https://example-clinic.test", description:"Invented sample medical clinic", location:"Sample City", contactName:"Ayesha Khan", contactRole:"Practice Manager", email:"hello@example-clinic.test", emailSourceUrl:"https://example-clinic.test/contact", emailKind:"shared", stage:"enriched", isClinic:true, activeWebsite:true, appointmentPath:true, multipleServicesOrLocations:true, evidence:[{claim:"the clinic lists family medicine and appointment booking",sourceUrl:"https://example-clinic.test/services",researchedAt:"2026-12-04"}], lastActivityAt:"2026-12-04", followUpAt:"2026-12-04" },
  { id:"sample-2", company:"Sample Dental Care", website:"https://sample-dental.test", description:"Invented sample dental clinic", location:"Sample Town", email:"care@sample-dental.test", emailSourceUrl:"https://sample-dental.test/contact", emailKind:"shared", stage:"new", isClinic:true, activeWebsite:true, appointmentPath:true, evidence:[{claim:"the clinic lists dental checkups and a contact page",sourceUrl:"https://sample-dental.test",researchedAt:"2026-12-04"}], lastActivityAt:"2026-11-20" },
  { id:"sample-3", company:"Demo Wellness Clinic", website:"https://demo-wellness.test", description:"Invented sample clinic", stage:"contacted", isClinic:true, activeWebsite:true, evidence:[{claim:"the clinic lists wellness consultations",sourceUrl:"https://demo-wellness.test",researchedAt:"2026-12-04"}], lastActivityAt:"2026-11-20", followUpAt:"2026-12-03" },
];
export const sampleDrafts: Draft[] = [
  { id:"draft-1", leadId:"sample-1", channel:"email", subject:"Clinic receptionist help", body:"Sample draft only. Approve exact text before any send.", status:"draft" },
];
export const sampleSuppression = ["blocked@example.test", "suppressed-clinic.test"];
