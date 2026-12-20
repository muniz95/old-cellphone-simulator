# Route-Level Code Splitting Measurement Guide

## Goals
- Reduce initial JavaScript payload requested by `/`.
- Keep navigation behavior unchanged while loading feature routes on demand.

## Baseline (before changes)
1. Build with analyzer:
   ```bash
   npm run build:analyze
   ```
2. Save artifact:
   - `dist/bundle-stats.html` -> copy to `docs/performance/artifacts/baseline-bundle-stats.html`
3. Record metrics in the table below.

## Post-change measurement
1. Build with analyzer again:
   ```bash
   npm run build:analyze
   ```
2. Save artifact:
   - `dist/bundle-stats.html` -> copy to `docs/performance/artifacts/post-bundle-stats.html`
3. Fill the post-change columns and compare deltas.

<!-- AUTO-GENERATED:START -->
## Current post-change snapshot
Captured on **December 20, 2026** from `dist/bundle-stats.html`:

- Entry chunk (`assets/index-CsexGSzK.js`): `280.66 KB raw`, `92.76 KB gzip`, `80.67 KB brotli`
- Total initial JS for `/` (entry + home route dependency closure): `286.17 KB raw`
- Total emitted JS across all chunks: `314.02 KB raw`, `110.16 KB gzip`, `96.04 KB brotli`
- Route-specific lazy chunks emitted: `31`

## Metrics table
| Metric | Baseline | Post-change | Delta |
|---|---:|---:|---:|
| Entry chunk (raw KB) |  | 280.66 |  |
| Entry chunk (gzip KB) |  | 92.76 |  |
| Entry chunk (brotli KB) |  | 80.67 |  |
| Total initial JS for `/` (raw KB) |  | 286.17 |  |
| Vendor chunk (raw KB) |  | n/a |  |
| Number of route-specific lazy chunks |  | 31 |  |
<!-- AUTO-GENERATED:END -->

## Runtime verification checklist
- Open DevTools Network tab on `/` and refresh.
- Confirm feature route chunks are not loaded on first paint.
- Navigate to each feature route once and verify its chunk is fetched on demand.
- Navigate to the same feature route again and verify chunk is served from cache.

## Notes
- Analyzer output path is configured in Vite as `dist/bundle-stats.html`.
- The build also emits `dist/.vite/manifest.json`, which can be used for deeper asset tracing.
