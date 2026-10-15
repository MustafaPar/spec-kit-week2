# Data Model: Quote of the Day Page

**Feature**: [spec.md](./spec.md) | **Research**: [research.md](./research.md)

## Quote

One entry in the built-in collection. It is defined in `src/quotes.js` and never changes at
runtime.

| Field | Type | Rules |
|---|---|---|
| `id` | string | Required. Kebab-case (`^[a-z0-9]+(-[a-z0-9]+)*$`), unique in the collection, and stable across releases (R7). |
| `text` | string | Required. Non-empty after trimming. |
| `author` | string \| null | Optional. `null`, missing, or blank values display as `"Unknown"` (User Story 1, scenario 3). |

**Collection rules**:
- The shipped collection has ≥ 20 quotes (FR-001).
- All IDs are unique.
- The code MUST also work correctly with a 1-quote collection (FR-005).

Unit tests in `tests/unit/quotes.test.js` enforce these rules.

## FavoritesSet

The set of quote IDs the visitor has favorited.

| Aspect | Definition |
|---|---|
| In memory | A `Set<string>` of quote IDs. Each ID appears at most once (FR-009). |
| Persisted | `localStorage["qotd.favorites.v1"]` is a JSON array of ID strings, e.g. `["jobs-stay-hungry","angelou-feel"]`. See [contracts/storage.md](./contracts/storage.md). |
| Relationship | Every ID MUST refer to a `Quote.id` in the current collection. Unknown IDs are dropped on load. |

**Validation on load**:
1. Storage is unavailable or throws: start empty, with `saveFailed = true`.
2. The value is missing: start empty.
3. The value is not valid JSON, or not an array: start empty and ignore the bad value.
4. Entries that are not strings, or not known IDs, are dropped.
5. Duplicates are collapsed.

### Favorite toggle state (per quote)

```text
          toggle()                       toggle()
not-favorited ────────► favorited ────────► not-favorited
                 (write attempted)           (write attempted)
```

- Each toggle updates memory first, then tries to persist the change.
- If the write fails, the in-memory state still changes, and `saveFailed` becomes `true`. The UI
  shows a notice (Edge Case: storage blocked).

## Display state (UI, not persisted)

| Field | Meaning |
|---|---|
| `currentQuoteId` | ID of the quote on screen. Set on load (FR-002) and on each "New quote" press (FR-003 to FR-005). |
| `isFavorite` | Derived from `FavoritesSet.has(currentQuoteId)`, and drives the toggle's `aria-pressed` and label (FR-007, FR-011). |
| `storageNotice` | Shown when `saveFailed` is `true`. |
