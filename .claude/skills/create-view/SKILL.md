---
name: create-view
description: Scaffold a new view (screen) in old-cellphone-simulator following the project's architecture. Use when the user asks to create, add, or generate a view / screen / page / feature in this app. Generates either a thin app page or a full clean-architecture feature module, wired into routing, menu, i18n, and tests.
---

# Create a view

This skill scaffolds a new screen in **old-cellphone-simulator** consistently with
the project's architecture. The authoritative detail lives in the architecture
docs — **read them before generating code**; this file is just the procedure.

## Source of truth (read these first)

- `docs/architecture/README.md` — the two view tiers and when to use each.
- `docs/architecture/file-structure.md` — folders, layers, naming conventions.
- `docs/architecture/patterns.md` — controller hooks, Zustand, routing, styling,
  i18n, tests (with real snippets).
- `docs/architecture/view-authoring.md` — the step-by-step recipe + checklist you
  will execute. **Follow its checklist verbatim.**

Do not duplicate code templates here — pull the current patterns from those docs so
this skill never drifts from them.

## Procedure

1. **Read the docs above** (at minimum `view-authoring.md`).
2. **Ask the user** (unless already specified):
   - **Which tier?** Thin app page (`src/app/pages/`) or full feature module
     (`src/features/<feature>/`). Guidance: thin page for a placeholder/simple
     screen with no logic, data, or persistence; full module for anything with
     state, data, persistence, or business rules.
   - **Name & route** — the view name (kebab-case) and its URL path.
   - For a full module: whether it needs **state/persistence** and **its own i18n
     namespace**.
   - Whether it should appear on the **home carousel**.
3. **Execute the matching path** from `view-authoring.md`:
   - **Path A (thin page):** create `src/app/pages/<name>.tsx`; add a `lazy()`
     route to `src/app/routes/main.tsx`; optionally wire the home menu in
     `src/app/modules/home-menu.ts`.
   - **Path B (feature module):** scaffold `domain/`, optional `state/`,
     `infrastructure/controllers/`, `ui/styled.ts` + `ui/pages/<name>-page.tsx`,
     and `module.tsx`; then register the module in
     `src/app/modules/registry.ts`.
   Copy patterns from the reference features named in the docs (calculator =
   simplest full feature, phone-book = state + shared components, clock = minimal
   module).
4. **Enforce conventions** while generating:
   - `kebab-case` filenames; `@/` imports; pages default-exported; feature pages
     end in `-page.tsx`.
   - Route pages are **`React.lazy()`-imported** (preserves code splitting).
   - Add i18n keys to **both** `locales/en` and `locales/pt`; menu `titleKey`s go
     in `home.json`.
   - Read colors from `src/shared/styles/tokens.ts`; extend
     `@/shared/ui/controls` primitives — never hard-code styling values that tokens
     already provide.
   - Add **co-located** tests under the feature's `__tests__/` (or
     `src/app/__tests__/` for a thin page) — domain, ui, and integration as
     applicable.
5. **Verify** before declaring done:
   - `npm test` — new tests pass.
   - `npm run build` — compiles and the new route becomes its own lazy chunk.
   Report any failure with its output rather than hiding it.

## Done criteria

Every box in the relevant checklist at the end of `view-authoring.md` is checked,
and `npm test` + `npm run build` both pass.
