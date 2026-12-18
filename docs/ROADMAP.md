# Spanish Mortgage Planner — Implementation Roadmap

## 1. Overview & Product Scope Decisions

This roadmap defines the phased evolution of `spanish-mortgage-planner` (Angular 22 PWA + `pwa-ui-core`) based on architectural, financial, mobile UX, and security audits.

### Scope & UX Decisions
- **Scenario Tabs Kept**: Keep `ScenarioManagerComponent` (top scenario pills/tabs, duplicate/rename/delete, JSON export/import, and reset) so multiple apartment or interest-rate simulations can be maintained side by side.
- **Features to Remove**: Remove the `"Fichas de Visita"` (`PropertyScoutingComponent`, `ScoutingService`, `scouting.model.ts`) and `"Comparar Pisos"` (`ScenarioComparisonComponent`) tabs and modules to keep the UI focused on prices, taxes, renovation, and mortgage calculations.
- **Spanish Property Taxation Rules (Comunidad de Madrid)**:
  - **Resale (`resale` / Segunda mano)**: Subject to `ITP` (`6.0%` general in Madrid, `4.0%` reduced). **0% variable `AJD`** on the purchase deed (legally incompatible with `ITP` under Art. 31.2 of RDL 1/1993 TRLITPAJD; mortgage deed `AJD` is paid by the lender bank by law since RD-ley 17/2018 and Ley 5/2019 LCCI).
  - **New Build (`new_build` / Obra nueva)**: Subject to `IVA` (`10.0%` default, editable) **plus** purchase-deed `AJD` (`0.75%` general in Madrid / `0.40%` reduced, editable) paid by the buyer (mortgage deed `AJD` still paid by the bank).
- **Simplicity & Expense Scope**:
  - **Include**: Recurring monthly ownership expenses (`communityFeeMonthly`, `ibiAnnual`, `homeInsuranceAnnual`, `lifeInsuranceAnnual`) to display **Total Monthly Housing Cost** (mortgage payment + prorated monthly fixed costs) and real monthly cash-flow impact.
  - **Exclude by design (avoid clutter)**: Real-estate agency buyer commission, emergency cushion field, Catastro reference value override, and separate architect/license fees (assumed included in renovation `€/m²`).

---

## 2. Ordered 8-Phase Implementation Roadmap

### Phase 1 — UI Simplification (Remove Scouting & Comparison Tabs)

- **Objective**: Remove the `"Fichas de Visita"` and `"Comparar Pisos"` tabs and all dead code associated with them while keeping `ScenarioManagerComponent`.
- **Files Touched**:
  - Delete `src/app/features/scouting/`
  - Delete `src/app/core/services/scouting.service.ts`
  - Delete `src/app/core/services/scouting.service.spec.ts`
  - Delete `src/app/core/models/scouting.model.ts`
  - Delete `src/app/features/scenarios/scenario-comparison/`
  - Update `src/app/core/models/index.ts`
  - Update `src/app/core/services/index.ts`
  - Update `src/app/features/scenarios/index.ts`
  - Update `src/app/features/dashboard/dashboard.component.ts` & `dashboard.component.html`
- **Exact Changes**:
  - Delete the scouting feature, service, spec, model, and the `scenario-comparison` component directory.
  - Clean up barrel exports in `core/models/index.ts`, `core/services/index.ts`, and `features/scenarios/index.ts`.
  - Restrict `DashboardTab` in `DashboardComponent` to `'simulator' | 'market'`.
  - Remove the 3rd and 4th tab buttons and their `@if` blocks in `dashboard.component.html`, keeping `<app-scenario-manager />` at the top.
- **Verification**:
  - Run `pnpm test --watch=false` and `pnpm build`.

---

### Phase 2 — Mobile-First UX & Frictionless Data Entry

- **Objective**: Audit and redesign the mobile experience (`320px–768px`) so viewing results and entering numbers on a phone is fast, comfortable, and free of scroll or keyboard friction.
- **Files Touched**:
  - `src/index.html`, `src/styles.css`
  - `src/app/features/dashboard/dashboard.component.ts` & `.html` (plus `.css`)
  - `src/app/features/scenarios/scenario-manager/scenario-manager.component.html` & `.css`
  - `src/app/shared/components/numeric-slider-input/numeric-slider-input.component.ts` & `.html` (and/or `pwa-ui-core` slider wrapper styles)
  - `src/app/features/forms/*/*.component.ts` & `.html`
  - `src/app/features/results/*/*.component.html`
  - `src/app/features/market/market-observatory/market-observatory.component.html`
- **Exact Changes**:
  - **Live Sticky Mobile Summary Bar (`< lg`)**: Add a compact sticky bar on mobile screens showing real-time **Monthly Payment (`/mes`)**, **Initial Cash Required**, and **Viability Status Badge** with a quick toggle/jump between Inputs and Results so users see instant feedback while editing fields without scrolling down 4 cards.
  - **Collapsible / Accordion Form Blocks on Mobile**: Allow collapsing secondary form blocks (e.g., Renovation details, Expenses breakdown) on small viewports to reduce vertical scroll fatigue.
  - **Effortless Mobile Numeric Input**:
    - Enforce `font-size: 16px` (`1rem`) minimum on all `<input>` fields on mobile viewports to prevent iOS Safari automatic viewport zoom on focus.
    - Add explicit `inputmode="numeric"` (for integer euro amounts/years/m²) and `inputmode="decimal"` (for interest rate `TIN` and tax percentages) plus `enterkeyhint="done"` to trigger the right mobile keypad.
    - Improve input editing ergonomics: auto-select or allow temporarily clearing the input while typing without immediately snapping/clamping mid-keystroke (commit/clamp on `blur` or `Enter`), and ensure range sliders have generous thumb hit areas without accidental scroll hijacking.
  - **Touch Targets & Touch-Friendly Hints**:
    - Guarantee **≥ 44×44px** minimum touch targets across all buttons, segmented tax/quality selectors, scenario pills, and form inputs (fixing current `h-9` / `36px` inputs in `ExpensesFormComponent`).
    - Replace hover-only `[title]` `ℹ️` tooltips (unusable on touchscreens) with readable inline micro-hints or tappable info disclosures.
  - **Responsive Data Visualization & Safe Areas**:
    - Eliminate awkward horizontal overflow on mobile cards/tables (compact mobile layout for `CapitalBreakdownComponent` and `AmortizationTableComponent`, smooth touch interaction on the `MarketObservatoryComponent` SVG chart).
    - Configure `viewport-fit=cover` (without zoom-blocking `maximum-scale=1`) and `env(safe-area-inset-*)` padding for notched phones in standalone PWA mode.
- **Verification**:
  - Verify across mobile viewports (`360×800`, `390×844`, `412×915`) and run `pnpm test --watch=false` and `pnpm build`.

---

### Phase 3 — Angular 22 PWA Architecture, Domain Fixes & Accessibility

- **Objective**: Align the codebase with Angular 22 strict standards, `pwa-ui-core` patterns, SOLID dependency injection, offline caching, and accessibility, while fixing existing domain bugs.
- **Files Touched**:
  - `tsconfig.json`
  - `src/app/app.config.ts`, `src/app/app.component.ts`, `src/app/app.component.html`, `src/app/app.component.css`
  - `src/app/shared/components/header/header.component.html`, `header.component.css`
  - `src/app/core/services/mortgage-calculator.service.ts`, `src/app/core/services/scenario.service.ts`, and their `.spec.ts` files
  - `src/app/features/scenarios/scenario-manager/scenario-manager.component.ts` & `.html`
  - `src/app/features/results/amortization-table/amortization-table.component.html`
  - `src/app/features/market/market-observatory/market-observatory.component.ts` & `src/app/core/services/market-data.service.ts`
  - `src/app/features/forms/expenses-form/expenses-form.component.html`, `src/app/features/forms/renovation-form/renovation-form.component.html`, `src/app/features/dashboard/dashboard.component.html`
  - All remaining standalone components (add `ChangeDetectionStrategy.OnPush`, remove redundant `CommonModule`)
  - `src/index.html`, `ngsw-config.json`
- **Exact Changes**:
  - Enable `"strict": true` and `"strictTemplates": true` in `tsconfig.json`; replace `any` in `src/app/core/services/scenario.service.ts` (line 164) with proper typed/unknown validation.
  - Add `changeDetection: ChangeDetectionStrategy.OnPush` to every component and evaluate `provideZonelessChangeDetection()` in `src/app/app.config.ts`.
  - Replace `@Optional()` + manual `new Service()` constructor fallback in `MortgageCalculatorService` and `ScenarioService` with `inject()`; update `.spec.ts` files to use `TestBed`.
  - Extract inline styles from `app.component.html` and `header.component.html` into `.component.css` files; remove redundant `CommonModule` imports in favor of native `[class]` bindings and standalone pipes; use barrel imports (`core`, `shared`).
  - Replace native `alert()` and `confirm()` in `ScenarioManagerComponent` with `PwaToastService`, `<pwa-toast-container />` (mounted in `AppComponent`), and `<pwa-modal>` from `pwa-ui-core`.
  - Fix domain bugs:
    - `amortization-table.component.html`: bind `results().totalLoanCapital` instead of `results().loanCapital` so financed renovation capital is reflected in the summary.
    - `market-observatory.component.ts`: delegate `stressPayment()` French amortization math to `MortgageCalculatorService` (DRY) and synchronize `MarketDataService.calculateRecommendedOffer()` tax savings with the active scenario's effective purchase tax rate instead of hardcoded `0.06`.
  - PWA & accessibility:
    - `src/index.html`: ensure `<base href="./" />` and build on the Phase 2 `viewport-fit=cover` and safe-area setup.
    - `ngsw-config.json`: add a `dataGroups` entry (`strategy: "freshness"`, `timeout: "3s"`, `maxAge: "30d"`) for `/data/guindalera-market-data.json` so monthly updates arrive promptly with offline fallback.
    - Associate `<label for="...">` with `<input id="...">` in `ExpensesFormComponent`, add `role="switch"` + `[attr.aria-checked]` to toggle switches, and add `role="tablist"` / `role="tab"` / `[attr.aria-selected]` to dashboard tabs.
- **Verification**:
  - Run `pnpm test --watch=false` and `pnpm build`.

---

### Phase 4 — Full Dark Mode (`pwa-ui-core` Theme Integration)

- **Objective**: Enable full light/dark/system theme switching using `pwa-ui-core` `ThemeService` and adaptive CSS tokens.
- **Files Touched**:
  - `src/app/shared/components/header/header.component.ts` & `.html`
  - `src/index.html`
  - `src/styles.css`
  - Component templates and SVG styles across `src/app/features/`
- **Exact Changes**:
  - Inject `ThemeService` (`pwa-ui-core/services`) in `HeaderComponent` and add a theme toggle button in `<pwa-header>` `[header-actions]` slot.
  - Remove hardcoded `color-scheme: light` in `src/styles.css` and hardcoded light utility classes (`bg-slate-50 text-slate-900`) on `<body>` in `src/index.html`.
  - Migrate hardcoded light-only palette classes (`bg-white`, `bg-slate-50`, `text-slate-900`, `border-slate-200`, semantic tinted boxes, and SVG chart grid lines/labels) to `pwa-ui-core` adaptive CSS custom properties (`--pwa-bg-canvas`, `--pwa-bg-card`, `--pwa-bg-subtle`, `--pwa-bg-input`, `--pwa-text-primary`, `--pwa-text-secondary`, `--pwa-border`, status soft tokens, `light-dark()`).
- **Verification**:
  - Run `pnpm test --watch=false` and `pnpm build`.

---

### Phase 5 — New Build Taxation (`IVA 10% + AJD 0.75%`) & Monthly Fixed Housing Expenses

- **Objective**: Support New Build purchase taxation (`IVA` + purchase-deed `AJD`) alongside Resale (`ITP`), and add recurring monthly housing ownership expenses.
- **Files Touched**:
  - `src/app/core/models/mortgage-inputs.model.ts`
  - `src/app/core/models/mortgage-results.model.ts`
  - `src/app/core/services/mortgage-calculator.service.ts` & `mortgage-calculator.service.spec.ts`
  - `src/app/features/forms/expenses-form/expenses-form.component.ts` & `.html`
  - `src/app/features/results/capital-breakdown/capital-breakdown.component.html`
  - `src/app/features/results/kpi-cards/kpi-cards.component.html`
  - `src/app/features/results/risk-assessment/risk-assessment.component.html`
- **Exact Changes**:
  - Extend `MortgageInputs` & `DEFAULT_MORTGAGE_INPUTS` (preserving backwards compatibility with saved scenarios in `localStorage`):
    - `propertyTaxRegime: 'resale' | 'new_build'` (default `'resale'`)
    - `newBuildVatRate: number` (default `10.0`)
    - `newBuildAjdRate: number` (default `0.75`)
    - `communityFeeMonthly: number` (default `0`)
    - `ibiAnnual: number` (default `0`)
    - `homeInsuranceAnnual: number` (default `0`)
    - `lifeInsuranceAnnual: number` (default `0`)
  - Extend `MortgageResults` and `MortgageCalculatorService`:
    - Compute purchase tax amounts by regime (`resale` -> `itpAmount`, `0` VAT/AJD; `new_build` -> `newBuildVatAmount` + `newBuildAjdAmount`, `0` ITP).
    - Compute `monthlyFixedHousingExpenses` (`communityFeeMonthly + (ibiAnnual + homeInsuranceAnnual + lifeInsuranceAnnual) / 12`), `totalMonthlyHousingOutlay` (`monthlyPayment + monthlyFixedHousingExpenses`), and `totalHousingEffortRatio` (`(totalMonthlyHousingOutlay / monthlyNetIncome) * 100`, plus net disposable income after fixed housing expenses).
  - Update `ExpensesFormComponent` (regime switch Segunda Mano vs. Obra Nueva + clean section for fixed recurring housing expenses; optionally offer/auto-set renovation quality to `'none'` when switching to Obra Nueva), `CapitalBreakdownComponent` (dynamic tax breakdown lines), `KpiCardsComponent`, and `RiskAssessmentComponent`.
  - Add unit tests in `mortgage-calculator.service.spec.ts` covering resale (`ITP`), new build (`10% IVA + 0.75% AJD`), and recurring monthly expenses.
- **Verification**:
  - Run `pnpm test --watch=false` and `pnpm build`.

---

### Phase 6 — Interactive Tooltip on Historical Price Chart (`€/m²`)

- **Objective**: Display exact prices and negotiation spread when hovering, tapping, or focusing any quarter on the Market Observatory SVG chart.
- **Files Touched**:
  - `src/app/features/market/market-observatory/market-observatory.component.ts`
  - `src/app/features/market/market-observatory/market-observatory.component.html`
- **Exact Changes**:
  - Enrich `chartPoints` in `MarketObservatoryComponent` with `askingPricePerM2`, `realPricePerM2`, `negotiationSpreadPercent`, `discountPerM2`, `daysOnMarket`, and `transactionsCount`.
  - Add `hoveredPoint = signal<MarketChartPoint | null>(null)` with vertical transparent `<rect>` hit-areas per quarter (supporting mouse hover, touch tap, and keyboard focus `tabindex="0"`), vertical dashed guide line, enlarged active data dots, and a boundary-aware floating tooltip card displaying period, Asking Price (`€/m²`), Real Notarized Price (`€/m²`), and Negotiation Discount (`%` and `€/m²`).
- **Verification**:
  - Run `pnpm test --watch=false` and `pnpm build`.

---

### Phase 7 — Security, Privacy & CI/CD Hardening

- **Objective**: Harden client-side deserialization, add Content Security Policy, improve local privacy controls, and lock down CI/CD workflows.
- **Files Touched**:
  - `src/app/core/services/scenario.service.ts`
  - `src/app/features/scenarios/scenario-manager/scenario-manager.component.ts` & `.html`
  - `src/app/core/services/market-data.service.ts`
  - `src/index.html`
  - `scripts/update-market-data.ts`
  - `.github/workflows/deploy.yml` & `.github/workflows/update-market-data.yml`
- **Exact Changes**:
  - Sanitize and validate imported JSON & `localStorage` payloads in `ScenarioService` / `ScenarioManagerComponent`: max file size `512 KB`, strip `__proto__`/`constructor`/`prototype`, coerce and clamp numeric ranges (e.g., `loanTermYears` in `[1, 50]`, finite non-negative numbers) to prevent client-side DoS in `generateAmortizationSchedule()`.
  - Add runtime type guard validation in `MarketDataService.fetchRemoteData()`.
  - Replace `Math.random()` ID generation in `ScenarioService` with `crypto.randomUUID()`.
  - Add a strict `<meta http-equiv="Content-Security-Policy" ...>` tag in `src/index.html` compatible with Angular 22 and GitHub Pages (avoiding `'unsafe-inline'` scripts by relying on `ThemeService` + CSS `light-dark()` or SHA-256 script hash).
  - Add a `"Borrar datos locales"` (clear local storage) action in the scenario settings menu.
  - Harden `scripts/update-market-data.ts` (`AbortSignal.timeout(10000)`, strict numeric bounds verification before writing JSON) and `.github/workflows/deploy.yml` & `update-market-data.yml` (pin GitHub Actions to full commit SHAs, pin `pwa-ui-core` tag/branch, validate JSON diff).
- **Verification**:
  - Run `pnpm test --watch=false` and `pnpm build`.

---

### Phase 8 — Showcase `README.md` Redesign (Inspired by `ances-tree` & `fret-tune`)

- **Objective**: Craft a polished, visual, portfolio-grade English `README.md` following the exact structure and visual quality of `../ances-tree/README.md` and `../fret-tune/README.md`.
- **Files Touched**:
  - `README.md`
  - `docs/assets/` (real light/dark hero screenshots, mobile + desktop mockup, and live-demo QR code captured once UI & Dark Mode are finalized)
- **Exact Changes**:
  - **Centered Hero Header (`<div align="center">`)**: App vector icon, sharp title & tagline (*100% local-first Spanish home purchase, French mortgage, Madrid taxation & renovation planner — No ads · No accounts · 100% Offline PWA*), prominent `for-the-badge` **Live Demo** button (`https://miguelrm90.github.io/spanish-mortgage-planner/`), and status badges (GitHub Actions Deploy, Angular 22, TypeScript `strict`, `pwa-ui-core`, Offline-First PWA, Passing Tests, No Tracking, MIT License).
  - **Theme-Aware Visual Showcase**: `<picture>` element switching automatically between `hero-dark.png` and `hero-light.png` via `(prefers-color-scheme)`, plus mobile + desktop side-by-side preview and collapsible `<details>` **Scan QR to open on your phone**.
  - **"Why Spanish Mortgage Planner?" Comparison Table**: Bank/portal lead-gen calculators vs. **Spanish Mortgage Planner** (100% local privacy, Resale `ITP` vs. New Build `IVA 10% + AJD 0.75%`, parametric renovation with `IVA 10% + ICIO 4%`, recurring monthly housing expenses, notarized vs. portal price observatory & Euribor stress testing).
  - **Features, Architecture & How It Works**: Clean Mermaid `flowchart LR` diagram (BCE/INE/Madrid Open Data monthly ETL + `ngsw` offline cache + Angular 22 Signals/`OnPush`/zoneless domain engine + `pwa-ui-core`), subsystem responsibility table, and collapsible `<details>` source directory tree + links to `docs/guia-compra-guindalera.md`.
  - **Try It in One Click, Privacy Guarantee, Local Development (`../pwa-ui-core` side-by-side clone instructions & `pnpm` scripts table) & MIT License**.
- **Verification**:
  - Verify all relative links, badge URLs, Mermaid diagram syntax, and image paths in `README.md`.
