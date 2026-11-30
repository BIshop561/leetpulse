# Progress Log — Harshad Parab (EN-3)

## Branch 1: `feat/level-and-scheduler` (PR #46, Issue #20)

Done
- EN-3 (`FR-3.3`): added `src/lib/level.ts` (`XP_PER_LEVEL = 100`, `normalizeXp`, `getLevelFromXp`, `getLevelProgress`) so level and XP progress are computed from one pure helper across evaluation, dashboard, and profile.
- EN-3 (`FR-3.9`): fixed `src/lib/nextPulse.ts` where levels above 3 had no `factor` assigned and produced `NaN` intervals. Levels 3 and above now use `factor = 1` and intervals are clamped to `[1, 62]` days. Updated `/test/nextpulse` to allow testing levels 1–8 and `Partially Correct`.
- EN-4 (`FR-4.1`): added Vitest unit tests in `src/lib/level.test.ts` (`TC-58` to `TC-60`) and `src/lib/nextPulse.test.ts` (`TC-69` to `TC-71`).

Learned: keeping level calculation and interval clamping as pure helpers makes edge cases (`0` XP, exact 100-XP boundaries, levels above 3) straightforward to test without mocking MongoDB.

Blockers: waiting for teammate review and merge on PR #46 so Soham can import `src/lib/level.ts` directly.


## Branch 2: `feat/due-rule-and-dashboard-core` (PR #47, Issues #21, #22, #23, #26)

Done
- EN-3 (`FR-3.6`): added `src/lib/due.ts` (`toUtcMidnight`, `daysUntilDue`, `isProblemDue`, `getDueStatus`, `countDueProblems`, `formatUtcDate`). Updated `/api/profile`, `/api/problem/validate/[slug]`, `Review/TableRow.tsx`, and `/review` so overdue and due-today problems in UTC follow one consistent rule everywhere.
- EN-3 (`FR-3.1`, `FR-3.2`): added `src/lib/dashboard.ts` and `GET /api/dashboard` using parallel `.lean()` queries to return summary metrics, level progress, next due problem, and the 7-day UTC review forecast (rolling overdue problems into Today's bucket).
- EN-3 (`FR-3.1`, `FR-3.2`, `FR-3.3`): built `DashboardClient`, `SevenDayForecast`, and `LevelProgressCard`, and wired level/XP progress into both `/explore` and `/profile`.
- EN-4 (`FR-4.1`): added Vitest tests in `src/lib/due.test.ts` (`TC-65`, `TC-66`) and `src/lib/dashboard.test.ts` (`TC-53` to `TC-57`).

Learned: `/api/profile` previously checked local server midnight and skipped overdue items, while `/api/problem/validate/[slug]` checked UTC midnight. Moving every due check to UTC calendar-day comparison removed the mismatch between counts and solvable problems.

Blockers: stacked on PR #46; waiting for teammate review on PR #47.


## Branch 3: `feat/dashboard-insights-and-states` (PR #48, Issues #24, #25, #27)

Done
- EN-3 (`FR-3.4`): added `buildPhaseDistribution` and `buildWeakTopics` in `src/lib/dashboard.ts` plus `InsightsPanel` on `/explore` to show retention phase counts and weakest tagged topics (`< 80%` accuracy or struggling).
- EN-3 (`FR-3.5`): added skeleton loading, empty states, and retryable error banners across `/explore`, `/profile`, `/review`, and `/leaderboard`. Added client-side filter tabs and search on `/review` and fixed the `PerformancePie` empty state outside `ResponsiveContainer`.
- EN-3 (`FR-3.7`): kept the `Read Docs` button (switched to a direct `/docs` `Link` so it does not depend on `NEXT_PUBLIC_BASE_URL`) and built a compact expandable `ChangelogSection` on `/explore`. Fixed the stuck loading state on invalid problem numbers in `/problems/add` and added quick topic tag buttons.
- EN-4 (`FR-4.1`): added Vitest tests `TC-61` to `TC-64` and `TC-67` (`22` passing tests).

Learned: keeping client-side queue filtering in `useMemo` gives instant tab/search updates on `/review` without extra API calls, and building the 7-day forecast with lightweight CSS bars avoids shipping extra chart bundles on the main landing route.

Blockers: waiting for teammate review on PR #48.


## Branch 4: `feat/accuracy-trend-and-polish` (Issue #28)

Done
- EN-3 (`FR-3.8`): added `buildAccuracyTrend` in `src/lib/dashboard.ts`, queried stored `Attempts` in `GET /api/dashboard`, and built a lightweight SVG `AccuracyTrendChart` showing daily UTC pass rates over recent evaluations.
- EN-4 (`FR-4.1`): added Vitest test `TC-68` (`23` total unit tests passing across 5 test files) and verified `npm run lint`, `npm test`, and `npm run build`.

Learned: using the exact `Attempts` schema from EN-2 lets the dashboard render an empty trend cleanly before evaluations exist and populate automatically once attempts are stored, without merge conflicts.

Blockers: waiting for teammate reviews across EN-3 PRs and merging EN-2 (`#45`).
