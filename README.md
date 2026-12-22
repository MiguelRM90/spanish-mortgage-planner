<div align="center">

<img src="docs/assets/logo.svg" alt="Spanish Mortgage Planner" width="88" height="88" />

# Spanish Mortgage Planner

**Planificador 100% local de compra de vivienda, hipoteca francesa, fiscalidad en Madrid y reforma integral.**<br />
Sin anuncios · Sin cuentas · Sin servidores · **PWA 100% Offline**

<p>
  <a href="https://miguelrm90.github.io/spanish-mortgage-planner/">
    <img src="https://img.shields.io/badge/Live%20Demo-Abrir%20App-4f46e5?style=for-the-badge&logo=githubpages&logoColor=white" alt="Abrir Live Demo" />
  </a>
</p>

<p>
  <a href="https://github.com/MiguelRM90/spanish-mortgage-planner/actions/workflows/deploy.yml">
    <img src="https://github.com/MiguelRM90/spanish-mortgage-planner/actions/workflows/deploy.yml/badge.svg" alt="Deploy to GitHub Pages" />
  </a>
  <img src="https://img.shields.io/badge/Angular-22.1-dd0031?style=flat-square&logo=angular&logoColor=white" alt="Angular 22.1" />
  <img src="https://img.shields.io/badge/TypeScript-6.0%20strict-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 6.0 strict" />
  <img src="https://img.shields.io/badge/UI-pwa--ui--core-4338ca?style=flat-square" alt="pwa-ui-core" />
  <img src="https://img.shields.io/badge/PWA-100%25%20Offline-10b981?style=flat-square&logo=pwa&logoColor=white" alt="PWA 100% Offline" />
  <img src="https://img.shields.io/badge/Vitest-51%20tests-6e9f18?style=flat-square&logo=vitest&logoColor=white" alt="Vitest 51 unit tests" />
  <img src="https://img.shields.io/badge/Privacidad-Cero%20Rastreo-0f172a?style=flat-square" alt="Cero Rastreo" />
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/Licencia-MIT-64748b?style=flat-square" alt="Licencia MIT" />
  </a>
</p>

<p>
  <strong>🇪🇸 Español</strong> · <a href="README.en.md">🇬🇧 Read in English</a>
</p>

</div>

---

## Demostración Visual

Se adapta automáticamente al tema **Claro** u **Oscuro** del sistema mediante `ThemeService` de `pwa-ui-core` y tokens nativos CSS `light-dark()`.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/hero-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/hero-light.png" />
  <img src="docs/assets/hero-light.png" alt="Panel del simulador Spanish Mortgage Planner mostrando KPIs hipotecarios en vivo, balance de liquidez y proyección de patrimonio" width="100%" />
</picture>

### Asistente de Compra en La Guindalera (Anuncio vs. Regateo + Paso a Paso Móvil)

**Asistente guiado de La Guindalera** comparando en escritorio el ahorro mínimo e ingresos requeridos al **precio del anuncio** frente al **regateo medio del barrio (`-8,57%`)** con el TIN medio oficial del BCE, junto al paso de superficie (`×1,18` construidos/útiles) en móvil.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/wizard-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/wizard-light.png" />
  <img src="docs/assets/wizard-light.png" alt="Asistente de compra en La Guindalera comparando capital mínimo con precio de anuncio frente a precio negociado junto a la vista móvil paso a paso" width="100%" />
</picture>

### Observatorio de Mercado (Gráfico interactivo `€/m²`) + PWA Mobile-First

**Observatorio de Mercado de La Guindalera** en escritorio con *tooltips* interactivos de brecha de precio (ratón, táctil y teclado), junto al **simulador móvil** con su barra inferior fija de resumen en vivo (`< lg`).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/mobile-desktop-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/mobile-desktop-light.png" />
  <img src="docs/assets/mobile-desktop-light.png" alt="Gráfico SVG interactivo del Observatorio de La Guindalera junto al simulador móvil con barra inferior de resumen" width="100%" />
</picture>

<details>
<summary><strong>📱 Escanea el QR para abrir la Live Demo en tu móvil</strong></summary>

<div align="center">

<br />

<img src="docs/assets/qr-live-demo.png" alt="Código QR de la Live Demo de Spanish Mortgage Planner" width="220" height="220" />

<br />

**[https://miguelrm90.github.io/spanish-mortgage-planner/](https://miguelrm90.github.io/spanish-mortgage-planner/)**

</div>

- **iOS (Safari)**: Abre el enlace → pulsa **Compartir** → **Añadir a pantalla de inicio**.
- **Android (Chrome)**: Abre el enlace → pulsa **Instalar aplicación** (o menú del navegador → **Instalar app**).
- Una vez instalada, el Service Worker almacena en caché la aplicación y el histórico de mercado para su uso completo sin conexión.

</details>

---

## ¿Por qué Spanish Mortgage Planner?

Las calculadoras hipotecarias genéricas ignoran los impuestos reales de compraventa en España, la fiscalidad de la reforma, los gastos recurrentes de propiedad y la diferencia entre precios de anuncio en portales y precios escriturados. Además, la mayoría de calculadoras bancarias solicitan correo o teléfono para captar *leads*.

| Capacidad | Calculadoras de Bancos y Portales | **Spanish Mortgage Planner** |
| :--- | :--- | :--- |
| **Privacidad y Datos** | Formularios de contacto, cookies, analítica | **100% `localStorage`**, cero telemetría, CSP estricta y borrado local en un clic |
| **Fiscalidad de Compra en Madrid** | Estimación plana de "aprox. 10% gastos" | **Segunda mano `ITP` (`6%` / `4%`, `0% AJD` comprador)** según Art. 31.2 TRLITPAJD y Ley 5/2019 LCCI, u **Obra nueva `IVA` (`10%`) + `AJD` (`0,75%` / `0,40%`)** |
| **Reforma e Impuestos Municipales** | No soportado | **Motor paramétrico de 10 gremios** (`850 / 1.100 / 1.350 €/m²` o personalizado) + `10% IVA` reducido + `4% ICIO` Madrid, doble financiación (efectivo vs. hipoteca) y proyección de *equity* |
| **Esfuerzo Mensual Real** | Solo cuota hipotecaria | Cuota francesa **+ `communityFeeMonthly`, `ibiAnnual`, `homeInsuranceAnnual` y `lifeInsuranceAnnual` prorrateados** frente al límite del `35%` del Banco de España |
| **Datos Reales vs. Anuncios** | Solo medias de portales | **Barrio 04.4 La Guindalera (`28028`)** serie trimestral escriturada vs. oferta (`2022–2026`), calculadora de contraoferta y ahorro fiscal, y test de estrés de Euríbor 12M (`1,75% / 2,20% / 3,65%`) |
| **Asistente Rápido Guiado** | Formularios complejos desde el inicio | **Asistente paso a paso para La Guindalera** (4 preguntas): estima construidos/útiles (`×1,18`), aplica el TIN bancario medio BCE MIR, compara anuncio vs. regateo medio y crea un nuevo escenario en el Simulador |
| **Ergonomía Offline y Móvil** | Formularios de escritorio lentos en móvil | **PWA Angular 22 sin Zone.js**, barra fija `< lg` con resumen en vivo, controles táctiles `≥ 44px`, teclados `inputmode` numéricos y modo Claro/Oscuro adaptativo |

---

## Capacidades Principales y Modelo Financiero

### 1. Motor de Amortización Francesa
Cada escenario calcula la cuota mensual exacta, los intereses totales y el cuadro de amortización completo mediante el sistema francés de cuota constante:

$$M = P \cdot \frac{r(1 + r)^n}{(1 + r)^n - 1}$$

donde $P$ es el capital total financiado (hipoteca del inmueble + parte financiada de la reforma), $r = \frac{\text{TIN}}{12 \cdot 100}$ y $n$ es el plazo en meses.

### 2. Regímenes Fiscales de la Comunidad de Madrid
- **Segunda mano (`resale`)**: `ITP` (`6,0%` general, `4,0%` reducido) con **0% de `AJD` variable** en la escritura de compraventa (legalmente incompatible con `ITP` según el Art. 31.2 del RDL 1/1993 TRLITPAJD; el `AJD` de la escritura de hipoteca lo abona el banco conforme al RD-ley 17/2018 y la Ley 5/2019 LCCI).
- **Obra nueva (`new_build`)**: `IVA` (`10,0%` por defecto, editable) **más** `AJD` de compraventa (`0,75%` general / `0,40%` reducido, editable).
- Gastos de cierre: Notaría, Registro de la Propiedad, gestoría y tasación oficial homologada ECO.

### 3. Reforma Paramétrica y Proyección de Patrimonio (*Equity*)
- Superficie configurable (`m²`) con calidades de mercado (`850 €/m²` Básica, `1.100 €/m²` Confort, `1.350 €/m²` Alta o precio personalizado `€/m²`) desglosadas en 10 partidas de obra.
- Aplica automáticamente en Madrid el **10% de `IVA` reducido** (reforma en vivienda habitual, Ley 37/1992) y el **4% de `ICIO` municipal**.
- Compara **reforma 100% con ahorro propio** frente a **hipoteca de Compra + Reforma**, proyectando el valor de mercado tras la reforma y el patrimonio neto latente (*equity*).

### 4. Gasto Mensual Recurrente y Diagnóstico de Riesgos
- Suma de forma prorrateada la cuota de comunidad, el `IBI` anual, el seguro de hogar y el seguro de vida para mostrar el **Gasto Mensual Total de Vivienda**, la ratio de esfuerzo total y la renta disponible neta del hogar.
- Evalúa tanto el esfuerzo hipotecario como el esfuerzo total frente a la recomendación del **35% del Banco de España**, junto al control de superávit o déficit de liquidez inicial.

### 5. Observatorio de Mercado de La Guindalera y Test de Estrés de Euríbor
- Gráfico SVG trimestral interactivo que compara **precio de oferta (`€/m²`)** frente a **precio escriturado real (`€/m²`)** con soporte para ratón, toque y teclado (`tabindex="0"` + flechas).
- **Calculadora de Contraoferta Inteligente**: estima el precio recomendado de oferta, el descuento en efectivo y el ahorro fiscal sincronizado con el tipo impositivo efectivo del escenario activo (`ITP` o `IVA + AJD`), con aplicación en un clic al simulador.
- **Radar de Euríbor 12M**: somete la cuota del escenario activo a pruebas de estrés bajo escenarios Optimista (`1,75%`), Base (`2,20%`) y Pesimista (`3,65%`) usando el mismo motor francés.

### 6. Asistente de Compra en La Guindalera (Wizard)
- Flujo guiado en **4 pasos** (*precio anuncio*, *superficie construida y/o útil*, *nivel de reforma* y *segunda mano u obra nueva*) con normalización automática `×1,18` entre `m²` útiles y construidos cuando solo se informa uno de ellos.
- Usa el **TIN medio oficial de nuevas hipotecas en España** (serie BCE `MIR` `M.ES.B.A2C.A.R.A.2250.EUR.N`) junto al precio real notarial vs. oferta de portales en `28028`.
- Compara el ahorro líquido mínimo e ingresos netos familiares recomendados (regla del `35%` BdE) tanto con el **precio del anuncio** como con el **precio negociado medio**, permitiendo crear un nuevo escenario en el Simulador con cualquiera de los dos.

### 7. Gestión Multi-Escenario
- Mantén múltiples simulaciones de pisos o tipos de interés en paralelo mediante pestañas superiores (`ScenarioManagerComponent`).
- Crea, renombra, duplica, elimina, restaura valores por defecto, borra el almacenamiento local y exporta o importa copias de seguridad en JSON sanitizado.

---

## Arquitectura y Funcionamiento

```text
Código          público         (este repositorio)
Datos           privados        (100% localStorage en tu dispositivo)
Runtime         Angular 22      (Zoneless, Signals, ChangeDetectionStrategy.OnPush)
Sistema UI      pwa-ui-core     (Sin Tailwind — tokens CSS nativos y light-dark())
Backend         ninguno         (GitHub Pages estático + ETL mensual programado)
```

```mermaid
flowchart LR
    subgraph Sources["Fuentes Oficiales de Datos Abiertos"]
        ECB["ECB REST API (Euríbor 12M + MIR TIN)"]
        INE["API INE (IPV Madrid)"]
        MAD["Datos Abiertos Madrid (Barrio 04.4)"]
    end

    subgraph ETL["GitHub Actions (Cron Mensual)"]
        SCRIPT["scripts/update-market-data.ts"]
        DATA["public/data/guindalera-market-data.json"]
    end

    subgraph PWA["Navegador del Cliente (PWA sin Backend)"]
        SW["ngsw Service Worker (freshness 3s / 30d)"]
        CORE["Motor Angular 22 Signals (TS estricto)"]
        UI["UI Adaptativa pwa-ui-core (Claro / Oscuro)"]
        STORE["localStorage (JSON Sanitizado)"]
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

### Responsabilidades por Subsistema

| Ruta | Responsabilidad |
| :--- | :--- |
| `src/app/core/models/` | Interfaces estrictas de dominio en TypeScript (`MortgageInputs`, `MortgageResults`, `RenovationInputs`, `Scenario`, `MarketData`). |
| `src/app/core/services/` | Motores de cálculo sin estado (`MortgageCalculatorService`, `RenovationCalculatorService`), `MarketDataService` (con validación en tiempo de ejecución) y `ScenarioService` (persistencia sanitizada y `crypto.randomUUID()`). |
| `src/app/features/forms/` | Tarjetas de entrada plegables *mobile-first* para inmueble/financiación, fiscalidad y gastos recurrentes, reforma y capacidad del hogar. |
| `src/app/features/results/` | Tarjetas KPI en vivo, proyección de patrimonio, indicador de riesgo, desglose de capital y tabla de amortización francesa. |
| `src/app/features/market/` | `MarketObservatoryComponent` con gráfico SVG interactivo de brecha de precios, motor de contraoferta y test de estrés de Euríbor. |
| `src/app/features/wizard/` | `GuindaleraWizardComponent` con flujo guiado de 4 pasos, conversión `m²` construidos/útiles (`1,18`), comparativa anuncio vs. regateo y creación de escenario en el Simulador. |
| `src/app/features/scenarios/` | Pestañas `ScenarioManagerComponent`, flujos modales para renombrar/duplicar/eliminar, exportación/importación JSON y borrado de datos locales. |
| `src/app/shared/` | `HeaderComponent` (integrado con `ThemeService`), `NumericSliderInputComponent`, `StatusBadgeComponent` y `CurrencyFormatPipe`. |
| `scripts/update-market-data.ts` | Script ETL para Node 22 con *timeout* de seguridad (`10s`) y validación de rangos numéricos para actualizaciones mensuales automáticas. |

<details>
<summary><strong>Árbol de Directorios</strong></summary>

```text
spanish-mortgage-planner/
├── .agents/
│   └── rules/
│       ├── domain-madrid-mortgage.md   # Invariantes financieros, fiscales y de datos
│       └── security-and-pwa.md         # Reglas de CSP, sanitización JSON, PWA y CI
├── .github/workflows/
│   ├── deploy.yml                      # Build, tests y despliegue en GitHub Pages (SHAs fijados)
│   └── update-market-data.yml          # Cron ETL mensual + guarda de esquema y diff JSON
├── docs/
│   └── assets/                         # Logo, QR y capturas claro/oscuro del README
├── public/
│   ├── data/guindalera-market-data.json
│   ├── icons/                          # Iconos PWA (72–512 px)
│   └── manifest.webmanifest
├── scripts/
│   └── update-market-data.ts
├── src/
│   ├── index.html                      # CSP estricta, viewport-fit=cover, color-scheme
│   ├── styles.css                      # Tokens pwa-ui-core + tema de marca Índigo
│   └── app/
│       ├── app.config.ts               # Detección sin Zone.js + registro de Service Worker
│       ├── core/                       # Modelos y servicios (+ tests Vitest)
│       ├── features/                   # dashboard, forms, results, wizard, market, scenarios
│       └── shared/                     # Header, slider numérico, badge y pipe de moneda
├── AGENTS.md                           # Arquitectura del proyecto y guía para agentes
├── ngsw-config.json                    # dataGroup freshness para JSON mensual de mercado
├── README.md                           # Documentación principal (Español)
├── README.en.md                        # Documentación secundaria (Inglés)
└── tsconfig.json                       # strict + strictTemplates
```

</details>

---

## Privacidad y Endurecimiento de Seguridad (*Security Hardening*)

- **Cero backend y cero rastreo**: Cada dato y escenario permanece en el `localStorage` de tu navegador. Puedes borrar todo en cualquier momento desde **Ajustes → Borrar datos locales**.
- **Content Security Policy estricta**: `script-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` y `referrer: no-referrer` aplicados en `src/index.html` y verificados en CI.
- **Deserialización segura**: Las importaciones JSON tienen un límite de `512 KB`, eliminan claves peligrosas (`__proto__`, `constructor`, `prototype`) y validan/acotan los rangos numéricos (por ejemplo, `loanTermYears` en `[1, 50]`) para evitar bloqueos en el cliente.
- **Guarda en tiempo de ejecución para datos de mercado**: `MarketDataService` valida la estructura del JSON remoto antes de actualizar los *signals*, manteniendo de forma segura el *fallback* sin conexión si algo falla.
- **Seguridad en cadena de suministro**: Los *workflows* de GitHub Actions fijan las acciones por SHA de commit completo, fijan `pwa-ui-core` a un commit SHA en CI y validan el *diff* del JSON de mercado antes de hacer *commit*.

---

## Pruébalo y Desarrollo Local

- **Live Demo en un clic**: [https://miguelrm90.github.io/spanish-mortgage-planner/](https://miguelrm90.github.io/spanish-mortgage-planner/)

### Ejecución en Local

`package.json` enlaza el sistema de diseño compartido local `"pwa-ui-core": "file:../pwa-ui-core"`, así que clona ambos repositorios en el mismo directorio padre:

```bash
# 1. Clona ambos repositorios en la misma carpeta padre
git clone https://github.com/MiguelRM90/pwa-ui-core.git
git clone https://github.com/MiguelRM90/spanish-mortgage-planner.git

# 2. Instala dependencias y arranca el servidor de desarrollo
cd spanish-mortgage-planner
pnpm install
pnpm start
```

Abre `http://localhost:4200/` en tu navegador.

### Scripts `pnpm` Disponibles

| Comando | Descripción |
| :--- | :--- |
| `pnpm start` | Inicia el servidor de desarrollo Angular en `http://localhost:4200/` |
| `pnpm test --watch=false` | Ejecuta una vez la suite de tests unitarios con Vitest |
| `pnpm build` | Compila el *bundle* de producción en `dist/spanish-mortgage-planner` |
| `pnpm run build:gh-pages` | Compila con `--base-href /spanish-mortgage-planner/` |
| `pnpm run update-data` | Sincroniza el último Euríbor 12M e índices públicos mediante el script ETL |
| `pnpm run add-quarter` | Añade de forma interactiva un nuevo punto trimestral de La Guindalera |

---

## Licencia

Licencia MIT — consulta [LICENSE](LICENSE) para más detalles.
