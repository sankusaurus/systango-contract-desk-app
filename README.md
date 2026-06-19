# Systango Contract Desk

Systango Contract Desk is a client-side contract negotiation control room for legal teams. It is designed to answer the questions that get lost across redlines, emails, document versions, and internal approvals:

- What is the current status and current document?
- What did the counterparty ask for?
- What position did Systango take, and why?
- What was finally agreed?
- Which risks and approvals remain open?
- What needs to happen next?

This is deliberately not a generic CRM or document repository. It preserves negotiation memory at matter, document, issue, clause, risk, approval, and task level.

The workspace now separates two operating models:

- **Agreement Negotiation** for drafts, redlines, clause positions, decisions,
  risks, and execution.
- **Debt Recovery** for claim evidence, recovery activity, authority,
  settlement, and follow-up actions.

## Stack

- React 19
- Vite
- TypeScript in strict mode
- Tailwind CSS
- shadcn/ui-style local components built on Radix UI primitives
- Zod validation
- localStorage persistence
- Vitest

## Repository documentation

- [User guide](docs/USER_GUIDE.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Deployment guide](docs/DEPLOYMENT.md)
- [Handover and verification](docs/HANDOVER.md)

## Run locally

Requirements: Node.js 20 or newer and pnpm.

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

If PowerShell reports that `node` is not recognized, add the Node installation
directory to `PATH`, restart PowerShell, and run the commands again. The
application itself does not require a backend service.

## Build

```bash
pnpm test
pnpm lint
pnpm build
```

The production build is written to `dist/`.

## GitHub Pages

The app uses hash-based routing and a relative Vite base path, so it can be served from a GitHub Pages project site without server-side route rewrites.

1. Set the repository's Pages source to GitHub Actions, or publish the `dist/` directory.
2. Build and deploy:

```bash
pnpm deploy
```

The `gh-pages` package publishes `dist/` to the `gh-pages` branch. Your Git credentials must already be configured.

## Data storage, backup, and restore

The MVP stores all data in the current browser's `localStorage`. There is no external backend and no contract data is transmitted by the app.

Use **Settings → Export JSON** to download a complete backup. Use **Import JSON** to validate and restore a backup. Import shows a destructive overwrite warning before replacing current data.

The schema is versioned (`version: 1`) and validated with Zod. The state layer is separated from the UI so a future API-backed repository can replace local persistence without rebuilding the screens.

## Included sample data

The demo workspace includes:

- Reconome
- Procurement Sharks
- Data Driven Decisions
- Greenleaf

It also includes standard positions for invoice disputes, IP assignment, liability caps, confidentiality return/destruction, acceptance, and client dependencies.

Greenleaf and Home Royalties are separate debt recovery matters. The remaining
sample matters are agreement negotiations.

## Current limitations

- Browser-local data is device and browser-profile specific.
- There is no authentication, multi-user concurrency, or permission model.
- Links point to external sources; files are not uploaded or stored in the app.
- Reports are operational on-screen views rather than downloadable PDFs or spreadsheets.
- Dates use the browser's local clock and are not yet timezone-aware at record level.

## Roadmap

- Backend repository adapter and authenticated workspaces
- Role-based access and entity-level permissions
- Audit history and immutable change events
- Google Drive and email integrations
- Clause-library suggestions and comparison tools
- Notifications and approval workflows
- Report export to PDF/XLSX
- Full-text indexing and advanced saved filters
