# LeadToClient Status

Completed in code:
- Guardrails and build plan
- Next.js TypeScript skeleton
- Neon PostgreSQL core migration applied to the free LeadToClient project on 2026-12-04. Nine public tables verified.
- Neon Auth email/password login and Neon Data API dashboard loading are implemented. Authenticated users load their own companies, contacts, evidence, drafts and suppression records through row-level security. Draft approval and rejection persist to Neon.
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
- Tests for duplicates, scoring, classification, CSV, send guard, draft length, workspace mapping, and fake Zernio client
- Architecture refactor: dashboard panels, workspace hook, typed Neon repository with bounded queries, split domain modules, server-only approved-send service, Supabase leftovers removed, ARCHITECTURE.md added

Blocked on Moeez or external accounts:
- The public dashboard shows invented sample data until Moeez creates/signs in to his Neon Auth account. After sign-in it loads live Neon records, which are currently empty.
- Zernio account, profile ID, API key, mailbox connection, TEST_ALLOWLIST address, and explicit test-send confirmation are not provided.
- ICP geography, clinic size, website, and voice interview answers remain unknown.
- Real lead discovery requires reviewed search queries and opening company websites for evidence. No real leads were invented or saved.
- LinkedIn comment sync is not automated. Manual drafting and logging only, per guardrails.

Recovery:
- Read CLAUDE.md, README.md, BUILD_PLAN.md, and this file.
- Run npm test, npm run typecheck, and npm run build.
- For API errors, re-check the official Zernio OpenAPI spec before changing endpoints.
- Never retry an uncertain send.
