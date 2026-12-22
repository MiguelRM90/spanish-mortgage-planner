<div align="center">

<img src="docs/assets/logo.svg" alt="Spanish Mortgage Planner" width="88" height="88" />

# Spanish Mortgage Planner

**100% local-first Spanish home purchase, French mortgage, Madrid taxation & renovation planner.**<br />
No ads · No accounts · No servers · **100% Offline PWA**

<p>
  <a href="https://miguelrm90.github.io/spanish-mortgage-planner/">
    <img src="https://img.shields.io/badge/Live%20Demo-Open%20App-4f46e5?style=for-the-badge&logo=githubpages&logoColor=white" alt="Open Live Demo" />
  </a>
</p>

<p>
  <a href="https://github.com/MiguelRM90/spanish-mortgage-planner/actions/workflows/deploy.yml">
    <img src="https://github.com/MiguelRM90/spanish-mortgage-planner/actions/workflows/deploy.yml/badge.svg" alt="Deploy to GitHub Pages" />
  </a>
  <img src="https://img.shields.io/badge/Angular-22.1-dd0031?style=flat-square&logo=angular&logoColor=white" alt="Angular 22.1" />
  <img src="https://img.shields.io/badge/TypeScript-6.0%20strict-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 6.0 strict" />
  <img src="https://img.shields.io/badge/UI-pwa--ui--core-4338ca?style=flat-square" alt="pwa-ui-core" />
  <img src="https://img.shields.io/badge/PWA-100%25%20Offline-10b981?style=flat-square&logo=pwa&logoColor=white" alt="100% Offline PWA" />
  <img src="https://img.shields.io/badge/Vitest-51%20tests-6e9f18?style=flat-square&logo=vitest&logoColor=white" alt="Vitest 51 unit tests" />
  <img src="https://img.shields.io/badge/Privacy-Zero%20Tracking-0f172a?style=flat-square" alt="Zero Tracking" />
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-64748b?style=flat-square" alt="MIT License" />
  </a>
</p>

<p>
  <a href="README.md">🇪🇸 Español</a> · <strong>🇬🇧 English</strong>
</p>

</div>

---

## Visual Showcase

Automatically adapts to your system's **Light** or **Dark** theme via `pwa-ui-core` `ThemeService` and native CSS `light-dark()` tokens.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/hero-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/hero-light.png" />
  <img src="docs/assets/hero-light.png" alt="Spanish Mortgage Planner Simulator dashboard showing live mortgage KPIs, liquidity balance, and equity projection" width="100%" />
</picture>

### La Guindalera Purchase Wizard (Asking vs. Negotiated Summary + Mobile Step-by-Step)

Desktop **La Guindalera Purchase Wizard** comparing minimum cash and net household income required at **listing price** vs. **average neighborhood negotiation discount (`-8.57%`)** using official ECB MIR bank rates, paired with the mobile built/usable (`×1.18`) surface step.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/wizard-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/wizard-light.png" />
  <img src="docs/assets/wizard-light.png" alt="La Guindalera Purchase Wizard comparing minimum required cash at listing price versus negotiated price alongside the mobile step-by-step view" width="100%" />
</picture>

### Market Observatory (Interactive `€/m²` Chart) + Mobile-First PWA

Desktop **La Guindalera Market Observatory** with interactive hover/tap/keyboard price spread tooltips paired with the **mobile simulator** and its live sticky bottom summary bar (`< lg`).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/mobile-desktop-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/mobile-desktop-light.png" />
  <img src="docs/assets/mobile-desktop-light.png" alt="La Guindalera Market Observatory interactive SVG chart alongside mobile simulator with sticky live summary bar" width="100%" />
</picture>

<details>
<summary><strong>📱 Scan QR to open the Live Demo on your phone</strong></summary>

<div align="center">

<br />

<img src="docs/assets/qr-live-demo.png" alt="QR code for Spanish Mortgage Planner Live Demo" width="220" height="220" />

<br />

**[https://miguelrm90.github.io/spanish-mortgage-planner/](https://miguelrm90.github.io/spanish-mortgage-planner/)**

</div>

- **iOS (Safari)**: Open the link → tap **Share** → **Add to Home Screen**.
- **Android (Chrome)**: Open the link → tap **Install App** (or the browser menu → **Install app**).
- Once installed, the Service Worker caches the app shell and market dataset for full offline use.

</details>

---

## Why Spanish Mortgage Planner?

Generic mortgage calculators ignore Spanish purchase taxes, renovation levies, recurring ownership costs, and the gap between portal asking prices and notarized deed prices. Most bank calculators also ask for your email or phone number to generate leads.

| Capability | Bank & Portal Calculators | **Spanish Mortgage Planner** |
| :--- | :--- | :--- |
| **Privacy & Data Ownership** | Lead-gen forms, cookies, analytics | **100% `localStorage`**, zero telemetry, strict CSP, one-click local wipe |
| **Madrid Purchase Taxation** | Flat "approx. 10% expenses" | **Resale `ITP` (`6%` / `4%`, `0%` buyer `AJD`)** per Art. 31.2 TRLITPAJD & Ley 5/2019 LCCI, or **New Build `IVA` (`10%`) + `AJD` (`0.75%` / `0.40%`)** |
| **Renovation & Municipal Taxes** | Not supported | **Parametric 10-trade engine** (`850 / 1,100 / 1,350 €/m²` or custom) + `10%` reduced `IVA` + `4%` Madrid `ICIO`, dual cash vs. mortgage financing, equity projection |
| **True Monthly Housing Effort** | Mortgage payment only | French payment **+ prorated `communityFeeMonthly`, `ibiAnnual`, `homeInsuranceAnnual`, `lifeInsuranceAnnual`** vs. Banco de España `35%` net-income rule |
| **Real vs. Asking Market Data** | Portal averages only | **Barrio 04.4 La Guindalera (`28028`)** quarterly deed vs. portal series (`2022–2026`), smart counter-offer & tax-savings calculator, 12M Euribor stress test (`1.75% / 2.20% / 3.65%`) |
| **Quick Guided Wizard** | Dense forms upfront | **Step-by-step La Guindalera wizard** (4 questions): converts built/usable `m²` (`×1.18`), applies ECB MIR average bank mortgage TIN, compares asking vs. negotiated price, and creates a new Simulator scenario |
| **Offline & Mobile Ergonomics** | Desktop forms, slow on mobile | **Zoneless Angular 22 PWA**, sticky `< lg` live summary bar, `≥ 44px` touch targets, `inputmode` numeric/decimal keyboards, adaptive Light/Dark mode |

---

## Core Capabilities & Financial Model

### 1. French Amortization Engine
Every scenario computes exact monthly installments, total interest paid, and a complete amortization schedule using the French constant-payment system:

$$M = P \cdot \frac{r(1 + r)^n}{(1 + r)^n - 1}$$

where $P$ is total financed capital (property loan + optionally financed renovation share), $r = \frac{\text{TIN}}{12 \cdot 100}$, and $n = \text{term in months}$.

### 2. Comunidad de Madrid Taxation Regimes
- **Resale (`resale`)**: `ITP` (`6.0%` general, `4.0%` reduced) with **0% variable `AJD`** on the purchase deed (legally incompatible with `ITP` under Art. 31.2 RDL 1/1993 TRLITPAJD; mortgage deed `AJD` is paid by the lender under RD-ley 17/2018 & Ley 5/2019 LCCI).
- **New Build (`new_build`)**: `IVA` (`10.0%` default, editable) **plus** purchase-deed `AJD` (`0.75%` general / `0.40%` reduced, editable).
- Closing costs: Notary, Land Registry, administrative agency (`gestoría`), and official ECO-compliant appraisal.

### 3. Parametric Renovation & Equity Projection
- Flexible floor area (`m²`) with market unit tiers (`850 €/m²` Basic, `1,100 €/m²` Comfort, `1,350 €/m²` High-End, or custom `€/m²`) broken down across 10 construction trades.
- Automatically applies Madrid's **10% reduced `IVA`** (primary residence renovation, Ley 37/1992) and **4% municipal `ICIO`**.
- Compares **100% cash renovation** vs. **Purchase + Renovation mortgage** financing and projects post-renovation market value and latent net equity.

### 4. Recurring Monthly Ownership Outlay & Risk Diagnostics
- Adds prorated monthly community fees, annual `IBI`, home insurance, and life insurance to show **Total Monthly Housing Outlay**, total effort ratio, and net disposable household income.
- Benchmarks both mortgage-only and total housing effort against the **35% Banco de España** guideline alongside initial cash surplus/deficit checks.

### 5. La Guindalera Market Observatory & Euribor Stress Test
- Interactive SVG quarterly chart comparing **asking prices (`€/m²`)** vs. **notarized deed prices (`€/m²`)** with mouse hover, touch tap, and keyboard navigation (`tabindex="0"` + Arrow keys).
- **Smart Counter-Offer Calculator**: computes recommended offer price, cash discount, and tax savings synchronized to the active scenario's effective purchase tax rate (`ITP` or `IVA + AJD`), with one-click application to the simulator.
- **Euribor 12M Radar**: stress-tests the active scenario's payment under Optimistic (`1.75%`), Base (`2.20%`), and Pessimistic (`3.65%`) interest rate scenarios using the shared French amortization engine.

### 6. La Guindalera Purchase Wizard
- Guided **4-step flow** (*listing price*, *built and/or usable area*, *renovation tier*, and *resale vs. new build*) with automatic `×1.18` conversion between usable and built `m²` whenever only one value is provided.
- Uses Spain's **official average new housing loan TIN** (ECB `MIR` series `M.ES.B.A2C.A.R.A.2250.EUR.N`) alongside `28028` notarized deed vs. portal asking prices.
- Side-by-side comparison of minimum cash required and recommended net household income (Banco de España `35%` rule) for both **asking** and **negotiated** prices, exporting either one as a new Simulator scenario.

### 7. Multi-Scenario Management
- Keep multiple property or rate simulations side by side using top scenario pills/tabs (`ScenarioManagerComponent`).
- Create, rename, duplicate, delete, reset defaults, wipe local storage, and export/import scenarios as sanitized JSON backups.

---

## Architecture & How It Works

```text
Code            public          (this repository)
Data            private         (100% localStorage on your device)
Runtime         Angular 22      (Zoneless, Signals, ChangeDetectionStrategy.OnPush)
Design System   pwa-ui-core     (Zero Tailwind — native CSS tokens & light-dark())
Backend         none            (Static GitHub Pages + monthly scheduled ETL)
```

```mermaid
flowchart LR
    subgraph Sources["Official Open Data Sources"]
        ECB["ECB REST API (Euribor 12M + MIR TIN)"]
        INE["INE API (Madrid IPV)"]
        MAD["Madrid Open Data (Barrio 04.4)"]
    end

    subgraph ETL["GitHub Actions (Monthly Cron)"]
        SCRIPT["scripts/update-market-data.ts"]
        DATA["public/data/guindalera-market-data.json"]
    end

    subgraph PWA["Client Browser (Zero-Backend PWA)"]
        SW["ngsw Service Worker (freshness 3s / 30d)"]
        CORE["Angular 22 Signals Engine (strict TS)"]
        UI["pwa-ui-core Adaptive UI (Light / Dark)"]
        STORE["localStorage (Sanitized JSON)"]
    end

    ECB --> SCRIPT
    INE --> SCRIPT
    MAD --> SCRIPT
    SCRIPT --> DATA
    DATA --> SW
    SW --> CORE
    CORE --> UI
    CORE <--> STORE
```

### Subsystem Responsibilities

| Path | Responsibility |
| :--- | :--- |
| `src/app/core/models/` | Strict TypeScript domain interfaces (`MortgageInputs`, `MortgageResults`, `RenovationInputs`, `Scenario`, `MarketData`). |
| `src/app/core/services/` | Stateless calculation engines (`MortgageCalculatorService`, `RenovationCalculatorService`), `MarketDataService` (with runtime validation), and `ScenarioService` (sanitized persistence & `crypto.randomUUID()`). |
| `src/app/features/forms/` | Collapsible mobile-first input cards for property/financing, taxation & recurring expenses, renovation, and household capacity. |
| `src/app/features/results/` | Live KPI cards, equity projection, risk gauge, capital breakdown, and French amortization schedule table. |
| `src/app/features/market/` | `MarketObservatoryComponent` with interactive SVG price spread chart, smart counter-offer engine, and Euribor stress tests. |
| `src/app/features/wizard/` | `GuindaleraWizardComponent` with 4-step guided flow, built/usable `m²` conversion (`1.18`), asking vs. negotiated comparison, and Simulator scenario export. |
| `src/app/features/scenarios/` | `ScenarioManagerComponent` tabs, rename/duplicate/delete modal flows, JSON backup export/import, and local wipe controls. |
| `src/app/shared/` | `HeaderComponent` (integrating `ThemeService`), `NumericSliderInputComponent`, `StatusBadgeComponent`, and `CurrencyFormatPipe`. |
| `scripts/update-market-data.ts` | Timeout-protected (`10s`) Node 22 ETL script with numeric bounds checks for automated monthly market updates. |

<details>
<summary><strong>Source Directory Tree</strong></summary>

```text
spanish-mortgage-planner/
├── .agents/
│   └── rules/
│       ├── domain-madrid-mortgage.md   # Financial, tax & market-data invariants
│       └── security-and-pwa.md         # CSP, JSON sanitization, offline PWA & CI rules
├── .github/workflows/
│   ├── deploy.yml                      # SHA-pinned build, test & GitHub Pages deploy
│   └── update-market-data.yml          # Monthly cron ETL + JSON diff schema guard
├── docs/
│   └── assets/                         # Logo, QR code & light/dark README screenshots
├── public/
│   ├── data/guindalera-market-data.json
│   ├── icons/                          # PWA icons (72–512 px)
│   └── manifest.webmanifest
├── scripts/
│   └── update-market-data.ts
├── src/
│   ├── index.html                      # Strict CSP, viewport-fit=cover, color-scheme
│   ├── styles.css                      # pwa-ui-core tokens + Indigo brand theme
│   └── app/
│       ├── app.config.ts               # Zoneless CD + Service Worker registration
│       ├── core/                       # Models & services (+ Vitest specs)
│       ├── features/                   # dashboard, forms, results, wizard, market, scenarios
│       └── shared/                     # Header, slider input, status badge, currency pipe
├── AGENTS.md                           # Project architecture & agent guidelines
├── ngsw-config.json                    # Freshness dataGroup for monthly market JSON
├── README.md                           # Primary documentation (Spanish)
├── README.en.md                        # Secondary documentation (English)
└── tsconfig.json                       # strict + strictTemplates
```

</details>

---

## Privacy & Security Hardening

- **Zero backend & zero tracking**: Every input and scenario stays inside your browser's `localStorage`. You can inspect or erase everything at any time via **Settings → Borrar datos locales**.
- **Strict Content Security Policy**: `script-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, and `referrer: no-referrer` enforced in `src/index.html` and verified in CI.
- **Safe deserialization**: JSON imports are capped at `512 KB`, strip `__proto__` / `constructor` / `prototype`, and validate/clamp numeric ranges (e.g., `loanTermYears` in `[1, 50]`) to prevent client-side DoS.
- **Runtime market data guard**: `MarketDataService` validates remote JSON structure before updating signals, falling back cleanly to cached offline data.
- **Supply-chain hardening**: GitHub Actions workflows pin actions to full commit SHAs, pin `pwa-ui-core` to a commit SHA during CI builds, and validate market JSON diffs before committing.

---

## Try It & Local Development

- **One-click Live Demo**: [https://miguelrm90.github.io/spanish-mortgage-planner/](https://miguelrm90.github.io/spanish-mortgage-planner/)

### Running Locally

`package.json` links the shared local design system `"pwa-ui-core": "file:../pwa-ui-core"`, so clone both repositories side by side:

```bash
# 1. Clone both repositories into the same parent folder
git clone https://github.com/MiguelRM90/pwa-ui-core.git
git clone https://github.com/MiguelRM90/spanish-mortgage-planner.git

# 2. Install dependencies and start the dev server
cd spanish-mortgage-planner
pnpm install
pnpm start
```

Open `http://localhost:4200/` in your browser.

### Available `pnpm` Scripts

| Command | Description |
| :--- | :--- |
| `pnpm start` | Start Angular dev server at `http://localhost:4200/` |
| `pnpm test --watch=false` | Run the Vitest unit test suite once |
| `pnpm build` | Build production bundle into `dist/spanish-mortgage-planner` |
| `pnpm run build:gh-pages` | Build with `--base-href /spanish-mortgage-planner/` |
| `pnpm run update-data` | Sync latest 12M Euribor & public indices via ETL script |
| `pnpm run add-quarter` | Interactively append a new quarterly La Guindalera price point |

---

## License

MIT License — see [LICENSE](LICENSE) for details.
