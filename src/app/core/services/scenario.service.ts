import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { MortgageInputs, DEFAULT_MORTGAGE_INPUTS } from '../models/mortgage-inputs.model';
import { Scenario } from '../models/scenario.model';
import { MortgageCalculatorService } from './mortgage-calculator.service';

const STORAGE_KEY_SCENARIOS = 'smp_scenarios_v1';
const STORAGE_KEY_ACTIVE_ID = 'smp_active_id_v1';

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

@Injectable({
  providedIn: 'root',
})
export class ScenarioService {
  private readonly calculator = inject(MortgageCalculatorService);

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
      const parsed: unknown = JSON.parse(jsonStr);
      if (isPlainRecord(parsed) && Array.isArray(parsed['scenarios']) && parsed['scenarios'].length > 0) {
        const validatedScenarios: Scenario[] = parsed['scenarios'].map((item: unknown, index: number) =>
          this.normalizeScenario(item, `Piso importado ${index + 1}`)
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
          const parsed: unknown = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed.map((item: unknown, index: number) =>
              this.normalizeScenario(item, `Piso ${index + 1}`)
            );
          }
        }
      }
    } catch (e) {
      console.warn('Failed reading scenarios from LocalStorage, loading defaults:', e);
    }
    return this.getDefaultSeedScenarios();
  }

  private normalizeScenario(raw: unknown, fallbackName: string): Scenario {
    const record = isPlainRecord(raw) ? raw : {};
    const rawId = record['id'];
    const rawName = record['name'];
    const rawNotes = record['notes'];
    const rawCreatedAt = record['createdAt'];
    const rawInputs = isPlainRecord(record['inputs']) ? (record['inputs'] as Partial<MortgageInputs>) : {};

    return {
      id: typeof rawId === 'string' && rawId.trim() ? rawId : this.generateId(),
      name: typeof rawName === 'string' && rawName.trim() ? rawName : fallbackName,
      notes: typeof rawNotes === 'string' ? rawNotes : undefined,
      createdAt: typeof rawCreatedAt === 'number' && Number.isFinite(rawCreatedAt) ? rawCreatedAt : Date.now(),
      updatedAt: Date.now(),
      inputs: {
        ...DEFAULT_MORTGAGE_INPUTS,
        ...rawInputs,
        builtSquareMeters: rawInputs.builtSquareMeters ?? 120,
        propertyTaxRegime: rawInputs.propertyTaxRegime === 'new_build' ? 'new_build' : 'resale',
        newBuildVatRate:
          typeof rawInputs.newBuildVatRate === 'number' && Number.isFinite(rawInputs.newBuildVatRate)
            ? Math.max(0, rawInputs.newBuildVatRate)
            : DEFAULT_MORTGAGE_INPUTS.newBuildVatRate,
        newBuildAjdRate:
          typeof rawInputs.newBuildAjdRate === 'number' && Number.isFinite(rawInputs.newBuildAjdRate)
            ? Math.max(0, rawInputs.newBuildAjdRate)
            : DEFAULT_MORTGAGE_INPUTS.newBuildAjdRate,
        communityFeeMonthly:
          typeof rawInputs.communityFeeMonthly === 'number' && Number.isFinite(rawInputs.communityFeeMonthly)
            ? Math.max(0, rawInputs.communityFeeMonthly)
            : 0,
        ibiAnnual:
          typeof rawInputs.ibiAnnual === 'number' && Number.isFinite(rawInputs.ibiAnnual)
            ? Math.max(0, rawInputs.ibiAnnual)
            : 0,
        homeInsuranceAnnual:
          typeof rawInputs.homeInsuranceAnnual === 'number' && Number.isFinite(rawInputs.homeInsuranceAnnual)
            ? Math.max(0, rawInputs.homeInsuranceAnnual)
            : 0,
        lifeInsuranceAnnual:
          typeof rawInputs.lifeInsuranceAnnual === 'number' && Number.isFinite(rawInputs.lifeInsuranceAnnual)
            ? Math.max(0, rawInputs.lifeInsuranceAnnual)
            : 0,
      },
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
    return 'sc_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now().toString(36);
  }
}

