# LeadSpark Status

Completed in code:
- Guardrails and build plan
- Next.js TypeScript skeleton
- Supabase schema migration with row-level security and atomic draft claim function
- Supabase email login page
- Dashboard preview with invented sample clinic records
- Medical clinic ICP profile, scoring rules, voice starter, outreach style
- Project skills for ICP onboarding, lead finding, copywriting, spam checking, and manual LinkedIn drafting
- Lead discovery query script with evidence-first workflow
- CSV dry-run import and duplicate protection
- Enrichment evidence model and preview
- Evidence-based ICP scoring
- Email and LinkedIn draft generation
- Approval queue preview and send guard
- Zernio client from official OpenAPI spec: account listing, mailbox connect link, message listing, send, reply
- Reply classification including Roman Urdu opt-outs
- Manual LinkedIn reply log preview
- Follow-up and daily brief logic
- Tests for duplicates, scoring, classification, CSV, send guard, draft length, and fake Zernio client

Blocked on Moeez or external accounts:
- Hosted Supabase project URL and keys are not configured. Migration is ready but not applied to a hosted project.
- Zernio account, profile ID, API key, mailbox connection, TEST_ALLOWLIST address, and explicit test-send confirmation are not provided.
- ICP geography, clinic size, website, and voice interview answers remain unknown.
- Real lead discovery requires reviewed search queries and opening company websites for evidence. No real leads were invented or saved.
- LinkedIn comment sync is not automated. Manual drafting and logging only, per guardrails.

Recovery:
- Read CLAUDE.md, README.md, BUILD_PLAN.md, and this file.
- Run npm test, npm run typecheck, and npm run build.
- For API errors, re-check the official Zernio OpenAPI spec before changing endpoints.
- Never retry an uncertain send.
