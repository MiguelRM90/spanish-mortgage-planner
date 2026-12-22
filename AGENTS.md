# AGENTS.md — Spanish Mortgage Planner

Instructions and architecture reference for AI coding agents and contributors working in this repository.

## Project Summary

**Spanish Mortgage Planner** is a 100% local-first, offline-capable Angular 22 Progressive Web App (PWA) for simulating Spanish residential property purchases with a focus on the **Comunidad de Madrid** (specifically Barrio 04.4 **La Guindalera**, Distrito 04 Salamanca, postal code `28028`). It combines a French mortgage amortization engine, Madrid purchase taxation (`ITP` vs. `IVA + AJD`), parametric 10-trade renovation budgeting (`IVA 10%` + `ICIO 4%`), recurring ownership costs, a step-by-step **La Guindalera Purchase Wizard**, a quarterly market observatory, 12M Euribor stress tests, and multi-scenario comparison persisted solely in `localStorage`.

## Technology Stack & Tooling

- **Framework**: Angular 22 (`@angular/build:application`), **zoneless** change detection, Angular Signals (`signal`, `computed`, `effect`, `input`, `output`), and `ChangeDetectionStrategy.OnPush`.
- **Language**: TypeScript `~6.0` with `strict: true` and `strictTemplates: true`. Never use `any`; prefer explicit interfaces, generics, discriminated unions, or `unknown` with type guards.
- **Package Manager**: **`pnpm`** (`pnpm@11.25.0`). Always use `pnpm` (`pnpm install`, `pnpm run <script>`, `pnpm add <pkg>`), never `npm` or `yarn`.
- **Design System**: Linked sibling library `"pwa-ui-core": "file:../pwa-ui-core"`. Zero Tailwind CSS — use semantic native CSS tokens and utilities from `@import "pwa-ui-core/styles";`, `light-dark()`, brand overrides (`--pwa-brand-500`, `--pwa-brand-600`) in `src/styles.css`, and standalone components/services from `pwa-ui-core/components` and `pwa-ui-core/services`.
- **Testing**: Vitest (`pnpm test --watch=false`).
- **ETL Runtime**: Node.js 22 with `--experimental-strip-types` for `scripts/update-market-data.ts`.

## Architecture & Coding Conventions

- **Language Policy**:
  - Code, identifiers, types, comments, tests, commit messages, `AGENTS.md`, `.agents/rules/*.md`, and `README.en.md` must be written in **English**.
  - User-facing PWA UI copy and the primary `README.md` are in **Spanish**. Keep `README.md` and `README.en.md` synchronized whenever features, scripts, or directory layout change.
- **Component Separation**: Always separate component logic (`.component.ts`), templates (`.component.html` via `templateUrl`), and styles (`.component.css` via `styleUrl`). Avoid inline templates.
- **Clean Code & SOLID**: Keep functions concise and cohesive, adhere to SOLID principles, and keep comments minimal (explain only complex domain formulas, legal/tax invariants, or non-obvious edge cases).
- **Directory Layout** (with barrel `index.ts` exports):
  - `src/app/core/models/`: Domain interfaces (`MortgageInputs`, `MortgageResults`, `RenovationInputs`, `Scenario`, `MarketData`).
  - `src/app/core/services/`: Stateless calculators (`MortgageCalculatorService`, `RenovationCalculatorService`), `MarketDataService` (with runtime JSON validation), and `ScenarioService` (sanitized `localStorage` persistence).
  - `src/app/features/`: Feature modules (`dashboard/`, `forms/`, `results/`, `wizard/`, `market/`, `scenarios/`).
  - `src/app/shared/`: Reusable UI components and `CurrencyFormatPipe`.
  - `scripts/update-market-data.ts`: Automated monthly market data ETL updating `public/data/guindalera-market-data.json` (12M Euribor + ECB MIR Spain average new housing loan TIN + public housing indices).

## Common Commands

| Command | Purpose |
| :--- | :--- |
| `pnpm start` | Start Angular dev server at `http://localhost:4200/` |
| `pnpm test --watch=false` | Run the Vitest unit test suite once |
| `pnpm build` | Build production bundle into `dist/spanish-mortgage-planner` |
| `pnpm run build:gh-pages` | Build with `--base-href /spanish-mortgage-planner/` |
| `pnpm run update-data` | Run the ETL script to sync latest 12M Euribor, ECB MIR bank mortgage TIN & public indices |
| `pnpm run add-quarter` | Interactively append a quarterly La Guindalera market data point |

## Mandatory Project Rules

Always follow the scoped invariant rules located under `.agents/rules/`:

- [`.agents/rules/domain-madrid-mortgage.md`](.agents/rules/domain-madrid-mortgage.md) — French amortization, Comunidad de Madrid tax regimes, renovation breakdown, affordability thresholds, and market ETL validation invariants.
- [`.agents/rules/security-and-pwa.md`](.agents/rules/security-and-pwa.md) — Local-first privacy, strict CSP, JSON import sanitization, offline PWA caching strategy, mobile ergonomics, and CI/CD supply-chain hardening.
