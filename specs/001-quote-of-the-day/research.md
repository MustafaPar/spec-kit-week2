# Research: Quote of the Day Page

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-10-15

User-fixed constraints: plain HTML/CSS/JavaScript, no backend, favorites stored in
`localStorage`. The decisions below fill in the rest of the Technical Context and satisfy the
constitution.

## R1. Module format and how the page is served

- **Decision**: Use native ES modules (`<script type="module">`) with no bundler. Serve the page
  over a local static HTTP server (`npm start`) instead of opening it with `file://`.
- **Rationale**: ES modules let the same source files load in the browser and import directly
  into Node tests, with no build step. That keeps the logic unit-testable (Constitution II, III)
  and the code simple (IV). Browsers block module scripts on `file://` origins, so a static
  server is needed.
- **Alternatives considered**:
  - Classic scripts with globals: work over `file://`, but Node tests cannot import them
    without hacks.
  - A bundler (Vite, esbuild): an extra build step and tooling for no runtime benefit.

## R2. Test runner and coverage

- **Decision**: Use Node's built-in test runner (`node --test`) with built-in coverage. Enforce
  thresholds with `--experimental-test-coverage --test-coverage-lines=80 --test-coverage-branches=80 --test-coverage-functions=80`.
  The `--experimental-test-coverage` flag is required: without it, Node ignores the threshold
  flags without any warning (verified on v24.14.1).
  The critical modules (quote picker, favorites store) are held to 100% branch coverage and
  checked in review from the coverage report.
- **Rationale**: Ships with Node 24 (verified: v24.14.1 is installed and supports the
  threshold flags), so no test-framework dependency is needed. Fast enough for the under-60-second
  unit suite target.
- **Alternatives considered**:
  - Jest: heavy, and needs a transform for ES modules.
  - Vitest: pulls in Vite.
  - Both add dependencies that Principle IV asks us to avoid.

## R3. DOM integration tests

- **Decision**: Add `jsdom` as a dev-only dependency. Integration tests build a DOM from the real
  `index.html` markup and drive the app's `init` function with injected storage and random
  sources.
- **Rationale**: Constitution III requires integration tests at module boundaries. The
  DOM-to-logic wiring is the main boundary in this app. jsdom runs inside `node --test`, so no
  real browser is needed.
- **Alternatives considered**:
  - Playwright or another real-browser tool: more realistic, but a large download and slow.
    The manual checks in quickstart.md cover real-browser behavior instead.
  - No DOM tests: would leave the button and toggle wiring untested, which violates
    Principle III.

## R4. Lint and format

- **Decision**: Use ESLint (flat config, `@eslint/js` recommended rules plus `complexity: ["error", 15]`,
  `max-depth: ["error", 3]` and `max-lines-per-function: ["error", 50]`) and Prettier. Both are dev-only. The `npm run check` script
  runs lint, a format check, and tests with coverage, and it is the merge gate.
- **Rationale**: Constitution I and the Quality Standards require a linter and formatter that
  block merges, plus complexity limits. ESLint can enforce the complexity limits directly.
- **Type checking**: Plain JavaScript has no native type checker, and the constitution requires
  type checking only "where the language supports it". Public functions carry JSDoc types
  (Principle V). Adding TypeScript `checkJs` would be a new tool the user did not ask for.
  Revisit only if type errors show up.

## R5. Random selection without repeats or retry loops (FR-002 to FR-005)

- **Decision**: `pickNextQuote(quotes, currentId, rng)`:
  - Exactly one quote: return it immediately.
  - Two or more quotes: draw a random index in `[0, n−1)` over the list with the current quote
    left out (skip past its index).
  - Always a single draw with no loop. `rng` is injected so tests are deterministic.
- **Rationale**: "Re-roll until different" has no termination guarantee and loops forever with
  one quote, which FR-005 forbids. The skip-index method is O(1), uniform over the other
  quotes, and never repeats the current quote when n ≥ 2.
- **Alternatives considered**:
  - Re-roll loop: rejected under FR-005.
  - Shuffle-bag (cycle through every quote before repeating): nicer variety, but more state
    than the spec requires (YAGNI).

## R6. Persisting favorites in localStorage (FR-008 to FR-010)

- **Decision**: Use the key `qotd.favorites.v1`. The value is a JSON array of quote ID strings.
- **Reading**: Any read error leads to an empty favorites set. Read errors include `localStorage`
  being unavailable or throwing (blocked storage, Safari private mode, sandboxed iframes),
  invalid JSON, and a value that is not an array. IDs not found in the current collection are
  dropped, and duplicates are removed.
- **Writing**: Writes go through `try/catch`. On failure the in-memory state is still updated
  for the session, and the store reports `saveFailed` so the UI can show a notice.
- **Rationale**:
  - The version suffix in the key allows a future format change without parsing old data
    (Principle IV).
  - Storing IDs rather than quote text keeps the data small and survives wording fixes to the
    text.
  - Dropping unknown IDs covers the "quote removed in a later version" edge case.
- **Alternatives considered**:
  - IndexedDB: asynchronous and heavier, with no need at this data size.
  - Cookies: sent to the server on every request and limited in size.
  - Storing full quote objects: duplicates data and can drift from the built-in collection.

## R7. Quote identity

- **Decision**: Each quote has a hand-written, stable, kebab-case `id`, for example
  `"jobs-stay-hungry"`. It is never derived from the quote's array position.
- **Rationale**: Saved favorites refer to IDs. Position-based IDs would silently point to a
  different quote if the list were reordered.

## R8. Accessibility and layout (FR-011, FR-012)

- **Decision**:
  - **Markup**: Semantic markup: a `<figure>` with `<blockquote>` and `<figcaption>`, and
    native `<button>` elements, which are keyboard-operable for free.
  - **Favorite control**: The toggle uses `aria-pressed` plus a label that changes between
    "Add to favorites" and "Remove from favorites".
  - **Announcements**: The quote region uses `aria-live="polite"` so new quotes are announced.
  - **Notices**: A `role="status"` element shows the storage notice.
  - **Layout**: Fluid CSS with `max-width` and `overflow-wrap: anywhere`, so it works from
    320px wide with no horizontal scroll.
- **Rationale**: Native elements meet the keyboard requirement without custom key handling.
  This is simpler and more robust.

## R9. Static server for local runs

- **Decision**: Add `http-server` as a dev dependency, used by `npm start`.
- **Rationale**: Needed by R1, and avoids writing and testing a custom server script.
- **Alternatives considered**:
  - `python -m http.server`: Python may not be installed.
  - A custom Node server script: more code to maintain and test.

## Dependency summary (Principle IV justification)

| Package | Scope | Purpose | Why not avoid it |
|---|---|---|---|
| `eslint`, `@eslint/js` | dev | Lint and complexity gate | Required by Constitution I and the Quality Standards |
| `prettier` | dev | Formatter gate | Required by Constitution I |
| `jsdom` | dev | DOM integration tests | Required by Constitution III. A real browser is far heavier |
| `http-server` | dev | Serve ES modules locally | `file://` blocks modules. Python is not guaranteed |

Runtime dependencies: **none**. All packages are widely used and actively maintained, and all
use the MIT license. `npm audit` runs as part of release checks.
