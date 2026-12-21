import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { MortgageInputs, DEFAULT_MORTGAGE_INPUTS } from '../models/mortgage-inputs.model';
import {
  DEFAULT_RENOVATION_INPUTS,
  RenovationCategoryCosts,
  RenovationInputs,
  RenovationQuality,
} from '../models/renovation.model';
import { Scenario } from '../models/scenario.model';
import { MortgageCalculatorService } from './mortgage-calculator.service';

const STORAGE_KEY_SCENARIOS = 'smp_scenarios_v1';
const STORAGE_KEY_ACTIVE_ID = 'smp_active_id_v1';
const STORAGE_KEY_THEME = 'pwa_ui_theme';

export const MAX_SCENARIO_IMPORT_BYTES = 512 * 1024;
export const MAX_SCENARIOS_COUNT = 50;

const VALID_RENOVATION_QUALITIES = new Set<RenovationQuality>([
  'none',
  'basic',
  'medium',
  'high',
  'custom',
]);

const RENOVATION_CATEGORY_KEYS: ReadonlyArray<keyof RenovationCategoryCosts> = [
  'demolition',
  'masonryAndPlaster',
  'electrical',
  'plumbing',
  'hvac',
  'windows',
  'kitchen',
  'bathrooms',
  'flooring',
  'painting',
];

const DANGEROUS_JSON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function safeJsonParse(jsonStr: string): unknown {
  if (typeof jsonStr !== 'string' || jsonStr.length === 0) {
    return null;
  }
  const byteLength = new TextEncoder().encode(jsonStr).byteLength;
  if (byteLength > MAX_SCENARIO_IMPORT_BYTES) {
    return null;
  }
  return JSON.parse(jsonStr, (key: string, value: unknown) =>
    DANGEROUS_JSON_KEYS.has(key) ? undefined : value
  );
}

function coerceAndClampNumber(value: unknown, min: number, max: number, fallback: number): number {
  let num: number;
  if (typeof value === 'number') {
    num = value;
  } else if (typeof value === 'string' && value.trim() !== '') {
    num = Number(value);
  } else {
    return fallback;
  }

  if (!Number.isFinite(num)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, num));
}

function normalizeRenovationDetails(raw: unknown, fallbackSqm: number): RenovationInputs {
  const r = isPlainRecord(raw) ? raw : {};
  const rawQuality = r['quality'];
  const quality: RenovationQuality =
    typeof rawQuality === 'string' && VALID_RENOVATION_QUALITIES.has(rawQuality as RenovationQuality)
      ? (rawQuality as RenovationQuality)
      : DEFAULT_RENOVATION_INPUTS.quality;

  let customBreakdown: Partial<RenovationCategoryCosts> | undefined;
  if (isPlainRecord(r['customBreakdown'])) {
    const rawBreakdown = r['customBreakdown'];
    const normalizedBreakdown: Partial<RenovationCategoryCosts> = {};
    let hasAnyKey = false;
    for (const key of RENOVATION_CATEGORY_KEYS) {
      if (Object.prototype.hasOwnProperty.call(rawBreakdown, key)) {
        const coerced = coerceAndClampNumber(rawBreakdown[key], 0, 50_000_000, -1);
        if (coerced >= 0) {
          normalizedBreakdown[key] = coerced;
          hasAnyKey = true;
        }
      }
    }
    if (hasAnyKey) {
      customBreakdown = normalizedBreakdown;
    }
  }

  const normalized: RenovationInputs = {
    enabled: typeof r['enabled'] === 'boolean' ? r['enabled'] : DEFAULT_RENOVATION_INPUTS.enabled,
    squareMeters: Math.round(coerceAndClampNumber(r['squareMeters'], 1, 10_000, fallbackSqm)),
    quality,
    costPerSquareMeter: coerceAndClampNumber(
      r['costPerSquareMeter'],
      0,
      50_000,
      DEFAULT_RENOVATION_INPUTS.costPerSquareMeter
    ),
    vatRate: coerceAndClampNumber(r['vatRate'], 0, 100, DEFAULT_RENOVATION_INPUTS.vatRate),
    icioRate: coerceAndClampNumber(r['icioRate'], 0, 100, DEFAULT_RENOVATION_INPUTS.icioRate),
    financeRenovation:
      typeof r['financeRenovation'] === 'boolean'
        ? r['financeRenovation']
        : DEFAULT_RENOVATION_INPUTS.financeRenovation,
    renovationFinancingPercentage: coerceAndClampNumber(
      r['renovationFinancingPercentage'],
      0,
      100,
      DEFAULT_RENOVATION_INPUTS.renovationFinancingPercentage
    ),
    projectedMarketValuePerSqMeter: coerceAndClampNumber(
      r['projectedMarketValuePerSqMeter'],
      0,
      100_000,
      DEFAULT_RENOVATION_INPUTS.projectedMarketValuePerSqMeter
    ),
  };

  if (customBreakdown) {
    normalized.customBreakdown = customBreakdown;
  }

  return normalized;
}

@Injectable({
  providedIn: 'root',
})
export class ScenarioService {
  private readonly calculator = inject(MortgageCalculatorService);
  private suppressNextPersistence = false;

  public readonly scenarios = signal<Scenario[]>(this.loadInitialScenarios());
  public readonly activeScenarioId = signal<string>(this.loadInitialActiveId());

  public readonly activeScenario = computed<Scenario>(() => {
    const list = this.scenarios();
    const activeId = this.activeScenarioId();
    const found = list.find((s) => s.id === activeId);
    return found || list[0] || this.createDefaultScenario('Piso A');
  });

  public readonly activeResults = computed(() => {
    return this.calculator.calculate(this.activeScenario().inputs);
  });

  public readonly amortizationSchedule = computed(() => {
    return this.calculator.generateAmortizationSchedule(this.activeScenario().inputs);
  });

  public readonly yearlyAmortization = computed(() => {
    return this.calculator.generateYearlySummary(this.amortizationSchedule());
  });

  public readonly scenariosWithResults = computed(() => {
    return this.scenarios().map((s) => ({
      ...s,
      results: this.calculator.calculate(s.inputs),
    }));
  });

  constructor() {
    // Automatically persist to LocalStorage on changes
    effect(() => {
      const list = this.scenarios();
      const activeId = this.activeScenarioId();
      if (this.suppressNextPersistence) {
        this.suppressNextPersistence = false;
        this.removeStoredKeys();
        return;
      }
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.setItem(STORAGE_KEY_SCENARIOS, JSON.stringify(list));
          localStorage.setItem(STORAGE_KEY_ACTIVE_ID, activeId);
        }
      } catch (err) {
        console.warn('Unable to persist scenarios to LocalStorage:', err);
      }
    });
  }

  public updateActiveInputs(changes: Partial<MortgageInputs>): void {
    const activeId = this.activeScenarioId();
    this.scenarios.update((list) =>
      list.map((scenario) => {
        if (scenario.id === activeId) {
          return {
            ...scenario,
            updatedAt: Date.now(),
            inputs: {
              ...scenario.inputs,
              ...changes,
            },
          };
        }
        return scenario;
      })
    );
  }

  public selectScenario(id: string): void {
    if (this.scenarios().some((s) => s.id === id)) {
      this.activeScenarioId.set(id);
    }
  }

  public addScenario(name?: string, initialInputs?: MortgageInputs): Scenario {
    const newName = name?.trim() || `Piso ${String.fromCharCode(65 + this.scenarios().length)}`;
    const newScenario: Scenario = {
      id: this.generateId(),
      name: newName,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      inputs: initialInputs ? { ...initialInputs } : { ...this.activeScenario().inputs },
    };

    this.scenarios.update((list) => [...list, newScenario]);
    this.activeScenarioId.set(newScenario.id);
    return newScenario;
  }

  public duplicateScenario(id: string): Scenario | null {
    const target = this.scenarios().find((s) => s.id === id);
    if (!target) return null;

    const cloned: Scenario = {
      id: this.generateId(),
      name: `${target.name} (Copia)`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      inputs: { ...target.inputs },
    };

    this.scenarios.update((list) => [...list, cloned]);
    this.activeScenarioId.set(cloned.id);
    return cloned;
  }

  public renameScenario(id: string, newName: string): void {
    const cleanName = newName.trim();
    if (!cleanName) return;

    this.scenarios.update((list) =>
      list.map((s) => (s.id === id ? { ...s, name: cleanName, updatedAt: Date.now() } : s))
    );
  }

  public deleteScenario(id: string): void {
    const currentList = this.scenarios();
    if (currentList.length <= 1) {
      // Always maintain at least one scenario
      return;
    }

    const filtered = currentList.filter((s) => s.id !== id);
    this.scenarios.set(filtered);

    if (this.activeScenarioId() === id) {
      this.activeScenarioId.set(filtered[0].id);
    }
  }

  public resetAllToDefaults(): void {
    const defaultScenarios = this.getDefaultSeedScenarios();
    this.scenarios.set(defaultScenarios);
    this.activeScenarioId.set(defaultScenarios[0].id);
  }

  public clearLocalData(): void {
    this.suppressNextPersistence = true;
    this.removeStoredKeys();
    const defaultScenarios = this.getDefaultSeedScenarios();
    this.scenarios.set(defaultScenarios);
    this.activeScenarioId.set(defaultScenarios[0].id);
  }

  private removeStoredKeys(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.removeItem(STORAGE_KEY_SCENARIOS);
        localStorage.removeItem(STORAGE_KEY_ACTIVE_ID);
        localStorage.removeItem(STORAGE_KEY_THEME);
      }
    } catch {
      // Ignore storage errors
    }
  }

  public exportScenariosJson(): string {
    return JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        scenarios: this.scenarios(),
      },
      null,
      2
    );
  }

  public importScenariosJson(jsonStr: string): boolean {
    try {
      const parsed = safeJsonParse(jsonStr);
      if (
        isPlainRecord(parsed) &&
        Array.isArray(parsed['scenarios']) &&
        parsed['scenarios'].length > 0 &&
        parsed['scenarios'].length <= MAX_SCENARIOS_COUNT
      ) {
        const seenIds = new Set<string>();
        const validatedScenarios: Scenario[] = parsed['scenarios'].map((item: unknown, index: number) =>
          this.normalizeScenario(item, `Piso importado ${index + 1}`, seenIds)
        );

        this.scenarios.set(validatedScenarios);
        this.activeScenarioId.set(validatedScenarios[0].id);
        return true;
      }
    } catch (e) {
      console.error('Failed to import scenarios JSON:', e);
    }
    return false;
  }

  private loadInitialScenarios(): Scenario[] {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem(STORAGE_KEY_SCENARIOS);
        if (stored) {
          const parsed = safeJsonParse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const seenIds = new Set<string>();
            return parsed
              .slice(0, MAX_SCENARIOS_COUNT)
              .map((item: unknown, index: number) =>
                this.normalizeScenario(item, `Piso ${index + 1}`, seenIds)
              );
          }
        }
      }
    } catch (e) {
      console.warn('Failed reading scenarios from LocalStorage, loading defaults:', e);
    }
    return this.getDefaultSeedScenarios();
  }

  private normalizeScenario(raw: unknown, fallbackName: string, seenIds?: Set<string>): Scenario {
    const record = isPlainRecord(raw) ? raw : {};
    const rawId = record['id'];
    const rawName = record['name'];
    const rawNotes = record['notes'];
    const rawCreatedAt = record['createdAt'];
    const rawInputs = isPlainRecord(record['inputs']) ? record['inputs'] : {};

    let id =
      typeof rawId === 'string' && rawId.trim().length > 0 && rawId.trim().length <= 128
        ? rawId.trim()
        : this.generateId();
    if (seenIds) {
      if (seenIds.has(id)) {
        id = this.generateId();
      }
      seenIds.add(id);
    }

    const name =
      typeof rawName === 'string' && rawName.trim().length > 0
        ? rawName.trim().slice(0, 120)
        : fallbackName;
    const notes = typeof rawNotes === 'string' ? rawNotes.slice(0, 2_000) : undefined;
    const createdAt =
      typeof rawCreatedAt === 'number' && Number.isFinite(rawCreatedAt) && rawCreatedAt > 0
        ? rawCreatedAt
        : Date.now();

    const builtSquareMeters = Math.round(
      coerceAndClampNumber(rawInputs['builtSquareMeters'], 1, 10_000, 120)
    );

    const hasRenovationDetails = isPlainRecord(rawInputs['renovationDetails']);
    const renovationDetails = hasRenovationDetails
      ? normalizeRenovationDetails(rawInputs['renovationDetails'], builtSquareMeters)
      : rawInputs['renovationBudget'] !== undefined
        ? undefined
        : { ...DEFAULT_RENOVATION_INPUTS };

    const inputs: MortgageInputs = {
      purchasePrice: coerceAndClampNumber(
        rawInputs['purchasePrice'],
        0,
        100_000_000,
        DEFAULT_MORTGAGE_INPUTS.purchasePrice
      ),
      financingPercentage: coerceAndClampNumber(
        rawInputs['financingPercentage'],
        0,
        100,
        DEFAULT_MORTGAGE_INPUTS.financingPercentage
      ),
      loanTermYears: Math.round(
        coerceAndClampNumber(rawInputs['loanTermYears'], 1, 50, DEFAULT_MORTGAGE_INPUTS.loanTermYears)
      ),
      interestRateTin: coerceAndClampNumber(
        rawInputs['interestRateTin'],
        0,
        100,
        DEFAULT_MORTGAGE_INPUTS.interestRateTin
      ),
      builtSquareMeters,
      propertyTaxRegime: rawInputs['propertyTaxRegime'] === 'new_build' ? 'new_build' : 'resale',
      itpRate: coerceAndClampNumber(rawInputs['itpRate'], 0, 100, DEFAULT_MORTGAGE_INPUTS.itpRate),
      newBuildVatRate: coerceAndClampNumber(
        rawInputs['newBuildVatRate'],
        0,
        100,
        DEFAULT_MORTGAGE_INPUTS.newBuildVatRate
      ),
      newBuildAjdRate: coerceAndClampNumber(
        rawInputs['newBuildAjdRate'],
        0,
        100,
        DEFAULT_MORTGAGE_INPUTS.newBuildAjdRate
      ),
      notaryFee: coerceAndClampNumber(
        rawInputs['notaryFee'],
        0,
        1_000_000,
        DEFAULT_MORTGAGE_INPUTS.notaryFee
      ),
      registryFee: coerceAndClampNumber(
        rawInputs['registryFee'],
        0,
        1_000_000,
        DEFAULT_MORTGAGE_INPUTS.registryFee
      ),
      managementFee: coerceAndClampNumber(
        rawInputs['managementFee'],
        0,
        1_000_000,
        DEFAULT_MORTGAGE_INPUTS.managementFee
      ),
      appraisalFee: coerceAndClampNumber(
        rawInputs['appraisalFee'],
        0,
        1_000_000,
        DEFAULT_MORTGAGE_INPUTS.appraisalFee
      ),
      renovationBudget: coerceAndClampNumber(
        rawInputs['renovationBudget'],
        0,
        50_000_000,
        DEFAULT_MORTGAGE_INPUTS.renovationBudget
      ),
      communityFeeMonthly: coerceAndClampNumber(rawInputs['communityFeeMonthly'], 0, 100_000, 0),
      ibiAnnual: coerceAndClampNumber(rawInputs['ibiAnnual'], 0, 1_000_000, 0),
      homeInsuranceAnnual: coerceAndClampNumber(rawInputs['homeInsuranceAnnual'], 0, 1_000_000, 0),
      lifeInsuranceAnnual: coerceAndClampNumber(rawInputs['lifeInsuranceAnnual'], 0, 1_000_000, 0),
      renovationDetails,
      financeRenovation:
        typeof rawInputs['financeRenovation'] === 'boolean'
          ? rawInputs['financeRenovation']
          : DEFAULT_MORTGAGE_INPUTS.financeRenovation,
      renovationFinancingPercentage: coerceAndClampNumber(
        rawInputs['renovationFinancingPercentage'],
        0,
        100,
        DEFAULT_MORTGAGE_INPUTS.renovationFinancingPercentage ?? 0
      ),
      projectedMarketValuePerSqMeter: coerceAndClampNumber(
        rawInputs['projectedMarketValuePerSqMeter'],
        0,
        100_000,
        DEFAULT_MORTGAGE_INPUTS.projectedMarketValuePerSqMeter ?? 7300
      ),
      availableSavings: coerceAndClampNumber(
        rawInputs['availableSavings'],
        0,
        100_000_000,
        DEFAULT_MORTGAGE_INPUTS.availableSavings
      ),
      annualNetIncome: coerceAndClampNumber(
        rawInputs['annualNetIncome'],
        0,
        100_000_000,
        DEFAULT_MORTGAGE_INPUTS.annualNetIncome
      ),
    };

    return {
      id,
      name,
      notes,
      createdAt,
      updatedAt: Date.now(),
      inputs,
    };
  }

  private loadInitialActiveId(): string {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const storedId = localStorage.getItem(STORAGE_KEY_ACTIVE_ID);
        if (storedId) {
          return storedId;
        }
      }
    } catch {
      // fallback
    }
    return 'scenario-seed-1';
  }

  private getDefaultSeedScenarios(): Scenario[] {
    const scenarioA: Scenario = {
      id: 'scenario-seed-1',
      name: 'Piso A (Guindalera - 120 m² reforma)',
      notes: 'Piso de 120 m² en La Guindalera para reformar a tu gusto (540k compra + reforma integral)',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      inputs: {
        ...DEFAULT_MORTGAGE_INPUTS,
        purchasePrice: 540000,
        builtSquareMeters: 120,
        availableSavings: 310000,
      },
    };

    const scenarioB: Scenario = {
      id: 'scenario-seed-2',
      name: 'Piso B (Guindalera - 95 m² reforma)',
      notes: 'Piso de 95 m² en La Guindalera con reforma media',
      createdAt: Date.now() + 1,
      updatedAt: Date.now() + 1,
      inputs: {
        ...DEFAULT_MORTGAGE_INPUTS,
        purchasePrice: 460000,
        builtSquareMeters: 95,
        availableSavings: 280000,
      },
    };

    return [scenarioA, scenarioB];
  }

  private createDefaultScenario(name: string): Scenario {
    return {
      id: this.generateId(),
      name,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      inputs: { ...DEFAULT_MORTGAGE_INPUTS },
    };
  }

  private generateId(): string {
    return `sc_${crypto.randomUUID()}`;
  }
}

