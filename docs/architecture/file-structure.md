# File structure & naming conventions

## Top-level layout

```
src/
  app/        application composition — shell, routing, module registry, core pages
  features/   one folder per feature, each a clean-architecture module
  shared/     cross-cutting UI, hooks, config, styles, types
docs/         prose documentation (architecture/, performance/)
scripts/      maintenance scripts (e.g. update-code-splitting-doc.mjs)
public/       PWA assets (manifest.json, sw.js, icons)
```

### `src/app/` — composition & shell

```
app/
  index.tsx              app entry (wraps <App/> in <BrowserRouter>)
  app.tsx                the shell: TopBar, PageIndicator, Suspense, BottomBar, Modal
  routes/
    main.tsx             core app-page routes (lazy)
    index.tsx            merges mainRoutes + featureRoutes
  modules/
    feature-module.ts    the FeatureModule interface (module contract)
    registry.ts          aggregates all feature modules -> featureRoutes
    home-menu.ts         builds the home carousel from module menu entries
  pages/                 thin app pages (home, messages, chat, games, ...)
  state/ui-store.ts      global UI state (page-indicator nav levels, modal, startup)
  hooks/ providers/ lib/ ui/ types/
```

### `src/features/<feature>/` — a feature module

Each feature is a self-contained slice with its own layers. Example
(`calculator`, trimmed):

```
features/calculator/
  module.tsx                             route + menu registration (FeatureModule)
  domain/
    types.ts                             pure types / constants
    use-cases.ts                         pure business logic (no React)
  application/                           menus.ts, keys.ts — config/constants
  infrastructure/
    controllers/use-calculator-controller.ts   bridges domain <-> UI (a hook)
    hooks/                               data-access hooks (use-*-data.ts)
    persistence/                         IndexedDB / localStorage wrappers
  state/<feature>-store.ts               zustand store (optional)
  ui/
    pages/<name>-page.tsx                the screen component (default export)
    components/<name>.tsx                feature-local components
    styled.ts                            styled-components namespace `S`
  __tests__/
    domain/      unit tests for use-cases (pure, fast)
    ui/          page/component tests (@testing-library/react)
    integration/ route/module wiring tests (MemoryRouter)
```

Not every feature uses every folder — `clock` is a minimal module (just a page +
`module.tsx`), while `phone-book`, `settings`, and `calculator` use the full set.
Add a layer only when you have something to put in it.

### Layer responsibilities

| Layer | Responsibility | May import |
|---|---|---|
| `domain/` | Pure types + business logic | nothing app-specific (no React/router/storage) |
| `application/` | Feature constants/config (menu labels, key maps) | domain |
| `infrastructure/` | Side effects: controllers, data hooks, persistence | domain, state, shared |
| `state/` | Zustand store for the feature | domain |
| `ui/` | React pages, components, styles | everything below |

The rule of thumb: **dependencies point inward** — `ui` → `infrastructure` →
`state`/`domain`; `domain` depends on nothing.

### `src/shared/` — cross-cutting

```
shared/
  ui/            presentational library (each a folder with index.tsx + styled.ts):
                 base, controls, dot-matrix, list-item, text-input, modal, top-bar,
                 bottom-bar, page-indicator, swipe-menu, home-screen, startup, ...
  hooks/         shared hooks (use-indexed-db, use-translation, ...)
  config/        defaults + i18n locales (locales/en, locales/pt, index.ts)
  styles/        tokens.ts, mixins.ts, global-style.ts
  lib/ types/ assets/
```

Shared UI components **do** use an `index.tsx` barrel (imported as
`@/shared/ui/list-item`). Feature pages do **not** have a barrel — they are
imported by full path.

## Naming conventions

- **Files & folders:** `kebab-case`, dash-separated. (e.g. `add-name-page.tsx`,
  `use-search-controller.ts`).
- **Pages:** end in `-page.tsx` and are **default-exported**
  (e.g. `calculator-page.tsx`). Thin app pages in `src/app/pages/` are the one
  exception — they are plain `<name>.tsx` (e.g. `games.tsx`).
- **Controllers:** `use-<name>-controller.ts` in `infrastructure/controllers/`.
- **Data hooks:** `use-<name>-data.ts`.
- **Stores:** `<feature>-store.ts` in `state/`, exporting `use<Feature>Store`.
- **Styles:** `styled.ts` (or `styles/<name>.styled.ts`) exporting a default
  namespace object `S`.
- **Path alias:** `@/` maps to `src/` (via `vite-tsconfig-paths`). Use it for all
  cross-folder imports.

## Tests: co-location (current convention)

Tests live **inside each feature** under `src/features/<feature>/__tests__/`,
with subfolders mirroring the layer they cover (`domain/`, `ui/`, `integration/`).
App-level tests live under `src/app/__tests__/`.

> **Note:** `.github/copilot-instructions.md` says tests go in a top-level
> `src/__tests__/` mirroring the hierarchy. That guidance is **outdated** — the
> real, current convention is co-location per feature as described above. Follow
> this file.
