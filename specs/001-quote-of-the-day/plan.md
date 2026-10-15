# Implementation Plan: Quote of the Day Page

**Branch**: `001-quote-of-the-day` | **Date**: 2026-10-15 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-quote-of-the-day/spec.md`

## Summary

A single static page that shows one random quote from a built-in collection, has a "New quote"
button, and lets the visitor favorite the displayed quote. Favorites persist across reloads.

**Approach** (user-fixed constraints: plain HTML/CSS/JavaScript, no backend, `localStorage`):
- **Pure logic modules**: quote picking and the favorites store, written as ES modules with
  injected randomness and storage, so they are fully unit-testable in Node.
- **Thin DOM layer**: an `init` function that wires the logic to the page. It is integration
  tested with jsdom.
- **One-quote case**: the picker uses a single-draw "skip the current index" method, so
  "New quote" can never loop. With one quote it simply re-shows that quote (FR-005).
- **Storage failures**: every `localStorage` access is guarded.
  - If storage is blocked or throws, favorites become session-only and a notice is shown
    (FR-010).
  - If the saved value is corrupted, it is ignored and favorites start empty. No notice is
    needed, because saving still works.

## Technical Context

**Language/Version**: HTML5, CSS3, JavaScript (ES2022, native ES modules); Node.js ≥ 22.8 for
tooling and tests (developed on v24.14.1)

**Primary Dependencies**: None at runtime. Dev-only: `eslint` + `@eslint/js`, `prettier`, `jsdom`,
`http-server` (justified in [research.md](./research.md#dependency-summary-principle-iv-justification))

**Storage**: Browser `localStorage`, key `qotd.favorites.v1`, holding a JSON array of quote IDs
([contracts/storage.md](./contracts/storage.md))

**Testing**: `node --test` (built-in runner).
- Coverage: run with `--experimental-test-coverage --test-coverage-lines=80 --test-coverage-branches=80 --test-coverage-functions=80`.
  Without `--experimental-test-coverage`, Node silently ignores the threshold flags (checked on
  v24.14.1).
- Unit tests run in plain Node. DOM integration tests use jsdom.

**Target Platform**: Current evergreen desktop and mobile browsers (Chrome, Edge, Firefox,
Safari), served over HTTP from any static host

**Project Type**: Static single-page web app (frontend only, no backend)

**Performance Goals**: Quote visible ≤ 1 s after load (SC-001). "New quote" responds ≤ 0.5 s
(SC-002), which is effectively instant because selection is O(1).

**Constraints**:
- Works offline once loaded, with no network calls.
- No horizontal scroll at 320px width or wider.
- Keyboard-operable.
- Must not loop or freeze with a 1-quote collection.
- Must not crash when storage is unavailable.

**Scale/Scope**: 1 page, about 20–30 built-in quotes, 5 small source modules, a single
anonymous visitor per browser

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Checked against Constitution v1.0.0.

| Principle / Rule | How this plan complies | Status |
|---|---|---|
| I. Code Quality | ESLint (recommended rules, `complexity` ≤ 15, `max-depth` 3, `max-lines-per-function` 50) and Prettier gate merges through `npm run check`. Each module has one job: data, picking, storage, DOM wiring, entry point. Storage errors are caught and surfaced in a notice, never swallowed silently. | ✅ |
| II. Test-First | Picker, store and app logic are designed for dependency injection (`rng`, `storage`, `document`), so failing tests can be written before code. tasks.md MUST put each test task before the implementation it verifies, even though the tasks template marks tests "OPTIONAL" (constitution overrides). Tests are deterministic through the seeded or fake `rng`, with no timers or network. | ✅ |
| III. Layered Coverage | Unit tests cover `quote-picker`, `favorites-store` and `quotes` validation. Integration tests cover `app.init` against the real `index.html` in jsdom. The contracts in [contracts/](./contracts/) are what the tests target. Coverage is ≥ 80% overall, enforced by the runner. `favorites-store.js` (data integrity) and `quote-picker.js` (the no-loop guarantee) MUST reach 100% branch coverage, checked against the per-file coverage report in review. | ✅ |
| IV. Simplicity | No framework, bundler or backend. No runtime dependencies. 5 dev-only packages (4 tools: ESLint, Prettier, jsdom, http-server), each justified in research.md. The shuffle-bag and favorites-list ideas were rejected as YAGNI. | ✅ |
| V. Documentation | JSDoc on every exported function ([contracts/modules.md](./contracts/modules.md)). The stored format is versioned through the key name. Decisions are recorded in research.md. | ✅ |
| Quality Standards: static analysis | Lint and format run in `npm run check`. Type checking: not native to plain JS, so JSDoc types are used instead (research R4). | ✅ |
| Quality Standards: CI / security | `npm run check` is the gate, and `npm audit` runs before release. Note: the workspace is not a git repository and has no CI yet, so the gate is run locally until CI exists. | ⚠ Advisory (not a violation) |
| Quality Standards: unit suite < 60 s | A small pure-function suite in the built-in runner is expected to finish in a few seconds. | ✅ |

**Gate result (pre-research)**: PASS, with no violations. **Gate result (post-design)**: PASS.
The Phase 1 artifacts added no new modules, layers or dependencies beyond the ones listed above.

## Project Structure

### Documentation (this feature)

```text
specs/001-quote-of-the-day/
├── spec.md              # Feature specification
├── refinements.md       # Before/after log of spec refinements (for writeup.md)
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   ├── ui.md            #   DOM ids, roles, labels, behaviors
│   ├── modules.md       #   Exported JS function signatures
│   └── storage.md       #   localStorage key and value format
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
index.html               # Page markup (element ids per contracts/ui.md)
styles.css               # Responsive layout, focus styles
src/
├── quotes.js            # Built-in QUOTES collection (≥ 20, stable ids)
├── quote-picker.js      # pickRandomQuote, pickNextQuote, displayAuthor (pure)
├── favorites-store.js   # createFavoritesStore over injected Storage
├── app.js               # init({ document, quotes, storage, rng }) — DOM wiring
└── main.js              # Browser entry: safe localStorage lookup → init(...)

tests/
├── unit/
│   ├── quotes.test.js           # collection rules (≥ 20, unique kebab ids, non-empty text)
│   ├── quote-picker.test.js     # randomness via fake rng, no-repeat, SC-003 (100 picks: no repeat, ≥ half seen), 1-quote case, empty → RangeError
│   └── favorites-store.test.js  # toggle, persistence, corrupt/missing/blocked storage, unknown ids
└── integration/
    └── app.test.js              # jsdom + real index.html: load, New quote, toggle, simulated reload (re-init on same storage), notice, 1-quote ×100

package.json             # "type": "module"; scripts: start, lint, format, format:check, test, test:coverage, check
eslint.config.js
.prettierrc.json
```

**Structure Decision**: A single static project at the repository root. There is no backend, so
the frontend/backend split does not apply. Logic lives in `src/` as framework-free ES modules
that both the browser and Node tests import directly. `tests/` mirrors the constitution's
unit and integration layers. The UI and storage contracts are checked by the integration and
unit tests rather than a separate `tests/contract/` folder, because this project exposes no
API to other systems.

## Complexity Tracking

No constitution violations, so nothing needs justifying here.
