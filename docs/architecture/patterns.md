# Design patterns & libraries

## Libraries

| Library | Version | Role |
|---|---|---|
| **React** | 18 | UI runtime. Function components + hooks only. |
| **TypeScript** | 5.x | Types everywhere; `@/` alias → `src/`. |
| **Vite** | 7 | Dev server + build. `@vitejs/plugin-react`, `vite-tsconfig-paths`, `vite-plugin-pwa`. |
| **react-router-dom** | 6 | Routing. Routes are `RouteObject[]`; navigation via `useNavigate()`. |
| **Zustand** | 5 | State. One store per feature + a global `ui-store`. |
| **styled-components** | 5 | All styling (CSS-in-JS). No CSS modules / Tailwind. |
| **i18next / react-i18next** | — | Translations; `en` and `pt` locale JSON. |
| **Vitest + @testing-library/react** | — | Tests (jsdom env). |

Code splitting is a tracked concern: every route page is `React.lazy()`-imported.
See [../performance/code-splitting.md](../performance/code-splitting.md).

## Pattern: controller hooks bridge domain ↔ UI

Pages hold no logic. They call a controller hook that composes pure domain
use-cases, local state, and side effects, and returns a flat view-model.

```ts
// infrastructure/controllers/use-calculator-controller.ts
import { useCallback, useEffect, useState } from 'react';
import { evaluateExpression } from '@/features/calculator/domain/use-cases';
import { useUiStore } from '@/app/state/ui-store';

export const useCalculatorController = () => {
  const [expression, setExpression] = useState('');
  const setSecondLevel = useUiStore((state) => state.setSecondLevel);

  useEffect(() => { setSecondLevel(1); }, [setSecondLevel]); // sync nav depth

  const evaluate = useCallback(() => {
    const result = evaluateExpression(expression);       // pure domain call
    setExpression(result !== null ? result.toString() : '');
  }, [expression]);

  // ...append, clear, backspace
  return { expression, append, clear, backspace, evaluate };
};
```

```tsx
// ui/pages/calculator-page.tsx — the page just renders + forwards events
const CalculatorPage = () => {
  const { expression, append, clear, backspace, evaluate } =
    useCalculatorController();
  return (
    <S.PageContainer>
      <S.Display value={expression} readOnly />
      <CalculatorKeyboard onAppend={append} onClear={clear}
        onBackspace={backspace} onEvaluate={evaluate} />
    </S.PageContainer>
  );
};
export default CalculatorPage;
```

The domain function `evaluateExpression` in
`src/features/calculator/domain/use-cases.ts` is pure and imports nothing from
React — it is unit-tested directly under `__tests__/domain/`.

## Pattern: Zustand stores

A feature with persistent or shared state defines a store in `state/`. Mutations
delegate to **pure domain use-cases**; the store is just a React-connected
container. Simple stores are one `create()` call:

```ts
// src/app/state/ui-store.ts
export const useUiStore = create<UiState>((set) => ({
  firstLevel: 0, secondLevel: 0, /* ... */
  setSecondLevel: (value) => set({ secondLevel: value }),
  resetLevels: () => set({ secondLevel: 0, thirdLevel: 0, fourthLevel: 0, fifthLevel: 0 }),
}));
```

For persistence, wrap with the `persist` middleware and a storage-safe fallback.
The canonical reference is `src/features/settings/state/settings-store.ts`
(`persist` + `createJSONStorage` + `partialize`, with an in-memory fallback when
`localStorage` is unavailable). Copy that shape rather than reinventing it.

## Pattern: module-registry routing

There is no central route list. Each feature owns its routes and self-registers.

1. The contract — `src/app/modules/feature-module.ts`:
   ```ts
   export interface FeatureModule {
     id: string;
     basePath: string;
     routes: RouteObject[];
     registerMenuEntry?: () => ModuleMenuEntry[];
     Provider?: ComponentType<{ children: ReactNode }>;
   }
   ```
2. A feature exports one — `src/features/clock/module.tsx`:
   ```tsx
   const ClockPage = lazy(() => import('@/features/clock/ui/pages/clock-page'));
   const routes: RouteObject[] = [{ path: '/clock', element: <ClockPage /> }];
   export const clockModule: FeatureModule = {
     id: 'clock', basePath: '/clock', routes,
     registerMenuEntry: () => [{ path: '/clock', titleKey: 'clockTitle', namespace: 'home' }],
   };
   ```
   A feature can expose several routes — see `src/features/phone-book/module.tsx`
   (`/phonebook`, `/phonebook/addname`, `/phonebook/edit`, …).
3. The registry aggregates them — `src/app/modules/registry.ts`:
   ```ts
   export const featureModules: FeatureModule[] = [tonesModule, settingsModule, /* ... */];
   export const featureRoutes = featureModules.flatMap((m) => m.routes);
   ```
4. `src/app/routes/index.tsx` merges core + feature routes:
   `const routes = [...mainRoutes, ...featureRoutes];`

**Adding a feature route = edit `module.tsx` and add the module to `registry.ts`.**
Thin app pages instead go straight into `src/app/routes/main.tsx`.

### App-wide behavior: the module `Provider`

A feature that must act regardless of the current route (e.g. the reminders
alarm, which rings from any screen) sets `Provider` on its `FeatureModule`.
`registry.ts` collects them into `featureProviders`, and
`src/app/providers/feature-providers.tsx` nests them around the shell content in
`app.tsx` (after the startup animation). Providers are **eager** — they ship in
the entry chunk — so keep them to a small watcher and `lazy()`-load anything
heavy they render. Reference: `src/features/reminders/module.tsx` +
`ui/components/reminder-alarm-provider.tsx`.

## Pattern: lazy loading + Suspense + error boundary

Every page is `lazy()`-imported so it becomes its own bundle chunk. The shell
(`src/app/app.tsx`) renders the active route inside a `RouteErrorBoundary` and a
`<Suspense fallback={<RouteLoading />}>`, so each screen loads on demand without
breaking navigation.

## Pattern: page-indicator nav levels (`ui-store`)

The retro "page indicator" shows how deep you are in the menu tree. Depth lives in
`src/app/state/ui-store.ts` as `firstLevel`…`fifthLevel`. Controllers set the level
on mount (e.g. the calculator controller calls `setSecondLevel(1)`); dedicated
hooks like `usePhoneBookThirdLevel()` encapsulate this per feature. When a screen
lives at a given depth, set the matching level in its controller's mount effect.

## Pattern: styling with the `S` namespace

Each `styled.ts` builds individual styled components and exports a single default
object `S`, consumed as `<S.PageContainer>`:

```ts
// src/features/calculator/ui/styled.ts
import styled from 'styled-components';
import { UiButton, UiTextArea } from '@/shared/ui/controls';

const PageContainer = styled.div`height:100%; display:flex; flex-flow:column;`;
const Key = styled(UiButton)`width:20%;`;      // extend a shared primitive
const Display = styled(UiTextArea)`width:100%; height:80%;`;
const S = { PageContainer, Key, Display };
export default S;
```

- **Primitives** come from `@/shared/ui/controls`: `UiButton`, `UiTextInput`,
  `UiTextArea`, `UiSlider`. Extend them with `styled(UiButton)` rather than
  styling raw elements.
- **Layout containers** come from `@/shared/ui/base` (`MainContainer`,
  `ResultsBox`, `ButtonContainer`, `ControllerSection`, `SliderInput`). A simple
  page can import `S from '@/shared/ui/base'` directly instead of writing its own.
- **Design tokens** (colors, etc.) live in `src/shared/styles/tokens.ts`; the
  global retro font + resets are in `src/shared/styles/global-style.ts`. Never
  hard-code colors — read them from tokens.

## Pattern: i18n

User-facing text comes from `react-i18next`. Locale JSON lives in
`src/shared/config/locales/{en,pt}/<namespace>.json` and is aggregated by
`locales/index.ts`. Components read it with the shared `use-translation` hook:

```tsx
const { t } = useTranslation(['games']);
return <HomeScreen>{t('title')}</HomeScreen>;
```

A module's menu label is a **translation key**, not a literal: `registerMenuEntry`
returns `{ path, titleKey, namespace }`, and `home-menu.ts` resolves `titleKey`
against the `home` namespace. So a new menu entry needs a key added to
`locales/en/home.json` **and** `locales/pt/home.json`.

## Pattern: tests

Vitest + @testing-library/react, co-located under `__tests__/` (see
[file-structure.md](./file-structure.md)). Three common shapes:

- **Domain** (`__tests__/domain/`): call pure functions, assert outputs. Fast, no
  render. e.g. `tokenize.test.ts`.
- **UI** (`__tests__/ui/`): `render(<Page />)`, query by role/text, drive with
  `fireEvent`. Either render the real page (calculator) or `vi.mock` the controller
  to isolate the view (phone-book `search-page.test.tsx`).
- **Integration** (`__tests__/integration/`): assert the module's route paths and
  render a page through `<MemoryRouter>`:
  ```tsx
  expect(calculatorModule.routes.map((r) => r.path)).toEqual(['/calculator']);
  ```
