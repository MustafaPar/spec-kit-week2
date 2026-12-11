# Week 2 Writeup — Spec-Driven Development with Spec Kit

**Feature**: A quote-of-the-day page. It shows one random quote from a built-in list, has a "New
quote" button, and lets the visitor favorite a quote so it stays favorited after a reload.

**Tooling**: Spec Kit `specify-cli` 1.2.0, initialized with `--integration claude`, with Claude
Code as the coding agent. The `/speckit-*` skills were run in the agent's chat inside the project
directory.

**Where things are**:

| What                  | Path                                                                        |
| --------------------- | --------------------------------------------------------------------------- |
| Constitution          | `.specify/memory/constitution.md`                                           |
| Spec, plan, and tasks | `specs/001-quote-of-the-day/spec.md`, `plan.md`, `tasks.md`                 |
| Design documents      | `research.md`, `data-model.md`, `contracts/`, `quickstart.md` (same folder) |
| Refinement log        | `specs/001-quote-of-the-day/refinements.md`                                 |
| Application           | `index.html`, `styles.css`, `src/`                                          |
| Tests                 | `tests/`                                                                    |

## 1. Prompts given to each skill

Each skill was run once, in this order. The "Prompt" column shows exactly what was typed after
the command. Three skills were run with no arguments.

| #   | Skill                   | Prompt                                                                                                                               |
| --- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | `/speckit-constitution` | `Create principles focused on code quality, testing, and maintainability.`                                                           |
| 2   | `/speckit-specify`      | `A quote-of-the-day page: one random quote from a built-in list, a "New quote" button, and favoriting that persists across reloads.` |
| 3   | `/speckit-plan`         | `Use plain HTML/CSS/JavaScript, no backend; persist favorites in localStorage.`                                                      |
| 4   | `/speckit-tasks`        | _(no arguments)_                                                                                                                     |
| 5   | `/speckit-implement`    | _(no arguments)_                                                                                                                     |
| 6   | `/speckit-converge`     | _(no arguments)_                                                                                                                     |

### Review prompts between stages (the human review gate)

I ran the skills and, between stages, asked Claude Code to review and clean up two of the
artifacts. Both review prompts led to changes.

**After `/speckit-specify`, before `/speckit-plan`:**

> Before moving to /speckit-plan, please review the actual specs/001-quote-of-the-day/spec.md
> file.
>
> 1. Remove any leftover template placeholders, example requirements, duplicate headings, or
>    unused instructional comments.
> 2. Keep the feature strictly aligned with the Week 2 assignment.
> 3. Refine the specification to explicitly define what happens when the built-in quote
>    collection contains only one quote: the "New quote" button must remain functional without
>    causing an infinite loop, and displaying the same quote is allowed in that case.
> 4. Record the exact before/after wording of this specification refinement so we can document
>    it in writeup.md later.
> 5. Do not implement code, run /speckit-plan, or change unrelated files.
>
> Afterward, summarize what changed and confirm that no template placeholders remain.

**After `/speckit-plan`, before `/speckit-tasks`:**

> Before running /speckit-tasks, please review and clean the actual
> specs/001-quote-of-the-day/plan.md file.
>
> Remove all unused template examples, placeholder text, duplicate headings, unused project
> structure options, and instructional comments.
>
> Keep only the chosen static HTML/CSS/JavaScript project structure, with no backend.
>
> Verify that the technical plan is consistent with spec.md, the constitution, and the
> supporting documents.
>
> Do not change the feature requirements, implement code, or run /speckit-tasks yet.
>
> Report whether any placeholders or inconsistencies remain.

After `/speckit-implement` and before `/speckit-converge`, the manual browser scenarios in
`quickstart.md` (task T028) were carried out. Section 3 summarizes them and says which checks I
am recorded as running.

## 2. Spec refinement: before and after

The full wording of every change is in `specs/001-quote-of-the-day/refinements.md`. This is the
main one.

### The problem

The first draft of the spec contradicted itself.

- FR-003 said "New quote" always shows a **different** quote.
- An edge case said a one-quote collection "shows the same (only) quote".

With one quote, "pick until it's different" can never succeed. An agent following FR-003
literally could write a retry loop that freezes the page.

### Before

> - **FR-003**: The system MUST provide a "New quote" control that replaces the displayed quote
>   with a randomly chosen different quote.
>
> _(Edge Cases)_ **Collection with one quote**: "New quote" shows the same (only) quote; no
> error occurs.

User Story 2 had no acceptance scenario for one quote, and there was no FR-005 or SC-004.

### After

> - **FR-003**: The system MUST provide a "New quote" control that, **when the collection
>   contains two or more quotes**, replaces the displayed quote with a randomly chosen different
>   quote.
> - **FR-005** _(new)_: When the collection contains exactly one quote, the "New quote" control
>   MUST remain enabled and functional: each press MUST complete immediately and re-display
>   that same quote, without an endless retry loop, freeze, or error. Showing the same quote
>   again is allowed only in this case.
> - **SC-004** _(new)_: With a one-quote collection, 100 consecutive "New quote" presses each
>   complete within 0.5 seconds, the page stays responsive, and the same quote stays displayed
>   with no error.
> - **US2, acceptance scenario 3** _(new)_: **Given** the collection contains exactly one quote,
>   **When** the visitor presses "New quote" (once or many times), **Then** the same quote
>   remains displayed, the page stays responsive, the button stays enabled, and no error is
>   shown.
>
> _(Edge Cases)_ **Collection with exactly one quote**: Pressing "New quote" re-displays that
> same quote. The "no consecutive repeat" rule does not apply, because no other quote exists.
> The press MUST finish immediately: the page MUST NOT freeze, loop endlessly searching for a
> different quote, disable the button, or show an error.

The same review also trimmed the scope. The first draft had added a "view all favorites" list
that the assignment never asked for, so it was removed. That review also took out the template
placeholders the first draft had left in.

### How the refinement changed the plan, the code, and the tests

Because the spec now forbids looping, the downstream artifacts picked a design that cannot loop
at all. They did not settle for one that merely tends to finish.

- **Plan** (`plan.md` and research decision R5): the picker uses a single random draw that
  skips the current quote. It draws an index over the other _n − 1_ quotes and steps past the
  current one, so it never retries. With one quote, it just returns that quote.
- **Code** (`src/quote-picker.js`, `pickNextQuote`): there is an early return when
  `quotes.length === 1`, and otherwise a single draw with no loop. In `src/app.js` the "New
  quote" button is never disabled.
- **Unit tests** (`tests/unit/quote-picker.test.js`):
  - "draws exactly once, so it can never loop" checks that the random number generator is
    called exactly once per press, which proves there is no retry loop.
  - "returns the only quote in a one-quote collection (FR-005)" covers the one-quote case.
  - Separately, the SC-003 test was limited to the full collection.
- **Integration tests** (`tests/integration/app.test.js`):
  - "one-quote collection: 100 presses stay fast, enabled, and on the same quote (FR-005,
    SC-004)": every press takes under 500 ms, the text never changes, and the button is never
    disabled.
  - "one-quote collection: New quote keeps the favorited state".
- **Tasks and manual validation**: T016, T017 and T018 each name FR-005 and SC-004. T028 adds
  a one-quote check in a real browser.

Without this refinement, the tests would have checked only the "always different" rule. A
looping picker would have passed every one of them.

## 3. Convergence outcome

One `/speckit-implement` pass completed all 28 tasks (T001–T028). Before `/speckit-converge`, the
page was checked in Chrome. My prompt history shows that I reported these checks as passed:

- The page loads and shows a quote and its author.
- "New quote" shows a different quote on every click.
- The favorite button changes to its active state, and favorites persist after a reload.

The other Chrome checks are listed below with their results. The surviving records do not show
who ran them:

- Quotes vary across reloads.
- 20 presses of "New quote" showed no immediate repeats.
- The page works with only the keyboard.
- Favorites can be removed.
- Corrupted stored favorites don't crash the page.
- Blocked storage shows the warning, and the page keeps working.

The remaining checks ran automatically in a real headless Microsoft Edge browser, driven
through the Chrome DevTools Protocol:

- At exactly 320px wide, all 24 quotes showed with no horizontal overflow, the text wrapped,
  and both buttons stayed visible.
- With a one-quote collection, set up in the browser only so the source file was never changed,
  100 presses all kept the same quote, left the button enabled, and logged no errors.

`/speckit-converge` then reported, **on the first implement → converge cycle**:

> **✅ Converged — the implementation satisfies the spec, plan, and tasks.**

- **Checked**: all requirements FR-001 to FR-012, success criteria SC-001 to SC-006, all 11
  acceptance scenarios, the edge cases, the plan's design decisions and contracts, all 28
  tasks, and all 5 constitution principles.
- **Findings**: 0. None missing, partial, contradicting the spec, or unrequested.
- **`tasks.md`**: left unchanged, because there was nothing to add.
- **Quality gate**: `npm run check` passed. Lint and the format check were clean, all 57 tests
  passed, and line, branch and function coverage was 100% on every source file.

## 4. What I learned

Spec-driven development felt like overhead at the start. The templates and stages produced long
documents and placeholders that I had to review and trim for a page with only three features.
It paid off at the one-quote edge case. Settling "different quote" versus "only one quote" in
the spec made the plan choose a picker that cannot loop, and made the tasks include tests that
would catch a looping picker. Without that, a plausible-looking retry loop could have passed
every test. The biggest benefit was that `/speckit-converge` had a precise spec to check
against, so "Converged" meant something specific I could verify.
