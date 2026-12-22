---
trigger: always_on
---

# Security, Privacy, Offline PWA & CI/CD Rules

Maintain these security, privacy, mobile ergonomics, and supply-chain hardening invariants across all changes.

## 1. Local-First Privacy & Repository Hygiene

- Zero backend, zero analytics/telemetry, zero cookies, and no runtime third-party requests from the client browser.
- User scenarios persist exclusively in `localStorage` under `smp_scenarios_v1`, `smp_active_id_v1`, and `pwa_ui_theme`.
- Generate scenario IDs with `crypto.randomUUID()` (`sc_${crypto.randomUUID()}`).
- Preserve full local erasure via `ScenarioService.clearLocalData()`.
- Never commit machine-local filesystem paths, OS usernames, tokens, or private URLs into tracked files.

## 2. Content Security Policy (CSP) & HTML Hardening

- Preserve the strict `<meta http-equiv="Content-Security-Policy" ...>` in `src/index.html`:
  - `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self';`
- Keep `<meta name="referrer" content="no-referrer" />`.
- Never introduce external CDNs, remote scripts, or inline event handlers (`onload=`, `onclick=`). `.github/workflows/deploy.yml` explicitly asserts CSP presence and the absence of `onload=` in the built `index.html`.

## 3. Safe JSON Import & Storage Deserialization (`ScenarioService`)

- Enforce `MAX_SCENARIO_IMPORT_BYTES` (`512 * 1024`) before `JSON.parse` and `MAX_SCENARIOS_COUNT` (`50`).
- Strip `__proto__`, `constructor`, and `prototype` keys inside the JSON reviver to prevent prototype pollution.
- Coerce and clamp every imported or stored numeric and string field (e.g., `loanTermYears` in `[1, 50]`, finite non-negative amounts, bounded string lengths) before writing to Signals.

## 4. Offline PWA Strategy & Mobile Ergonomics

- `ngsw-config.json` must prefetch the app shell (`app` assetGroup) and serve `/data/guindalera-market-data.json` via a `freshness` `dataGroup` (`timeout: "3s"`, `maxAge: "30d"`, `maxSize: 5`), gracefully falling back to `FALLBACK_REPORT` when offline or invalid.
- Maintain mobile-first ergonomics: `viewport-fit=cover`, `env(safe-area-inset-*)` spacing, `>= 44px` interactive touch targets, numeric/decimal `inputmode` attributes, keyboard-accessible interactive charts (`tabindex="0"` + Arrow keys), and adaptive Light/Dark support via `pwa-ui-core` `ThemeService` and CSS `light-dark()`.

## 5. CI/CD Supply-Chain Security

- Pin all GitHub Actions in `.github/workflows/*.yml` to full 40-character commit SHAs with least-privilege `permissions`.
- Keep the `pwa-ui-core` checkout in `.github/workflows/deploy.yml` pinned to an explicit commit SHA.
- Keep the automated market-data workflow restricted to modifying only `public/data/guindalera-market-data.json`.
