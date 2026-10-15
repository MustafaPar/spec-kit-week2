---

description: "Task list for the Quote of the Day Page"
---

# Tasks: Quote of the Day Page

**Input**: Design documents from `/specs/001-quote-of-the-day/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ (ui.md, modules.md, storage.md), quickstart.md

**Tests**: REQUIRED. The project constitution (Principle II, Test-First, NON-NEGOTIABLE)
overrides the template's "optional" default. In each story, the test tasks come first and MUST
be run and seen to FAIL before the implementation tasks start (Red → Green → Refactor).

**Organization**: Tasks are grouped by user story so each story can be implemented and tested
on its own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Every task names the exact file path(s) it touches

## Path Conventions

A single static project at the repository root, with no backend (plan.md → Project Structure).
Source files are in `src/`, tests in `tests/unit/` and `tests/integration/`, and `index.html`
and `styles.css` are at the root.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Tooling and project configuration (research R2, R4, R9)

- [X] T001 Create `package.json` at the repository root with:
  - `"name": "quote-of-the-day"`, `"private": true`, `"type": "module"`, and
    `"engines": { "node": ">=22.8" }`.
  - Scripts:
    - `"start": "http-server . -c-1"`
    - `"lint": "eslint ."`
    - `"format": "prettier --write ."`
    - `"format:check": "prettier --check ."`
    - `"test": "node --test \"tests/**/*.test.js\""`
    - `"test:coverage": "node --test --experimental-test-coverage --test-coverage-lines=80 --test-coverage-branches=80 --test-coverage-functions=80 \"tests/**/*.test.js\""`
    - `"check": "npm run lint && npm run format:check && npm run test:coverage"`

  The `--experimental-test-coverage` flag is mandatory, because without it Node ignores the
  thresholds (research R2).
- [X] T002 Install the dev-only dependencies with
  `npm install --save-dev eslint @eslint/js prettier jsdom http-server`. This updates
  `package.json` and creates `package-lock.json`. Add NO runtime `dependencies` (plan →
  Primary Dependencies).
- [X] T003 [P] Create `eslint.config.js` (flat config):
  - Base: `@eslint/js` `configs.recommended`.
  - Rules: `complexity: ["error", 15]`, `max-depth: ["error", 3]`,
    `max-lines-per-function: ["error", 50]`.
  - Ignores: `node_modules/`, `coverage/`, `specs/`, `.specify/`, `.claude/`.
  - `src/**/*.js`: `sourceType: "module"`, with globals `window`, `document`, `localStorage`
    and `performance` declared as `"readonly"`.
  - `tests/**/*.js` and `eslint.config.js`: `sourceType: "module"`, with globals `console`,
    `performance` and `URL` declared as `"readonly"`.
  - Declare the globals inline; do not add the `globals` package.
- [X] T004 [P] Create `.prettierrc.json` (`{ "printWidth": 100 }`) and `.prettierignore`
  listing `node_modules/`, `coverage/`, `package-lock.json`, `specs/`, `.specify/` and
  `.claude/`, so `prettier --check .` only checks project code.

**Checkpoint**: `npm run lint` and `npm run format:check` run without configuration errors. With
no tests yet, `npm test` may report 0 tests.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The quote collection, page markup and test helpers that every story depends on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 [P] Write failing unit tests in `tests/unit/quotes.test.js` for the `QUOTES`
  collection from `src/quotes.js`, asserting the data-model.md rules verbatim:
  - `QUOTES.length >= 20` (FR-001).
  - Every `id` is "Required. Kebab-case (`^[a-z0-9]+(-[a-z0-9]+)*$`), unique in the collection".
  - Every `text` is "Required. Non-empty after trimming".
  - `author` is a string or `null` or absent.
  - The array is frozen (`Object.isFrozen(QUOTES)`).
- [X] T006 Create `src/quotes.js` exporting `QUOTES`. Add the JSDoc typedef
  `/** @typedef {{ id: string, text: string, author?: string | null }} Quote */` (as in
  contracts/modules.md), and make the export a frozen array (`Object.freeze`) of 20–30 real,
  correctly attributed public quotes.
  - Each `id` is hand-written and stable, e.g. `"jobs-stay-hungry"`. NEVER derive it from the
    array index (research R7).
  - Include at least one quote with `author: null`, so "Unknown" is exercised.
  - Make T005 pass.
- [X] T007 [P] Create `index.html` (repository root) with the exact elements from
  contracts/ui.md, in this DOM order:
  - `<main>` containing `<figure id="quote" aria-live="polite">`, which holds
    `<blockquote id="quote-text"></blockquote>` and `<figcaption id="quote-author"></figcaption>`.
  - `<button type="button" id="new-quote">New quote</button>`.
  - `<button type="button" id="favorite-toggle" aria-pressed="false" aria-label="Add to favorites">`
    with a visible ☆/★ glyph.
  - `<p id="storage-notice" role="status" hidden></p>`.

  The `<head>` has `<meta charset="utf-8">`, a viewport meta tag, `<title>Quote of the Day</title>`
  and `<link rel="stylesheet" href="styles.css">`. Before `</body>`, add
  `<script type="module" src="src/main.js"></script>`.
- [X] T008 [P] Create the test helpers in `tests/helpers/fakes.js`:
  - `createMemoryStorage(initial = {})`: an object with `getItem` and `setItem` that returns
    `null` for missing keys and exposes `.data` for assertions.
  - `createThrowingStorage({ onGet = false, onSet = true })`: methods throw
    `new DOMException("blocked", "SecurityError")`.
  - `sequenceRng(...values)`: returns the values in order, then repeats the last one, and
    counts calls in `.calls`.
  - `seededRng(seed)`: a deterministic PRNG returning numbers in [0, 1), e.g. mulberry32.
  - `makeQuotes(n)`: returns `n` quotes with ids `q1..qn` and authors `A1..An`.

  Add JSDoc to each export.
- [X] T009 Create `tests/helpers/dom.js` exporting
  `async function loadPage({ quotes, storage = createMemoryStorage(), rng = Math.random })`.
  It:
  1. Reads `index.html` from the repo root with `node:fs/promises` and
     `new URL("../../index.html", import.meta.url)`.
  2. Builds a `JSDOM` from that markup.
  3. Imports `init` from `src/app.js` and calls
     `init({ document: dom.window.document, quotes, storage, rng })`.
  4. Returns `{ dom, document, storage, el: id => document.getElementById(id) }`.

  It depends on T007 and T008. It is expected to fail until `src/app.js` exists (US1).

**Checkpoint**: `npm test` shows `quotes.test.js` passing. The test helpers exist.

---

## Phase 3: User Story 1 - See a random quote (Priority: P1) 🎯 MVP

**Goal**: Opening the page shows exactly one random quote with its author, or "Unknown"
(FR-002, US1 scenarios 1–3), in a layout that works from 320px wide (FR-012).

**Independent Test**:
- Run `npm test`: the US1 unit and integration tests pass.
- Run `npm start` and reload 5 times: one quote with its author each time, varying across
  loads (quickstart scenarios 1 and 8).

### Tests for User Story 1 (write first, confirm they FAIL) ⚠️

- [X] T010 [P] [US1] Write failing unit tests in `tests/unit/quote-picker.test.js`
  (`describe("pickRandomQuote")` and `describe("displayAuthor")`), using `makeQuotes` and
  `sequenceRng`:
  - `pickRandomQuote(quotes, () => 0)` returns `quotes[0]`.
  - `() => 0.999999` returns the last quote.
  - `() => 0.5` with 4 quotes returns `quotes[2]`.
  - The rng is called exactly once.
  - An empty array throws `RangeError`.
  - `displayAuthor` returns the author for `"Maya Angelou"`, and returns `"Unknown"` for `null`,
    `undefined`/absent, `""` and `"   "`.
- [X] T011 [P] [US1] Write failing integration tests in `tests/integration/app.test.js`
  (`describe("US1: initial quote")`), using `loadPage` from `tests/helpers/dom.js`:
  - With `makeQuotes(3)` and `sequenceRng(0.5)`, `#quote-text` shows `quotes[1].text` and
    `#quote-author` shows `— A2`.
  - Exactly one `blockquote` is in the document.
  - A quote with `author: null` renders `— Unknown`.
  - With the real `QUOTES` imported from `src/quotes.js`, the rendered text is one of the
    collection's texts.

### Implementation for User Story 1

- [X] T012 [US1] Create `src/quote-picker.js` exporting `pickRandomQuote(quotes, rng = Math.random)`
  and `displayAuthor(quote)`, with the exact JSDoc from contracts/modules.md.
  - `pickRandomQuote`: a single draw `quotes[Math.floor(rng() * quotes.length)]`. Throw
    `new RangeError("quotes must not be empty")` when `quotes.length === 0`.
  - `displayAuthor`: returns `quote.author.trim()` if it is a non-blank string, otherwise
    `"Unknown"`.
  - Make T010 pass.
- [X] T013 [US1] Create `src/app.js` exporting `init({ document, quotes, storage, rng = Math.random })`,
  with JSDoc as in contracts/modules.md.
  - Look up the elements by the ids in contracts/ui.md.
  - Keep `currentQuote` in a closure.
  - Add a `render(quote)` helper that sets `#quote-text` `textContent` to `quote.text` and
    `#quote-author` `textContent` to `` `— ${displayAuthor(quote)}` ``. Use `textContent`,
    never `innerHTML`.
  - On init, call `render(pickRandomQuote(quotes, rng))`.
  - Accept but do not yet use `storage`.
  - Keep each function ≤ 50 lines.
  - Make T011 pass.
- [X] T014 [P] [US1] Create `src/main.js`, the browser entry point with no logic of its own
  (contracts/modules.md).
  - `function getStorage()` returns `window.localStorage` inside `try`, and `null` in `catch`,
    because reading `localStorage` itself can throw.
  - Then call `init({ document, quotes: QUOTES, storage: getStorage() })`.
- [X] T015 [P] [US1] Create `styles.css`:
  - Use a CSS custom-property color palette with a `prefers-color-scheme: dark` variant.
  - Center the quote card with `max-width: 40rem`, `margin-inline: auto` and
    `padding-inline: 1rem`.
  - The blockquote uses `overflow-wrap: anywhere` and a readable `font-size: clamp(1.25rem, 4vw, 1.75rem)`.
  - Buttons have a minimum 44×44px hit area and a visible `:focus-visible` outline.
  - Add `[aria-pressed="true"]` styling for the favorite toggle and a `[hidden]` rule for the
    notice.
  - Add no fixed widths, so there is no horizontal scroll at 320px (FR-012).

**Checkpoint**: The US1 tests pass. `npm start` shows a random quote on each load. This is the
MVP.

---

## Phase 4: User Story 2 - Get a new quote on demand (Priority: P2)

**Goal**: The "New quote" button shows a different random quote when the collection has two or
more quotes (FR-003, FR-004). With exactly one quote it immediately re-shows that quote, with no
loop, freeze, disabled button or error (FR-005, SC-004).

**Independent Test**:
- Run `npm test`: the US2 tests pass, including the one-quote ×100 test.
- Manually press New quote 20 times: the quote changes on every press (quickstart scenarios
  2 and 3).

### Tests for User Story 2 (write first, confirm they FAIL) ⚠️

- [X] T016 [P] [US2] Add failing unit tests to `tests/unit/quote-picker.test.js`
  (`describe("pickNextQuote")`):
  - **No repeat**: with `makeQuotes(5)` and `currentId = "q3"`, for each rng value in
    `[0, 0.2, 0.4, 0.6, 0.8, 0.999999]` the result `id !== "q3"`, and all 4 other quotes are
    reachable.
  - **Single draw**: the rng is called exactly once per call (proves there is no retry loop,
    research R5).
  - **One quote**: with `makeQuotes(1)`, it returns `quotes[0]` for rng values 0, 0.5 and
    0.999999 and for `currentId` `"q1"`, `null` and `"missing"` (FR-005).
  - **Unknown current**: an unknown `currentId` behaves like `pickRandomQuote`.
  - **Empty**: an empty array throws `RangeError`.
  - **SC-003**: using the real `QUOTES` and `seededRng(42)`, run 100 chained calls. No two
    consecutive ids are equal, and the set of seen ids has `size >= Math.ceil(QUOTES.length / 2)`.
- [X] T017 [US2] Add failing integration tests to `tests/integration/app.test.js`
  (`describe("US2: New quote")`). It is not [P], because it shares the file with T011.
  - With `makeQuotes(3)`, clicking `#new-quote` (`el("new-quote").click()`) changes
    `#quote-text`, and 20 successive clicks never show the same text twice in a row.
  - `#new-quote` is a `<button>` with `type="button"`, so native keyboard activation applies
    (FR-011).
  - **One quote** (FR-005, SC-004): with `makeQuotes(1)`, 100 clicks each finish in under
    500 ms (measured with `performance.now()`). The text stays `q1`'s text, `#new-quote` is
    never `disabled`, and no exception is thrown.

### Implementation for User Story 2

- [X] T018 [US2] Add `pickNextQuote(quotes, currentId, rng = Math.random)` to
  `src/quote-picker.js`, with the exact JSDoc from contracts/modules.md. Algorithm (research
  R5):
  1. Throw `RangeError` if the list is empty.
  2. If `quotes.length === 1`, return `quotes[0]`.
  3. Find `currentIndex` with `findIndex` on `id`. If it is `-1`, return
     `pickRandomQuote(quotes, rng)`.
  4. Otherwise set `i = Math.floor(rng() * (quotes.length - 1))`, then
     `if (i >= currentIndex) i += 1`, and return `quotes[i]`.

  NO loop. Make T016 pass.
- [X] T019 [US2] Wire `#new-quote` in `src/app.js`: add a `click` listener that calls
  `render(pickNextQuote(quotes, currentQuote.id, rng))` and updates `currentQuote`. Never set
  `disabled`. Make T017 pass.

**Checkpoint**: US1 and US2 tests all pass. New quote works with both the full collection and a
one-quote collection.

---

## Phase 5: User Story 3 - Favorite quotes and keep them across reloads (Priority: P3)

**Goal**: The visitor can favorite and unfavorite the displayed quote (FR-006, FR-007).
Favorites persist in `localStorage["qotd.favorites.v1"]` across reloads (FR-008), with no
duplicates (FR-009). Blocked or failing storage never breaks the page and shows a notice
(FR-010).

**Independent Test**:
- Run `npm test`: the US3 tests pass.
- Manually favorite a quote, reload, bring it up again, and confirm it is still favorited.
  Unfavorite it, reload, and confirm it is gone (quickstart scenarios 4–7).

### Tests for User Story 3 (write first, confirm they FAIL) ⚠️

- [X] T020 [P] [US3] Write failing unit tests in `tests/unit/favorites-store.test.js` for
  `createFavoritesStore({ storage, validIds })` and `STORAGE_KEY` from
  `src/favorites-store.js`, following data-model.md "Validation on load" and
  contracts/storage.md.
  - **Key**: `STORAGE_KEY === "qotd.favorites.v1"`.
  - **Load**:
    - Key missing: empty, and `saveFailed()` is false.
    - `'["q1","q2"]'`: `has("q1")` is true.
    - `'not json'`: empty, and `saveFailed()` is **false**.
    - `'{"a":1}'` (not an array): empty, and `saveFailed()` is false.
    - `'["q1",5,null,"zzz","q1"]'` with `validIds = {q1,q2}`: only `q1` is kept.
      "Entries that are not strings, or not known IDs, are dropped" and "Duplicates are
      collapsed".
    - `storage: null`: empty, and `saveFailed()` is true.
    - `getItem` throws: empty, `saveFailed()` is true, and nothing is thrown to the caller.
  - **Toggle**:
    - `toggle("q1")` returns `true`, `has("q1")` is true, and the stored value is exactly
      `'["q1"]'`.
    - Toggling again returns `false` and the stored value is `'[]'`.
    - Toggling twice in the same direction never stores a duplicate (FR-009).
  - **Failed write**: when `setItem` throws, `toggle` still updates memory and returns the new
    state, and `saveFailed()` becomes true.
- [X] T021 [US3] Add failing integration tests to `tests/integration/app.test.js`
  (`describe("US3: favorites")`). It is not [P], because it shares the file with T011 and T017.
  - **Toggle**: clicking `#favorite-toggle` sets `aria-pressed="true"` and
    `aria-label="Remove from favorites"`. Clicking again sets `"false"` and
    `"Add to favorites"` (FR-007, FR-011).
  - **Reload**: call `loadPage` again with the **same** `createMemoryStorage` instance and
    `sequenceRng` choosing the same quote. That quote shows `aria-pressed="true"` (FR-008,
    SC-005).
  - **Reappearing quote**: a favorited quote that comes back through `#new-quote` shows the
    favorited state (US3 scenario 4).
  - **Notice**:
    - `#storage-notice` is `hidden` with working storage.
    - It is visible on load with `storage: null`.
    - It becomes visible after a toggle when `setItem` throws, while quotes and New quote keep
      working (FR-010).
    - It stays hidden when the stored value is `'not json'`.
  - **One quote**: with `makeQuotes(1)`, favoriting and then clicking New quote keeps
    `aria-pressed="true"`.

### Implementation for User Story 3

- [X] T022 [US3] Create `src/favorites-store.js` exporting
  `STORAGE_KEY = "qotd.favorites.v1"` and `createFavoritesStore({ storage, validIds })`
  (contracts/modules.md), with JSDoc.
  - **Load**: wrap `getItem` and `JSON.parse` in `try/catch`. `JSON.parse` failing, or the
    value not being an array, means empty, NOT a failure. Only `storage === null` or
    `getItem` throwing sets the failure flag. Build a `Set` keeping only string entries found
    in `validIds`.
  - **`toggle(id)`**: add or delete in memory, then `setItem(STORAGE_KEY, JSON.stringify([...set]))`
    in `try/catch`. On a throw, set the failure flag. Return the new state.
  - **`has(id)`** and **`saveFailed()`**: simple accessors.

  Make T020 pass, with 100% branch coverage of this file.
- [X] T023 [US3] Wire favorites in `src/app.js`:
  - Create the store with `createFavoritesStore({ storage, validIds: new Set(quotes.map(q => q.id)) })`.
  - Add `renderFavorite()`, which sets `#favorite-toggle` `aria-pressed` to
    `String(store.has(currentQuote.id))`, sets `aria-label` to "Remove from favorites" or
    "Add to favorites", and swaps the ★/☆ glyph. Call it from `render`.
  - Add a `click` listener on `#favorite-toggle` that calls `store.toggle(currentQuote.id)`
    and then `renderFavorite()` and `renderNotice()`.
  - Add `renderNotice()`, which sets `#storage-notice` `hidden = !store.saveFailed()` and
    its `textContent` to "Favorites can't be saved in this browser. They will last until
    you close the page." Call it on init.

  Make T021 pass.

**Checkpoint**: All three stories pass their tests. Favorites survive reloads in a real browser.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Constitution quality gates and end-to-end validation

- [X] T024 Run `npm run format` and then `npm run check`, and fix every lint error, format
  difference and failing test in `src/`, `tests/`, `index.html`, `styles.css` and
  `eslint.config.js`. Suppress a warning only with an inline justification (Constitution I).
- [X] T025 Check the per-file coverage report from `npm run test:coverage`.
  - `src/quote-picker.js` and `src/favorites-store.js` MUST show 100% branch coverage
    (plan → Constitution Check III).
  - All files must be ≥ 80% for lines, branches and functions.
  - Add missing cases to `tests/unit/quote-picker.test.js` or
    `tests/unit/favorites-store.test.js` if needed.
- [X] T026 [P] Check that every exported function in `src/quotes.js`, `src/quote-picker.js`,
  `src/favorites-store.js` and `src/app.js` has JSDoc for its purpose, parameters, return
  value and errors, matching contracts/modules.md (Constitution V). Also check there is no dead
  code, commented-out code or unused import.
- [X] T027 [P] Run `npm audit` at the repository root and resolve any high or critical findings
  in the dev dependencies (`package.json`, `package-lock.json`) (Quality Standards: security).
- [X] T028 Run `npm start` and carry out quickstart.md manual scenarios 1–8 and the one-quote
  check (temporarily reduce `src/quotes.js` to one entry, then revert). Record any failure as
  a new task before closing the feature.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies, so it can start immediately. T002 needs T001. T003 and
  T004 can run in parallel after T002.
- **Foundational (Phase 2)**: Depends on Setup and BLOCKS all user stories. T006 needs T005
  (test first). T009 needs T007 and T008.
- **US1 (Phase 3)**: Depends on Foundational.
- **US2 (Phase 4)**: Depends on US1, because it extends `src/quote-picker.js`, `src/app.js` and
  `tests/integration/app.test.js`, which US1 creates.
- **US3 (Phase 5)**: Depends on US1, because it extends `src/app.js` and
  `tests/integration/app.test.js`. It does not need US2's code. If US2 is not done,
  T021's "reappearing quote" and one-quote cases must wait for T019.
- **Polish (Phase 6)**: Depends on all three stories.

### User Story Dependencies

- **US1 (P1)**: Only needs Foundational. It is the MVP.
- **US2 (P2)**: Builds on US1's `render` and `currentQuote`, and can be tested on its own
  through its own tests.
- **US3 (P3)**: Builds on US1's `render`. `src/favorites-store.js` and its unit tests (T020,
  T022) have no dependency on US1 or US2 and can be built at any time after Setup.

### Within Each User Story

- Test tasks MUST be written and seen to FAIL before the implementation tasks (Constitution II).
- Pure modules (`quote-picker`, `favorites-store`) come before the DOM wiring in `app.js`.
- Finish a story and pass its checkpoint before starting the next priority.

### Parallel Opportunities

- Setup: T003 ∥ T004.
- Foundational: T005 ∥ T007 ∥ T008.
- US1: T010 ∥ T011 (tests). Then T014 ∥ T015 once T012 and T013 are done.
- US2: T016 can be written alongside T017, because they are different files.
- US3: T020 can start as early as after Phase 1, alongside any US1 or US2 work.
- Polish: T026 ∥ T027.
- Tasks that touch `src/app.js` or `tests/integration/app.test.js` (T011, T013, T017, T019,
  T021, T023) MUST run one after another.

---

## Parallel Example: User Story 1

```text
# Write both US1 test files together (they must fail):
Task: "T010 Write failing unit tests for pickRandomQuote/displayAuthor in tests/unit/quote-picker.test.js"
Task: "T011 Write failing integration tests for initial render in tests/integration/app.test.js"

# After T012 and T013 are green, finish the page shell together:
Task: "T014 Create browser entry src/main.js"
Task: "T015 Create responsive styles.css"
```

## Parallel Example: User Story 3

```text
# The store is independent of the DOM, so its tests and code can be built early:
Task: "T020 Write failing unit tests in tests/unit/favorites-store.test.js"
# ...then, once US1's app.js exists:
Task: "T021 Add failing US3 integration tests to tests/integration/app.test.js"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (Setup) and Phase 2 (Foundational).
2. Complete Phase 3 (US1), writing the tests first.
3. **STOP and VALIDATE**: `npm test` passes, and `npm start` shows a random quote on each load.

### Incremental Delivery

1. Setup and Foundational give a working foundation.
2. Add US1, then test it: the MVP.
3. Add US2, then test it, including the one-quote ×100 check.
4. Add US3, then test it, including the reload and blocked-storage checks.
5. Polish: run `npm run check` until it is green, verify coverage, run the audit and the
   quickstart scenarios.

---

## Notes

- [P] tasks touch different files and have no dependencies on incomplete tasks.
- The [Story] label maps each task to a spec user story for traceability.
- Verify each test fails before implementing it, and keep `npm test` green after each task.
- `tests/helpers/` is test support code that plan.md's tree does not list. It holds shared fakes
  so the unit and integration tests stay deterministic (Constitution II).
- The workspace is not a git repository. When it becomes one, commit after each task or
  logical group using Conventional Commits (Constitution V).
