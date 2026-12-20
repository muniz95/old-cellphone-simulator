We use snake-case, dash-separated for file names.

We co-locate test files inside each feature under src/features/<feature>/__tests__/, with subfolders mirroring the layer they cover (domain/, ui/, integration/). App-level tests live under src/app/__tests__/. See docs/architecture/file-structure.md.

We use vitest as default test runner.

We use a dedicated hooks/ folder for hooks on the same level of the current file.

We use a dedicated components/ folder for components on the same level of the current file.

We use a dedicated utils/ folder for utils on the same level of the current file.

We use a dedicated styles/ folder for styles on the same level of the current file.

We use `src/features/clock/__tests__/ui/clock-page.test.tsx` as a reference to generate unit tests.