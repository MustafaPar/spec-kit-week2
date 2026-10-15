# Feature Specification: Quote of the Day Page

**Feature Branch**: `001-quote-of-the-day`

**Created**: 2026-10-15

**Status**: Draft

**Input**: User description: "A quote-of-the-day page: one random quote from a built-in list, a "New quote" button, and favoriting that persists across reloads."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See a random quote (Priority: P1)

A visitor opens the page and immediately sees one quote, with its author, chosen at random
from the built-in collection.

**Why this priority**: Showing a quote is the core value of the page; without it nothing else
matters. On its own it is a usable MVP.

**Independent Test**: Open the page several times and confirm that each time exactly one quote
with its author is shown, and that the quote shown varies across visits.

**Acceptance Scenarios**:

1. **Given** the page is not open, **When** the visitor opens it, **Then** exactly one quote and
   its author are displayed.
2. **Given** the built-in collection has more than one quote, **When** the visitor opens the
   page repeatedly, **Then** different quotes appear across visits (selection is random, not
   always the same quote).
3. **Given** a quote has no known author, **When** it is displayed, **Then** the author is shown
   as "Unknown".

---

### User Story 2 - Get a new quote on demand (Priority: P2)

While on the page, the visitor presses a "New quote" button to replace the current quote with
another random one.

**Why this priority**: Lets the visitor keep exploring without reloading; it is the main
interaction on the page but depends on Story 1 existing.

**Independent Test**: With a collection of two or more quotes, press "New quote" repeatedly and
confirm a different quote replaces the current one each time. With a collection of exactly one
quote, press "New quote" repeatedly and confirm the page stays responsive and keeps showing
that quote.

**Acceptance Scenarios**:

1. **Given** the collection has two or more quotes and a quote is displayed, **When** the
   visitor presses "New quote", **Then** a different quote from the collection replaces it.
2. **Given** the collection has two or more quotes, **When** the visitor presses "New quote"
   many times in a row, **Then** the same quote is never shown twice consecutively.
3. **Given** the collection contains exactly one quote, **When** the visitor presses
   "New quote" (once or many times), **Then** the same quote remains displayed, the page stays
   responsive, the button stays enabled, and no error is shown.
4. **Given** the visitor uses only a keyboard, **When** they move focus to "New quote" and
   activate it, **Then** a quote is displayed per scenarios 1–3.

---

### User Story 3 - Favorite quotes and keep them across reloads (Priority: P3)

The visitor marks quotes they like as favorites. Favorites are remembered when the page is
reloaded or reopened later on the same device and browser.

**Why this priority**: Adds personal value and return visits, but the page is useful without it.

**Independent Test**: Favorite a quote, reload the page, bring that quote up again, and confirm
it is still shown as a favorite; unfavorite it, reload, and confirm it is no longer a favorite.

**Acceptance Scenarios**:

1. **Given** a quote is displayed and not favorited, **When** the visitor activates the
   favorite control, **Then** the quote is marked as a favorite and the control visibly shows
   the favorited state.
2. **Given** a quote is favorited, **When** the visitor activates the favorite control again,
   **Then** it is removed from favorites and the control shows the unfavorited state.
3. **Given** the visitor has favorited quotes, **When** they reload or close and reopen the
   page, **Then** the same quotes are still favorites.
4. **Given** a favorited quote comes up again (on load or via "New quote"), **When** it is
   displayed, **Then** it is shown in the favorited state.

---

### Edge Cases

- **Collection with exactly one quote**: Pressing "New quote" re-displays that same quote. The
  "no consecutive repeat" rule does not apply, because no other quote exists. The press MUST
  finish immediately: the page MUST NOT freeze, loop endlessly searching for a different
  quote, disable the button, or show an error. The favorite state of the quote is unchanged.
- **Duplicate favoriting**: Favoriting an already-favorited quote never stores it twice;
  unfavoriting it once removes it.
- **Saved favorites unavailable** (storage blocked, cleared, or unreadable/corrupted): The page
  still loads and shows a quote; favorites start empty and the visitor is informed that
  favorites cannot be saved, if saving is blocked.
- **Quote removed from built-in list in a later version**: A saved favorite that no longer
  matches any quote in the collection is silently dropped rather than causing an error.
- **Long quotes**: Very long quote text remains fully readable without overflowing the page on
  small (phone-width) screens.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST include a built-in collection of at least 20 quotes, each with
  quote text and an author (or "Unknown").
- **FR-002**: The system MUST display exactly one quote, chosen at random from the collection,
  each time the page is opened.
- **FR-003**: The system MUST provide a "New quote" control that, when the collection contains
  two or more quotes, replaces the displayed quote with a randomly chosen different quote.
- **FR-004**: The system MUST NOT show the same quote twice in a row when the collection
  contains more than one quote.
- **FR-005**: When the collection contains exactly one quote, the "New quote" control MUST
  remain enabled and functional: each press MUST complete immediately and re-display that same
  quote, without an endless retry loop, freeze, or error. Showing the same quote again is
  allowed only in this case.
- **FR-006**: Users MUST be able to mark the displayed quote as a favorite and unmark it.
- **FR-007**: The system MUST visibly indicate whether the displayed quote is a favorite.
- **FR-008**: The system MUST remember favorites across page reloads and browser restarts on
  the same device and browser, without requiring an account or sign-in.
- **FR-009**: The system MUST store each favorited quote at most once.
- **FR-010**: If saved favorites cannot be read or written, the system MUST still display
  quotes and the "New quote" control MUST still work.
- **FR-011**: All controls MUST be operable by keyboard and have accessible labels that
  describe their action and state, such as "Add to favorites" and "Remove from favorites".
- **FR-012**: The page MUST be usable on screens from phone width (≈320px) to desktop
  without horizontal scrolling.

### Key Entities

- **Quote**: A single entry in the built-in collection. Attributes: a stable identifier, the
  quote text, and the author name (or "Unknown").
- **Favorites**: The visitor's set of favorited quotes, referenced by quote identifier,
  stored on the visitor's device and preserved across visits.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A quote is visible within 1 second of opening the page on a typical connection.
- **SC-002**: After pressing "New quote", the new quote appears within 0.5 seconds.
- **SC-003**: With the full built-in collection, in 100 consecutive "New quote" presses the
  same quote never appears twice in a row, and at least half of the collection is shown at
  least once.
- **SC-004**: With a one-quote collection, 100 consecutive "New quote" presses each complete
  within 0.5 seconds, the page stays responsive, and the same quote stays displayed with no
  error.
- **SC-005**: 100% of favorites made before a reload are still present after the reload.
- **SC-006**: Every interactive control can be reached and activated using only the keyboard.

## Assumptions

- "Random" means a new random pick on every page load and every "New quote" press; the quote
  is not fixed for a calendar day despite the "quote of the day" name.
- The page is for a single anonymous visitor; there are no accounts, and favorites are not
  synced between devices or browsers.
- Favorites persist indefinitely until the visitor removes them or clears their browser data.
- The quote collection is fixed and shipped with the page; adding, editing, or importing
  quotes by visitors is out of scope.
- The shipped collection has at least 20 quotes (FR-001). The one-quote rule (FR-005) protects
  against a future or test collection that is reduced to a single quote.
- A separate favorites list or page, sharing quotes, social features, and quote
  categories/search are out of scope for this version.
- The page works without any network service once loaded; no external quote source is used.
- Per the project constitution, all behavior above will be covered by automated tests written
  before implementation.
