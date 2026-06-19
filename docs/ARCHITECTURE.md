# Architecture

## Overview

Systango Contract Desk is a static React single-page application. It has no
application server or database in the current MVP. Vite builds the source into
static assets that can be served locally, on GitHub Pages, or by another static
hosting service.

## Runtime structure

```text
React pages and forms
        |
        v
AppStore context
        |
        +--> data helpers (upsert and cascade delete)
        +--> Zod validation
        |
        v
browser localStorage
```

## Key directories

- `src/pages/` contains route-level screens.
- `src/components/` contains reusable layout, UI, and entity forms.
- `src/store/` owns application state and persistence orchestration.
- `src/lib/validation.ts` defines the versioned Zod data contract.
- `src/lib/storage.ts` handles local browser persistence.
- `src/lib/data.ts` contains immutable collection update and delete helpers.
- `src/data/seed.ts` provides the initial demonstration workspace.
- `src/types.ts` defines domain entities and controlled values.
- `src/test/` and adjacent `*.test.*` files contain automated tests.

## Routing

The application uses `HashRouter`. URLs after `#` are handled in the browser,
which avoids server rewrite requirements and supports GitHub Pages project
sites.

## State and persistence

The full workspace is stored under:

```text
systango-contract-desk:v1
```

Data is validated on JSON import. Invalid, corrupted, or unavailable storage
falls back to the demonstration seed. Storage write failures are shown in the
Settings screen.

Legacy version 1 records are normalized during validation. Missing matter
workflow and decision-request fields are inferred so existing browser data and
older JSON exports remain usable.

## Data integrity

The version 1 schema validates:

- required values and controlled status fields;
- agreement negotiation versus debt recovery workflow classification;
- structured decision requests with category, owner, due date, and question;
- calendar dates and HTTP(S) source links;
- unique record IDs within each collection;
- references to an existing matter;
- task-to-document links within the same matter.

Deleting a matter cascades through its documents, negotiations, clause
positions, risks, approvals, and tasks.

## Security boundary

The MVP does not implement authentication, authorization, encryption, audit
history, or multi-user concurrency. Browser storage and linked document
permissions are the operative security boundaries. Production use with
sensitive contract data should add an authenticated backend and server-side
access controls.

## Extension path

The UI consumes state through the store context rather than reading
`localStorage` directly. A future API-backed repository can replace the
persistence layer while retaining most page and form components.
