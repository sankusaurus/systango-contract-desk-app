# Deployment Guide

## Prerequisites

- Node.js 20 or newer
- pnpm
- A static hosting destination

## Verification

Run the quality checks before deployment:

```bash
pnpm install
pnpm lint
pnpm test
pnpm build
```

The production output is created in `dist/`.

## Local production preview

```bash
pnpm build
pnpm preview
```

Open the URL printed by Vite.

## GitHub Pages

The repository includes `.github/workflows/deploy-pages.yml`. Every push to
`main` verifies and deploys the site using GitHub Actions.

In the GitHub repository, open **Settings → Pages** and set the source to
**GitHub Actions**. The published URL appears in the workflow deployment.

## Other static hosts

Upload the contents of `dist/` to the hosting root. No backend, database,
environment variables, or route rewrite rules are required for this MVP.

## Deployment validation

After publishing, confirm:

1. The dashboard loads without console errors.
2. Navigation works after a full refresh.
3. A new matter can be created and remains after refresh.
4. Settings can export a JSON backup.
5. A valid backup can reach the import confirmation step.

## Troubleshooting

### The site does not load locally

- Confirm the Vite process is still running.
- Open the exact URL printed by the command.
- Check that the selected port is not occupied by another process.
- If `node` is not recognized, repair the Node `PATH` and restart the terminal.

### A deployed page is blank

- Confirm the host serves `dist/index.html`.
- Confirm the entire `dist/assets/` directory was uploaded.
- Rebuild rather than copying stale assets from an older `dist/`.

### Changes disappear after refresh

Browser storage may be blocked or unavailable. Use a standard browser profile,
check privacy settings, and export a backup before closing the page.
