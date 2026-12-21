# View authoring recipe

How to add a new view (screen). Pick a tier first (see
[README](./README.md#the-two-view-tiers)); follow Path A or Path B. The
[`create-view` skill](../../.claude/skills/create-view/SKILL.md) executes these
steps.

Conventions that apply to both paths: `kebab-case` filenames, `@/` imports, lazy
route imports, co-located tests, and i18n keys in **both** `en` and `pt`.

---

## Path A — thin app page

Use for a placeholder/simple screen with no business logic, data, or persistence.
Reference: `src/app/pages/games.tsx`.

1. **Create the page** `src/app/pages/<name>.tsx` (plain `<name>.tsx`, default
   export). Keep it minimal; sync the nav level on mount if it sits below the home
   level:
   ```tsx
   import { useEffect } from 'react';
   import useTranslation from '@/shared/hooks/use-translation';
   import { useUiStore } from '@/app/state/ui-store';
   import HomeScreen from '@/shared/ui/home-screen';

   const About = () => {
     const { t } = useTranslation(['about']);
     const setSecondLevel = useUiStore((s) => s.setSecondLevel);
     useEffect(() => { setSecondLevel(1); }, [setSecondLevel]);
     return <HomeScreen>{t('title')}</HomeScreen>;
   };
   export default About;
   ```
2. **Register the route** in `src/app/routes/main.tsx`: add a `lazy()` import and a
   `RouteObject` entry.
   ```tsx
   const AboutPage = lazy(() => import('@/app/pages/about'));
   // ...add to the routes array:
   { path: '/about', element: <AboutPage /> },
   ```
3. **(Optional) Add to the home carousel.** If it should appear on the home menu,
   add a `legacyMenuEntries` row in `src/app/modules/home-menu.ts` and place its
   path in `homeMenuOrder`.
4. **Add i18n keys.** For any text the page uses, either reuse an existing
   namespace or create `src/shared/config/locales/en/<ns>.json` **and**
   `.../pt/<ns>.json`. A **new** namespace must also be registered in
   `locales/en/index.ts` **and** `locales/pt/index.ts` (import + add to the
   `resources` object) — the `useTranslation` namespace argument is type-checked
   against that index. If you added a menu entry, add its `titleKey` to
   `locales/{en,pt}/home.json`.
5. **Add a test** `src/app/__tests__/pages/<name>.test.tsx` — render and assert it
   mounts.

---

## Path B — full feature module

Use for anything with state, data, persistence, or business rules.
References: `calculator` (simplest full feature), `phone-book` (state + shared
components + multiple routes), `clock` (minimal module).

Scaffold `src/features/<feature>/` and fill the layers you need (add a layer only
when you have content for it):

1. **Domain** `domain/types.ts` + `domain/use-cases.ts` — pure types and logic, no
   React. Reference: `src/features/calculator/domain/use-cases.ts`.
2. **Application** `application/*.ts` — feature constants (key maps, menu config)
   if needed.
3. **State** `state/<feature>-store.ts` — a Zustand store if the feature holds
   shared/persistent state. For persistence copy
   `src/features/settings/state/settings-store.ts` (`persist` +
   `createJSONStorage` + `partialize` + in-memory fallback). Mutations delegate to
   domain use-cases.
4. **Infrastructure** `infrastructure/controllers/use-<name>-controller.ts` — the
   hook that bridges domain/state to the view and returns a flat view-model; sync
   the nav level here via `useUiStore`. Add `infrastructure/hooks/use-*-data.ts`
   and `infrastructure/persistence/` only if you read external data.
   Reference: `src/features/calculator/infrastructure/controllers/use-calculator-controller.ts`.
5. **UI**
   - `ui/styled.ts` — build styled components from `@/shared/ui/controls`
     primitives; export the default `S` namespace. Reference:
     `src/features/calculator/ui/styled.ts`. (Or reuse `@/shared/ui/base`.)
   - `ui/components/<name>.tsx` — feature-local components if the page is complex.
   - `ui/pages/<name>-page.tsx` — the screen; calls the controller, renders `S`,
     default-exported. Reference:
     `src/features/calculator/ui/pages/calculator-page.tsx`.
6. **Module** `module.tsx` — lazy-import the page(s), declare `routes`, export the
   `FeatureModule` with `registerMenuEntry`. Reference:
   `src/features/clock/module.tsx`.
   ```tsx
   import { lazy } from 'react';
   import { RouteObject } from 'react-router-dom';
   import { FeatureModule } from '@/app/modules/feature-module';

   const WidgetPage = lazy(() => import('@/features/widget/ui/pages/widget-page'));
   const routes: RouteObject[] = [{ path: '/widget', element: <WidgetPage /> }];

   export const widgetModule: FeatureModule = {
     id: 'widget', basePath: '/widget', routes,
     registerMenuEntry: () => [
       { path: '/widget', titleKey: 'widgetTitle', namespace: 'home' },
     ],
   };
   ```
   If the feature needs app-wide behavior (something that runs on every screen),
   also set `Provider` — see
   [patterns.md](./patterns.md#app-wide-behavior-the-module-provider).
7. **Register the module** in `src/app/modules/registry.ts`: import it and add it
   to the `featureModules` array. (Routes and the menu entry flow in automatically.)
8. **i18n** — add the menu `titleKey` (e.g. `widgetTitle`) to
   `src/shared/config/locales/en/home.json` **and** `.../pt/home.json`, plus a
   `locales/{en,pt}/<feature>.json` namespace for the page's own text. A new
   namespace must also be registered in `locales/en/index.ts` **and**
   `locales/pt/index.ts` (import + add to `resources`), since `useTranslation`'s
   namespace argument is type-checked against that index.
9. **Tests** under `src/features/<feature>/__tests__/`:
   - `domain/*.test.ts` — unit-test each use-case.
   - `ui/<name>-page.test.tsx` — render the page (mock the controller to isolate,
     per `phone-book/__tests__/ui/search-page.test.tsx`).
   - `integration/<feature>-module.test.tsx` — assert route paths and render a page
     via `<MemoryRouter>`, per
     `src/features/calculator/__tests__/integration/calculator-module.test.tsx`.

---

## Checklist

**Path A — thin app page**
- [ ] `src/app/pages/<name>.tsx` created (default export)
- [ ] `lazy()` import + `RouteObject` added to `src/app/routes/main.tsx`
- [ ] (optional) menu entry in `src/app/modules/home-menu.ts` + `homeMenuOrder`
- [ ] i18n keys added to `locales/en/*` **and** `locales/pt/*` (new namespace also registered in `locales/{en,pt}/index.ts`)
- [ ] test in `src/app/__tests__/pages/`
- [ ] `npm test` passes; `npm run build` succeeds

**Path B — full feature module**
- [ ] `domain/` pure types + use-cases
- [ ] `state/<feature>-store.ts` (if stateful; `persist` pattern if persistent)
- [ ] `infrastructure/controllers/use-<name>-controller.ts`
- [ ] `ui/styled.ts` (`S` namespace) + `ui/pages/<name>-page.tsx` (default export)
- [ ] `module.tsx` with lazy routes + `registerMenuEntry`
- [ ] module added to `featureModules` in `src/app/modules/registry.ts`
- [ ] `titleKey` in `locales/{en,pt}/home.json` + `locales/{en,pt}/<feature>.json` (new namespace registered in `locales/{en,pt}/index.ts`)
- [ ] tests in `__tests__/{domain,ui,integration}/`
- [ ] `npm test` passes; `npm run build` succeeds
