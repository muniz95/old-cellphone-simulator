# Architecture

This directory documents how **old-cellphone-simulator** is organized so that new
features and screens can be added consistently. It is the source of truth that the
[`create-view` skill](../../.claude/skills/create-view/SKILL.md) relies on.

## What the app is

A web app that simulates a ~2001-era mobile phone: a dot-matrix LCD, a retro font,
a home carousel of apps, and small built-in apps (phone book, calculator, clock,
profiles, settings, SIM services, tones). It is a React 18 + TypeScript SPA built
with Vite, installable as a PWA. The project is didactic — it exists partly to
demonstrate clean, layered front-end architecture — so consistency matters more
than cleverness.

## Architecture direction

The codebase follows a **clean / hexagonal** direction per feature. The intent:

- **Business logic is pure and framework-free.** Domain code (`domain/`) has no
  React, no router, no storage — just functions and types. This makes it trivial
  to unit-test and impossible to couple to the UI.
- **The UI is a thin, replaceable shell.** Pages render state and forward events.
  They never contain business rules; they call a **controller hook** that bridges
  the domain to React.
- **Side effects live at the edges.** Data access, persistence (IndexedDB /
  localStorage), and global UI state sit in `infrastructure/` and `state/`, not in
  pages or domain.

This layering is applied in full for real features and relaxed for trivial
placeholder screens — see the two view tiers below.

## The two view tiers

| | Thin app page | Full feature module |
|---|---|---|
| **Lives in** | `src/app/pages/<name>.tsx` | `src/features/<feature>/` |
| **Use when** | Placeholder / simple screen with **no** business logic, data, or persistence | Anything with state, data, persistence, or business rules |
| **Routed via** | `src/app/routes/main.tsx` | the feature's `module.tsx`, aggregated by `registry.ts` |
| **Example** | `src/app/pages/games.tsx` | `src/features/calculator/` |

When in doubt, start as a thin page; promote to a full module once real logic
appears. Both tiers are documented step-by-step in
[view-authoring.md](./view-authoring.md).

## Documentation map

- **[file-structure.md](./file-structure.md)** — directory layout, the feature-module
  layers, and naming conventions.
- **[patterns.md](./patterns.md)** — libraries and the recurring design patterns
  (controller hooks, Zustand stores, module-registry routing, styling, i18n, tests).
- **[view-authoring.md](./view-authoring.md)** — the canonical recipe for adding a
  view, with a copy-paste checklist. This is what the `create-view` skill executes.
- **[../performance/code-splitting.md](../performance/code-splitting.md)** — how
  route-level code splitting is measured and kept healthy.
