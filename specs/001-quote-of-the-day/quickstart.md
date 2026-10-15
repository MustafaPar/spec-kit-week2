# Quickstart & Validation: Quote of the Day Page

How to run the page and confirm the spec works end to end. The interface details are in
[contracts/](./contracts/) and the data rules in [data-model.md](./data-model.md).

## Prerequisites

- Node.js ≥ 22.8 (needed for the coverage threshold flags; developed on v24) and npm
- A modern desktop browser. A phone, or browser device emulation, is needed for the layout
  check.

## Setup

```sh
npm install        # dev-only tools: eslint, prettier, jsdom, http-server
```

## Automated validation (the merge gate)

```sh
npm run check      # lint + format check + tests with coverage thresholds
```

**Expected result**:
- Zero lint errors, and the format check passes.
- All tests pass, with line, branch and function coverage at or above 80%.
- `quote-picker.js` and `favorites-store.js` show 100% branch coverage in the report.

Individual scripts: `npm run lint`, `npm run format:check`, `npm test`, `npm run test:coverage`.

## Run the page

```sh
npm start          # serves the repo root; open the printed URL (e.g. http://localhost:8080)
```

Opening `index.html` directly with `file://` will **not** work, because browsers block ES
modules there (see research R1).

## Manual scenarios

| # | Steps | Expected | Covers |
|---|---|---|---|
| 1 | Open the page. Reload 5 times. | One quote and author each time, and the quotes vary. | US1, FR-002, SC-001 |
| 2 | Press **New quote** 20 times. | The quote changes on every press, with no immediate repeat. | US2, FR-003, FR-004, SC-003 |
| 3 | Tab to **New quote** and press Enter, then Space. | A new quote appears each time, and the focus ring is visible. | FR-011, SC-006 |
| 4 | Press the favorite button. Reload until the same quote shows (or use DevTools → Application → Local Storage to confirm the key `qotd.favorites.v1`). | The button shows the favorited state, and it is still favorited after the reload. | US3, FR-006 to FR-008, SC-005 |
| 5 | Unfavorite that quote, then reload. | It is no longer a favorite, and its ID is gone from storage. | US3 |
| 6 | In DevTools, set `qotd.favorites.v1` to `not json`, then reload. | The page loads normally with no favorites and no console error. | Edge: corrupted data |
| 7 | Open the page in a context where storage is blocked (e.g. block site data in browser settings), then favorite a quote. | A quote still shows and New quote works. The storage notice appears. | FR-010 |
| 8 | Resize to a 320px width (or use device emulation) with a long quote showing. | No horizontal scrollbar, and the text wraps. | FR-012 |

## One-quote collection check (FR-005, SC-004)

This is covered automatically by tests that pass a 1-element collection to `pickNextQuote` and
to `init`. Those tests press **New quote** 100 times and assert that each press returns at
once, with the same quote shown and the button enabled. To check it by hand, temporarily
reduce `QUOTES` to one entry locally, run scenario 2, then revert the change.
