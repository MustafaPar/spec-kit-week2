<!--
Sync Impact Report
==================
Version change: (unversioned template) → 1.0.0
Bump rationale: Initial ratification; all placeholders replaced with concrete governance content.

Modified principles (template placeholder → new title):
  - [PRINCIPLE_1_NAME] → I. Code Quality & Readability
  - [PRINCIPLE_2_NAME] → II. Test-First Development (NON-NEGOTIABLE)
  - [PRINCIPLE_3_NAME] → III. Layered Test Coverage
  - [PRINCIPLE_4_NAME] → IV. Maintainability & Simplicity
  - [PRINCIPLE_5_NAME] → V. Documentation & Change Hygiene

Added sections:
  - Quality Standards (was [SECTION_2_NAME])
  - Development Workflow & Quality Gates (was [SECTION_3_NAME])
  - Governance (filled)

Removed sections: none

Templates reviewed (read at runtime, not modified by this command):
  - .specify/templates/plan-template.md — "Constitution Check" gate derives from principles ✅
  - .specify/templates/spec-template.md — no conflicting mandatory sections ✅
  - .specify/templates/tasks-template.md — ⚠ marks tests "OPTIONAL"; under Principle II, test
    tasks are mandatory for this project. /speckit-tasks MUST always generate them.

Follow-up TODOs:
  - Project name inferred from repository directory ("spec-kit-week2"); rename if the project
    adopts a product name.
  - Ratification date set to first adoption (2026-10-15); adjust if an earlier date applies.
-->

# Spec Kit Week 2 Constitution

## Core Principles

### I. Code Quality & Readability

- Code MUST pass the project's configured linter and formatter with zero errors before merge;
  warnings MUST be either fixed or explicitly suppressed with an inline justification.
- Names (variables, functions, types, files) MUST describe intent; abbreviations are permitted
  only when they are domain-standard.
- Functions MUST have a single responsibility. A function exceeding ~50 lines or 3 levels of
  nesting MUST be refactored or carry a written justification in review.
- Dead code, commented-out code, and unused dependencies MUST NOT be merged.
- Errors MUST be handled explicitly: no silently swallowed exceptions; failures MUST surface
  with an actionable message.

**Rationale**: Code is read far more often than it is written. Consistent, intention-revealing
code lowers review cost and defect rates.

### II. Test-First Development (NON-NEGOTIABLE)

- For every new behavior or bug fix, a failing test MUST be written before the implementation.
- The Red → Green → Refactor cycle MUST be followed: observe the test fail, make it pass with
  the simplest change, then refactor with tests green.
- Every bug fix MUST include a regression test that fails without the fix.
- Tests MUST be deterministic: no reliance on wall-clock time, random seeds, network, or test
  execution order unless explicitly controlled.

**Rationale**: Writing tests first forces clear requirements, proves the test can detect
failure, and produces a safety net that makes later change cheap.

### III. Layered Test Coverage

- **Unit tests** MUST cover all business logic and pure functions in isolation.
- **Integration tests** MUST cover module boundaries, persistence, external service adapters,
  and any public contract (API, CLI, schema).
- **Contract changes** (public APIs, data schemas, CLI flags) MUST be accompanied by updated
  contract tests in the same change.
- Line coverage for new or modified code MUST be ≥ 80%; critical paths (data integrity,
  security, payments, auth) MUST be 100% branch-covered.
- The full test suite MUST pass on every merge to the main branch; flaky tests MUST be fixed
  or quarantined with a tracked issue within one working day.

**Rationale**: Unit tests localize failures quickly; integration tests catch the wiring errors
unit tests cannot. Coverage thresholds are a floor, not a goal.

### IV. Maintainability & Simplicity

- Start with the simplest design that satisfies the current spec (YAGNI). Speculative
  abstractions, configuration, or extension points MUST NOT be added without a present need.
- Modules MUST have clear boundaries and explicit dependencies; circular dependencies are
  prohibited.
- Duplication MAY be tolerated up to two occurrences; the third occurrence MUST be extracted
  into a shared abstraction.
- New third-party dependencies MUST be justified in the plan or PR (purpose, maintenance
  status, license, alternatives considered).
- Any deviation from these rules MUST be recorded in the plan's Complexity Tracking section
  with the simpler alternative that was rejected and why.

**Rationale**: Unneeded complexity is the dominant long-term cost of software. Keeping designs
minimal and boundaries explicit keeps the codebase changeable.

### V. Documentation & Change Hygiene

- Every public module, function, or endpoint MUST have documentation describing purpose,
  inputs, outputs, and error conditions.
- Non-obvious decisions MUST be explained in comments (the *why*, not the *what*) or recorded
  as an architecture decision record in the feature's spec directory.
- Changes MUST be small and focused: one logical change per commit, commit messages MUST
  follow Conventional Commits (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`).
- Breaking changes MUST be called out in the PR description with a migration note.

**Rationale**: Future maintainers (including the original author) need context that the code
alone cannot carry. Small, well-described changes are easier to review and revert.

## Quality Standards

- **Static analysis**: Linting, formatting, and (where the language supports it) type checking
  MUST run in CI and block merge on failure.
- **Complexity limits**: Cyclomatic complexity per function SHOULD stay ≤ 10; values above 15
  MUST be refactored before merge.
- **Test performance**: The unit test suite SHOULD complete in under 60 seconds locally so it
  can be run on every change.
- **Security hygiene**: Secrets MUST NOT be committed; dependencies MUST be scanned for known
  vulnerabilities, and high/critical findings MUST be resolved before release.

## Development Workflow & Quality Gates

1. **Specify** (`/speckit-specify`): Requirements and acceptance criteria are written before
   design; every requirement MUST be testable.
2. **Plan** (`/speckit-plan`): The plan MUST pass the Constitution Check gate before task
   generation; violations MUST be justified in Complexity Tracking.
3. **Tasks** (`/speckit-tasks`): Test tasks MUST precede the implementation tasks they verify.
4. **Implement** (`/speckit-implement`): Follow Red → Green → Refactor per Principle II.
5. **Review**: Every change MUST be reviewed against this constitution before merge. Reviewers
   MUST verify: tests exist and were written first, coverage thresholds are met, CI is green,
   and documentation is updated.

## Governance

- This constitution supersedes all other development practices and conventions in this
  project. Where guidance conflicts, this document wins.
- **Amendments** MUST be proposed in writing (PR modifying this file), include rationale and a
  migration plan for any affected in-flight work, and be approved before taking effect.
- **Versioning** follows semantic versioning:
  - MAJOR: removal or backward-incompatible redefinition of a principle or governance rule.
  - MINOR: a new principle or section, or materially expanded guidance.
  - PATCH: clarifications, wording, or typo fixes with no semantic change.
- **Compliance review**: Every plan's Constitution Check and every code review MUST verify
  compliance. Unjustified complexity or skipped tests are grounds to block a merge.
- The constitution SHOULD be reviewed at least once per quarter for relevance.

**Version**: 1.0.0 | **Ratified**: 2026-10-15 | **Last Amended**: 2026-10-15
