# LeadToClient Architecture

## Current layers

- `app/` contains routes only. The dashboard route composes panels and owns page-level UI state.
- `components/dashboard/` contains focused dashboard panels: sidebar, pipeline, lead workspace, operations and command palette.
- `hooks/` contains browser state orchestration, including loading the signed-in workspace.
- `lib/domain/` contains pure business rules split by responsibility: types, normalization, scoring, drafts, replies, CSV, daily brief and send guard.
- `lib/data/` contains typed Neon row models, row-to-domain mapping and workspace queries. Queries are bounded with limits.
- `lib/neon/` contains Neon browser and serverless database clients.
- `lib/zernio/` contains the Zernio API client built from the official OpenAPI specification.
- `lib/server/` contains server-only application services. Approved email sending checks TEST_MODE, allowlist, suppression, approval and confirmation before calling Zernio.
- `db/migrations/` contains ordered PostgreSQL migrations.
- `tests/` covers pure domain rules, workspace mapping and the fake Zernio client.

## Security boundaries

- Browser code uses Neon Auth and Neon Data API only. Row-level security limits records to the authenticated owner.
- Secret keys stay in server or worker environments. They must never be added to GitHub Pages or browser bundles.
- Email sending and reply sync belong in a secure backend or worker, not in the static frontend.
- LinkedIn remains manual. No scraping, login automation or automated messaging.
- No outreach is sent without exact draft approval and explicit confirmation. Uncertain sends are never retried automatically.

## Scaling path

1. Keep the static frontend on GitHub Pages while the product is single-user.
2. Add a small backend or worker for Zernio sending, reply sync, scheduled follow-ups and logging.
3. Add pagination cursors when a workspace grows beyond the current bounded query limits.
4. Add structured logs, error monitoring and job retries only for safe idempotent work.
5. Add integration tests for Neon Auth, Data API row-level security and Zernio sandbox flows before multi-user launch.
