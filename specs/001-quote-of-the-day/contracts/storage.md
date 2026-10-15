# Storage Contract: Favorites

The persisted data format. Changing it is a breaking change and requires a new key version
(Constitution V).

| Property | Value |
|---|---|
| Mechanism | `window.localStorage` (per origin, per browser profile) |
| Key | `qotd.favorites.v1` |
| Value | JSON array of unique quote-ID strings |
| Example | `["jobs-stay-hungry","angelou-feel"]` |
| Empty state | Key missing, or `[]` |
| Written | After every favorite toggle (the full array is rewritten) |

## Reader guarantees

- The reader never throws to the caller.
- Any malformed value (bad JSON, not an array, entries that are not strings) is treated as
  empty.
- Unknown IDs and duplicates are dropped.

## Writer behavior

- A failed write (`QuotaExceededError`, `SecurityError`, or storage unavailable) is caught.
  The in-memory state is kept, and `saveFailed()` reports `true`.

## Future versions

- A new format MUST use a new key, such as `qotd.favorites.v2`.
- A future version MAY migrate from `v1` and then delete it.
