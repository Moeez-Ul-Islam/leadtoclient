# LeadToClient Build Plan

Goal: a local-first AI sales system for lead discovery, company research, enrichment, ICP scoring, outreach drafting, approval, email testing, reply sync, follow-up, and daily prioritization.

Stack: Next.js, TypeScript, Supabase authentication and database, TypeScript scripts in /scripts, Claude Code skills in .claude/skills. Zernio only where the current official API and plan support the required feature.

No application code is written in Phase 0.

## Phase 0: Guardrails and plan
Deliverables: CLAUDE.md, BUILD_PLAN.md.
Test: read both files and confirm the approval, test-mode, suppression, evidence, LinkedIn, secret, and no-retry rules are present.
Stop for Moeez approval.

## Phase 1: Project skeleton
Deliverables: Next.js TypeScript app, scripts folder, Supabase client structure, .gitignore, .env.example with names only, clean folder layout.
Test: install only after confirmation, start the app, open the home page, confirm .env.local and real data are ignored by git.
Stop for Moeez approval.

## Phase 2: Database design and sample data
Deliverables: schema proposal for companies, contacts, leads, research evidence, scores, drafts, approvals, messages, activities, suppression list, and sync state. Invented sample records only.
Test: review tables and relationships in plain language before any migration. Apply migration only after confirmation. Verify sample records can be read.
Stop for Moeez approval.

## Phase 3: Authentication and dashboard shell
Deliverables: Supabase login, protected dashboard, navigation for leads, research, drafts, approvals, replies, follow-ups, and daily brief.
Test: logged-out user cannot open dashboard. Logged-in test user can. No real client data.
Stop for Moeez approval.

## Phase 4: ICP interview and scoring rules
Deliverables: client-profile.yaml from a one-question-at-a-time interview, icp.md with fit criteria, disqualifiers, transparent 100-point score, points per criterion, and evidence needed.
Test: score invented sample companies by hand and compare with the rules. Unknown earns no points and is not negative.
Stop for Moeez approval.

## Phase 5: Writing voice and outreach style
Deliverables: voice.md and outreach-style.md from Moeez answers and pasted examples. No invented proof, clients, metrics, or claims.
Test: draft sample copy from invented records and check tone, length, opt-out, and spam-risk words.
Stop for Moeez approval.

## Phase 6: Lead discovery
Deliverables: find-leads skill and TypeScript script. Default 5 leads, maximum 20. Search queries shown first. Company websites opened for verification. Evidence table before saving. Dedupe and suppression checks.
Test: run with a narrow sample query, inspect evidence URLs, confirm fewer results are returned instead of padding, and save only selected rows.
Stop for Moeez approval.

## Phase 7: CSV import and duplicate protection
Deliverables: CSV preview, field mapping, dry-run classification as new, duplicate, suppressed, or invalid. Confirmation before import.
Test: invented CSV covering case-insensitive email duplicates, normalized LinkedIn URLs, same-name people at different companies, website variations, and ambiguous matches for manual review.
Stop for Moeez approval.

## Phase 8: Company enrichment
Deliverables: research up to five new-stage contacts per run from public company pages, excluding LinkedIn and gated sources. Facts carry source URL and date. Potential problem is labeled GUESS. Preview before saving.
Test: enrich invented or selected sample companies and verify every factual claim has a source. Unknown remains unknown.
Stop for Moeez approval.

## Phase 9: Evidence-based ICP scoring
Deliverables: score breakdown by criterion, points, evidence, unknown criteria, and disqualifier override.
Test: score sample records with known, unknown, and disqualifying evidence. Confirm totals and explanations match icp.md.
Stop for Moeez approval.

## Phase 10: Draft outreach and approval queue
Deliverables: maximum five contacts per run, email draft under 100 words, subject under six words, sourced opening fact, one problem, one offer line, one question, opt-out. LinkedIn note under 200 characters only when a sourced profile exists. Drafts only.
Test: confirm suppressed contacts and contacts with open drafts are skipped. Confirm nothing can send from draft state.
Stop for Moeez approval.

## Phase 11: Zernio read-only foundation
Deliverables: read the current official OpenAPI specification first, report endpoints and permissions, then build a safe client with env-loaded key, timeouts, read-only retries, Retry-After handling, safe errors, and no secret or body logs. First feature is read-only connected-account listing only.
Test: fake-client tests first, then one read-only account listing after confirmation.
Stop for Moeez approval.

## Phase 12: Mailbox connection and test email
Deliverables: supported OAuth flow if current Zernio docs and plan allow it. Moeez completes login manually from the printed authentication URL. Store only the needed account ID. Test email only to the first TEST_ALLOWLIST address with TEST_MODE=true, preview, and explicit confirmation.
Test: fake-client tests, preview check, one plain-text test email, accurate sent, failed, or unknown result. No retry after uncertainty.
Stop for Moeez approval.

## Phase 13: Safe sending
Deliverables: approved drafts only, final suppression, address, TEST_MODE, and allowlist checks, preview and confirmation, atomic claim to prevent concurrent sends, exact approved text, maximum ten sends per run, dry-run support.
Test: fake-client tests for suppression, allowlist, concurrency, post-approval edit, timeout, missing key, definite failure, and unknown outcome.
Stop for Moeez approval.

## Phase 14: Reply sync and classification
Deliverables: read recent mailbox messages through verified API, match exact normalized sender emails to existing CRM contacts only, preview candidates, save once by external message ID, classify replies, suppress opt-outs immediately, mark bounces, protect stage order.
Test: fake mailbox data for interested, question, not now, not interested, unsubscribe in English and Roman Urdu, out of office, bounce, and unclear.
Stop for Moeez approval.

## Phase 15: Manual LinkedIn workflow
Deliverables: LinkedIn connection note, first message, and two follow-up drafts from sourced CRM facts. Manual reply logging with optional stage change only after confirmation. No LinkedIn access automation.
Test: confirm drafts save without opening LinkedIn and manual reply logs create activities correctly.
Stop for Moeez approval.

## Phase 16: Follow-ups and daily brief
Deliverables: follow-up suggestions with rationale, draft-only follow-ups, dismissal and editing, daily brief for replies, pending approvals, due follow-ups, stalled leads, and priorities linked to source records.
Test: use invented records with known dates and verify the brief contains only real CRM records and no fabricated metrics.
Stop for Moeez approval.

## Phase 17: Hardening and recovery
Deliverables: error explanations, smallest-fix workflow, scope-creep checklist, API spec re-check process, session recovery summary from CLAUDE.md, README, plan, and files.
Test: simulate errors with fake clients and confirm no send is retried automatically.
Stop for Moeez approval.

## Decisions confirmed
- Project folder: LeadToClient in this workspace.
- Deployment direction: online, with hosted Supabase.
- First target market: medical clinics.
- Zernio account status: not confirmed yet. Zernio is only for mailbox connection, approved email sending, and reply sync if its current API and plan support those features. Lead discovery, research, scoring, drafting, and approval do not need Zernio.
