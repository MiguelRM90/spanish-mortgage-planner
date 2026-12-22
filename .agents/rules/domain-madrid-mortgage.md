---
trigger: always_on
---

# Domain Invariants: Spanish Mortgage, Madrid Taxation & Market Data

Preserve these exact financial, legal, and market-data invariants whenever modifying calculation services, models, forms, or the ETL pipeline.

## 1. French Amortization Engine (`MortgageCalculatorService`)

- Monthly rate: `r = max(0, interestRateTin) / 100 / 12`.
- Term in months: `n = Math.round(clamp(loanTermYears, 1, 50) * 12)`.
- Total financed principal: `P = loanCapital + financedRenovationAmount`.
- Zero-rate fallback: when `r === 0`, monthly payment equals `P / n`.
- Final-month precision: cap the final period's `principalPaid` to `remainingBalance` so every amortization schedule closes at exactly `0.00`.
- Currency rounding: round monetary outputs to 2 decimal places using `Math.round((value + Number.EPSILON) * 100) / 100`.

## 2. Comunidad de Madrid Purchase Tax Regimes (`PropertyTaxRegime`)

- **`resale` (Segunda mano)**:
  - Applies `ITP` (`6.0%` general, `4.0%` reduced).
  - Buyer purchase-deed variable `AJD` MUST remain strictly `0%` (`newBuildVatAmount = 0`, `newBuildAjdAmount = 0`). Under Art. 31.2 RDL 1/1993 TRLITPAJD, variable `AJD` is legally incompatible with `ITP`; mortgage-deed `AJD` is paid by the lender under RD-ley 17/2018 & Ley 5/2019 LCCI.
  - Note: in Madrid, `ITP` is assessed on `max(deedPrice, catastroReferenceValue)`.
- **`new_build` (Obra nueva)**:
  - Applies `IVA` (`10.0%` default, editable) **plus** buyer purchase-deed `AJD` (`0.75%` general / `0.40%` reduced, editable).
- `totalPurchaseExpenses` = `totalPurchaseTaxAmount + notaryFee + registryFee + managementFee + appraisalFee`.
- `effectivePurchaseTaxRate` = `isNewBuild ? newBuildVatRate + newBuildAjdRate : itpRate`.

## 3. Parametric Renovation & Equity (`RenovationCalculatorService`)

- Quality presets: `basic` (`850 €/m²`), `medium` (`1,100 €/m²`), `high` (`1,350 €/m²`), `custom`, or `none`.
- Default 10-trade breakdown ratios (must sum to `1.00`):
  - `demolition`: `0.08`, `masonryAndPlaster`: `0.15`, `electrical`: `0.10`, `plumbing`: `0.08`, `hvac`: `0.14`, `windows`: `0.12`, `kitchen`: `0.13`, `bathrooms`: `0.09`, `flooring`: `0.06`, `painting`: `0.05`.
- Taxes applied on `netBaseBudget`:
  - Reduced renovation `IVA`: `10.0%` (primary residence conditions, Ley 37/1992).
  - Municipal `ICIO` (Ayuntamiento de Madrid): `4.0%`.
- Financing split:
  - `financedRenovationAmount` is added to mortgage principal (`totalLoanCapital`).
  - `unfinancedRenovationAmount` is added to `downPayment + totalPurchaseExpenses` inside `totalInitialCapitalNeeded`.
- Latent net equity: `projectedMarketValue - (purchasePrice + totalPurchaseExpenses + totalRenovationCost)`.

## 4. Affordability & Liquidity Diagnostics

- `debtToIncomeRatio` = `(monthlyPayment / monthlyNetIncome) * 100`. Benchmarked against the **35% Banco de España** rule (`paymentDiagnosis`: `'APPROVED'` if `<= 35`, `'RISK'` if `> 35`).
- `monthlyFixedHousingExpenses` = `communityFeeMonthly + (ibiAnnual + homeInsuranceAnnual + lifeInsuranceAnnual) / 12`.
- `totalMonthlyHousingOutlay` = `monthlyPayment + monthlyFixedHousingExpenses`.
- `netDisposableIncome` = `monthlyNetIncome - totalMonthlyHousingOutlay`.
- `liquidityDiagnosis`: `'SUFFICIENT'` when `availableSavings >= totalInitialCapitalNeeded`, otherwise `'INSUFFICIENT'` with `unfundedInitialCashGap = abs(liquidityDifference)`.

## 5. La Guindalera (`28028`) Market Observatory & ETL

- Static dataset: `public/data/guindalera-market-data.json` (Barrio 04.4 La Guindalera, Distrito 04 Salamanca, postal code `28028`).
- Quarterly series tracks `realPricePerM2` (notarized deeds), `askingPricePerM2` (portals), `transactionsCount`, `daysOnMarket`, and `negotiationSpreadPercent`, alongside 12M Euribor rates (`currentMonthly`, `historicalAverage12m`, `forecastOptimistic`, `forecastBase`, `forecastPessimistic`).
- `MarketDataService.calculateRecommendedOffer` tax savings MUST stay synchronized with the active scenario's `effectivePurchaseTaxRate` (`ITP` or `IVA + AJD`).
- Whenever the market JSON schema changes, keep all three validators aligned:
  1. `scripts/update-market-data.ts` (`validateMarketReportPayload`, `10_000 ms` fetch timeout).
  2. `.github/workflows/update-market-data.yml` (schema check and `<= 80` changed lines guard).
  3. `src/app/core/services/market-data.service.ts` (`isValidMarketReport` and `FALLBACK_REPORT`).
