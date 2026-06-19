# User Guide

## Purpose

Systango Contract Desk is a browser-based negotiation workspace for legal and
commercial teams. It keeps the current contract position, supporting documents,
risks, approvals, and follow-up work connected to each matter.

## Matter workflows

Choose the workflow when creating a matter:

- **Agreement Negotiation** provides documents, a negotiation timeline, clause
  matrix, risks, internal decisions, tasks, and an agreement-readiness
  checklist.
- **Debt Recovery** provides evidence, a recovery activity log, risks,
  authority and settlement decisions, recovery actions, and a claim-readiness
  checklist.

The workflow can be changed while editing a matter, but review its stage and
document types after changing it.

## Main areas

- **Dashboard** provides a portfolio view of live matters, open risks, overdue
  work, and pending approvals.
- **Matters** is the primary workspace. Open a matter to review and maintain its
  documents, negotiation history, clause positions, risks, approvals, and tasks.
- **Documents** lists document references and identifies the current working or
  execution version. The application stores links and metadata, not file bytes.
- **Clause Library** records preferred, fallback, and unacceptable positions.
- **Risk Register** consolidates legal and commercial risk across matters.
- **Decisions** is an actionable internal queue. Each request states the exact
  decision required, decision owner, due date, context, category, and outcome.
- **Tasks** tracks owners, priorities, due dates, and related documents or
  clauses.
- **Reports** provides operational portfolio summaries.
- **Settings** contains workspace backup, restore, and reset controls.

## Typical workflow

1. Create a matter and assign its legal and commercial owners.
2. Add the current contract documents and links.
3. Record each material counterparty ask and Systango response.
4. Capture the preferred, fallback, and final clause position.
5. Add risks and identify whether a decision is required.
6. Create a decision request with one clear question, owner, and deadline.
7. Create the next task and keep the matter's next action current.
8. When the negotiation finishes, record the final agreed position and signed
   document, then close or archive the matter.

## Backup and restore

All workspace data is stored in the current browser profile.

1. Open **Settings**.
2. Select **Export JSON** and keep the downloaded file in an approved secure
   location.
3. To restore, select **Import JSON**, choose a valid export, review the warning,
   and confirm the overwrite.

Import replaces the current browser workspace. Export a backup first if the
existing data must be retained.

## Important operating notes

- Use a single, controlled browser profile for the MVP.
- Do not rely on browser data as the only copy of important negotiation records.
- Source links should point to access-controlled document repositories.
- Deleting a matter also removes its related records from the local workspace.
- Reset restores the included demonstration data.

## Sample recovery matters

Greenleaf and Home Royalties are intentionally separate debt recovery matters.
They have independent claim values, evidence, risks, decisions, and actions.
