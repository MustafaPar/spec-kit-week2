# UI Contract: Quote of the Day Page

The page's user-facing interface. Integration tests (jsdom) and manual checks target these
element IDs, roles, and labels, so changing any of them is a contract change (Constitution III).

## Elements

| ID | Element | Required attributes / content |
|---|---|---|
| `quote` | `<figure>` with `aria-live="polite"` | Holds the quote text and author. |
| `quote-text` | `<blockquote>` | The current quote's text. Exactly one quote is shown (FR-002). |
| `quote-author` | `<figcaption>` | `— {author}`, or `— Unknown`. |
| `new-quote` | `<button type="button">` | Visible text "New quote". Never disabled, including with a 1-quote collection (FR-005). |
| `favorite-toggle` | `<button type="button">` | `aria-pressed="true"` or `"false"`, and `aria-label` set to "Remove from favorites" or "Add to favorites" to match (FR-007, FR-011). |
| `storage-notice` | `<p role="status">` | Hidden (`hidden` attribute) while `saveFailed()` is false. When it is shown, its text says favorites can't be saved in this browser. |

## Behaviors

| Trigger | Precondition | Result |
|---|---|---|
| Page load | Any collection size ≥ 1 | One random quote is rendered. The toggle reflects whether that quote is a favorite. |
| Click or keyboard-activate `new-quote` | Collection ≥ 2 | A different quote is rendered (FR-003, FR-004). The toggle state updates to match it. |
| Click or keyboard-activate `new-quote` | Collection = 1 | The same quote is re-rendered. The handler returns immediately with no loop or error, and the button stays enabled (FR-005). |
| Activate `favorite-toggle` | Quote not a favorite | Becomes a favorite: `aria-pressed="true"`, label "Remove from favorites". Persisted (FR-006, FR-008). |
| Activate `favorite-toggle` | Quote is a favorite | Removed: `aria-pressed="false"`, label "Add to favorites". Persisted. |
| Page load, or any favorite toggle | Storage is unavailable, or a read/write throws (`saveFailed()` is true) | `storage-notice` is shown. Quotes and the toggle keep working for the session (FR-010). |
| Page load | The stored value is malformed, but storage works | Favorites start empty and no notice is shown. The next toggle overwrites the bad value. |

## Layout

- No horizontal scrolling from a 320px viewport upward (FR-012).
- Long quotes wrap fully readable.
- Both buttons are reachable with Tab in DOM order (`new-quote`, then `favorite-toggle`) and
  have a visible focus indicator (SC-006).
