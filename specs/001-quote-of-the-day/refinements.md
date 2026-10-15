# Spec Refinement Log: Quote of the Day Page

Source material for `writeup.md`. Records the exact wording of `spec.md` before and after each
refinement.

## Refinement 1 — Single-quote collection behavior (2026-10-15)

**Problem**: The original spec said "New quote" always shows a *different* quote (FR-003) but
also said a one-quote collection "shows the same (only) quote" (Edge Cases). With only one
quote, a "pick until different" rule cannot be satisfied and could retry forever. The spec did
not resolve the conflict or forbid that loop.

**Decision**: When the collection has exactly one quote, "New quote" stays enabled, finishes
immediately, and re-displays the same quote. Repeating the quote is allowed only in this case.

### Edge Cases

Before:

> - **Collection with one quote**: "New quote" shows the same (only) quote; no error occurs.

After:

> - **Collection with exactly one quote**: Pressing "New quote" re-displays that same quote. The
>   "no consecutive repeat" rule does not apply, because no other quote exists. The press MUST
>   finish immediately: the page MUST NOT freeze, loop endlessly searching for a different
>   quote, disable the button, or show an error. The favorite state of the quote is unchanged.

### FR-003

Before:

> - **FR-003**: The system MUST provide a "New quote" control that replaces the displayed quote
>   with a randomly chosen different quote.

After:

> - **FR-003**: The system MUST provide a "New quote" control that, when the collection contains
>   two or more quotes, replaces the displayed quote with a randomly chosen different quote.

### FR-005 (new requirement)

Before: *(none)*

After:

> - **FR-005**: When the collection contains exactly one quote, the "New quote" control MUST
>   remain enabled and functional: each press MUST complete immediately and re-display that same
>   quote, without an endless retry loop, freeze, or error. Showing the same quote again is
>   allowed only in this case.

### User Story 2 — Independent Test

Before:

> **Independent Test**: With a quote displayed, press "New quote" repeatedly and confirm a
> different quote replaces the current one each time.

After:

> **Independent Test**: With a collection of two or more quotes, press "New quote" repeatedly and
> confirm a different quote replaces the current one each time. With a collection of exactly one
> quote, press "New quote" repeatedly and confirm the page stays responsive and keeps showing
> that quote.

### User Story 2 — Acceptance Scenarios

Before:

> 1. **Given** a quote is displayed, **When** the visitor presses "New quote", **Then** a
>    different quote from the collection replaces it.
> 2. **Given** a quote is displayed, **When** the visitor presses "New quote" many times in a
>    row, **Then** the same quote is never shown twice consecutively.
> 3. **Given** the visitor uses only a keyboard, **When** they move focus to "New quote" and
>    activate it, **Then** a new quote is displayed.

After:

> 1. **Given** the collection has two or more quotes and a quote is displayed, **When** the
>    visitor presses "New quote", **Then** a different quote from the collection replaces it.
> 2. **Given** the collection has two or more quotes, **When** the visitor presses "New quote"
>    many times in a row, **Then** the same quote is never shown twice consecutively.
> 3. **Given** the collection contains exactly one quote, **When** the visitor presses
>    "New quote" (once or many times), **Then** the same quote remains displayed, the page stays
>    responsive, the button stays enabled, and no error is shown.
> 4. **Given** the visitor uses only a keyboard, **When** they move focus to "New quote" and
>    activate it, **Then** a quote is displayed per scenarios 1–3.

### Success Criteria

Before:

> - **SC-003**: In 100 consecutive "New quote" presses, the same quote never appears twice in a
>   row, and at least half of the collection is shown at least once.

After:

> - **SC-003**: With the full built-in collection, in 100 consecutive "New quote" presses the
>   same quote never appears twice in a row, and at least half of the collection is shown at
>   least once.
> - **SC-004**: With a one-quote collection, 100 consecutive "New quote" presses each complete
>   within 0.5 seconds, the page stays responsive, and the same quote stays displayed with no
>   error.

### Assumptions (added)

> - The shipped collection has at least 20 quotes (FR-001). The one-quote rule (FR-005) protects
>   against a future or test collection that is reduced to a single quote.

## Refinement 2 — Scope trimmed to the Week 2 assignment (2026-10-15)

The first draft added a favorites list view that the assignment does not ask for. It was
removed. Favoriting now means: mark or unmark the displayed quote, and have that state persist
across reloads.

- Removed the old **FR-008**: "Users MUST be able to view a list of all their favorited quotes
  and remove any quote from it."
- Removed User Story 3 scenario 4 (viewing the favorites list), the "No favorites yet"
  empty-list edge case, and the old **SC-005** (finding a quote in the favorites list in under
  15 seconds).
- Reworded User Story 3's description and Independent Test, the "Duplicate favoriting" edge
  case, and FR-009 so they no longer mention a list.
- Renumbered FR-005 to FR-009 and SC-004 to SC-005 to make room for the new FR-005 and SC-004.
