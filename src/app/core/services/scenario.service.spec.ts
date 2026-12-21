import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import {
  MAX_SCENARIO_IMPORT_BYTES,
  MAX_SCENARIOS_COUNT,
  ScenarioService,
} from './scenario.service';
import { DEFAULT_MORTGAGE_INPUTS } from '../models/mortgage-inputs.model';

describe('ScenarioService', () => {
  let service: ScenarioService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ScenarioService);
  });

  it('should initialize with two seed scenarios', () => {
    expect(service.scenarios().length).toBe(2);
    expect(service.activeScenarioId()).toBe('scenario-seed-1');
    expect(service.activeResults().loanCapital).toBeGreaterThan(0);
  });

  it('should add, duplicate, rename, and delete scenarios while keeping at least one', () => {
    const created = service.addScenario('Piso C');
    expect(service.scenarios().length).toBe(3);
    expect(service.activeScenarioId()).toBe(created.id);

    service.renameScenario(created.id, 'Piso C Renovado');
    expect(service.activeScenario().name).toBe('Piso C Renovado');

    const duplicated = service.duplicateScenario(created.id);
    expect(duplicated).not.toBeNull();
    expect(service.scenarios().length).toBe(4);
    expect(duplicated?.name).toBe('Piso C Renovado (Copia)');

    for (const scenario of [...service.scenarios()]) {
      service.deleteScenario(scenario.id);
    }
    expect(service.scenarios().length).toBe(1);
  });

  it('should import valid JSON scenarios and reject malformed payloads', () => {
    const validPayload = JSON.stringify({
      version: 1,
      scenarios: [
        {
          id: 'imported-1',
          name: 'Piso Importado',
          createdAt: 1700000000000,
          inputs: {
            ...DEFAULT_MORTGAGE_INPUTS,
            purchasePrice: 480000,
          },
        },
      ],
    });

    expect(service.importScenariosJson(validPayload)).toBe(true);
    expect(service.scenarios().length).toBe(1);
    expect(service.activeScenario().id).toBe('imported-1');
    expect(service.activeScenario().inputs.purchasePrice).toBe(480000);

    expect(service.importScenariosJson('not valid json')).toBe(false);
    expect(service.importScenariosJson(JSON.stringify({ scenarios: [] }))).toBe(false);
  });

  it('should reset all scenarios to defaults', () => {
    service.addScenario('Temporal');
    expect(service.scenarios().length).toBe(3);

    service.resetAllToDefaults();
    expect(service.scenarios().length).toBe(2);
    expect(service.activeScenarioId()).toBe('scenario-seed-1');
  });

  it('should backfill Phase 5 defaults when importing legacy scenarios without tax regime or fixed expenses', () => {
    const legacyPayload = JSON.stringify({
      version: 1,
      scenarios: [
        {
          id: 'legacy-1',
          name: 'Legacy Flat',
          createdAt: 1700000000000,
          inputs: {
            purchasePrice: 450000,
            financingPercentage: 80,
            loanTermYears: 30,
            interestRateTin: 2.5,
            itpRate: 6.0,
            notaryFee: 1000,
            registryFee: 500,
            managementFee: 400,
            appraisalFee: 600,
            renovationBudget: 0,
            availableSavings: 200000,
            annualNetIncome: 70000,
          },
        },
      ],
    });

    expect(service.importScenariosJson(legacyPayload)).toBe(true);
    const inputs = service.activeScenario().inputs;
    expect(inputs.propertyTaxRegime).toBe('resale');
    expect(inputs.newBuildVatRate).toBe(10.0);
    expect(inputs.newBuildAjdRate).toBe(0.75);
    expect(inputs.communityFeeMonthly).toBe(0);
    expect(inputs.ibiAnnual).toBe(0);
    expect(inputs.homeInsuranceAnnual).toBe(0);
    expect(inputs.lifeInsuranceAnnual).toBe(0);
  });

  it('should generate IDs using crypto.randomUUID format', () => {
    const created = service.addScenario('UUID Scenario');
    expect(created.id).toMatch(
      /^sc_[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
  });

  it('should reject JSON imports exceeding MAX_SCENARIO_IMPORT_BYTES or MAX_SCENARIOS_COUNT', () => {
    const oversizedNotes = 'a'.repeat(MAX_SCENARIO_IMPORT_BYTES + 10);
    const oversizedPayload = JSON.stringify({
      version: 1,
      scenarios: [
        {
          id: 'too-big',
          name: 'Oversized',
          notes: oversizedNotes,
          inputs: { ...DEFAULT_MORTGAGE_INPUTS },
        },
      ],
    });
    expect(service.importScenariosJson(oversizedPayload)).toBe(false);

    const tooManyScenarios = Array.from({ length: MAX_SCENARIOS_COUNT + 1 }, (_, idx) => ({
      id: `sc-${idx}`,
      name: `Scenario ${idx}`,
      inputs: { ...DEFAULT_MORTGAGE_INPUTS },
    }));
    expect(service.importScenariosJson(JSON.stringify({ version: 1, scenarios: tooManyScenarios }))).toBe(false);
  });

  it('should strip prototype pollution keys and unknown fields during import', () => {
    const maliciousPayload =
      '{"version":1,"scenarios":[{"id":"safe-1","name":"Safe","__proto__":{"polluted":true},"constructor":{"bad":1},"prototype":{"bad":2},"inputs":{"purchasePrice":500000,"__proto__":{"polluted":true},"unknownField":"evil","financingPercentage":80,"loanTermYears":30,"interestRateTin":2.5}}]}';

    expect(service.importScenariosJson(maliciousPayload)).toBe(true);
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();

    const inputsRecord = service.activeScenario().inputs as unknown as Record<string, unknown>;
    expect(inputsRecord['unknownField']).toBeUndefined();
    expect(inputsRecord['purchasePrice']).toBe(500000);
  });

  it('should clamp out-of-range numeric inputs to prevent DoS in amortization schedules', () => {
    const extremePayload = JSON.stringify({
      version: 1,
      scenarios: [
        {
          id: 'extreme-1',
          name: 'Extreme',
          inputs: {
            purchasePrice: -50_000,
            financingPercentage: 180,
            loanTermYears: 100_000,
            interestRateTin: 'not-a-number',
            builtSquareMeters: 0,
            itpRate: 250,
            availableSavings: -10,
            annualNetIncome: -5,
          },
        },
        {
          id: 'extreme-2',
          name: 'Too Short',
          inputs: {
            purchasePrice: 300_000,
            financingPercentage: 80,
            loanTermYears: -5,
            interestRateTin: 2.5,
          },
        },
      ],
    });

    expect(service.importScenariosJson(extremePayload)).toBe(true);

    const first = service.scenarios()[0].inputs;
    expect(first.purchasePrice).toBe(0);
    expect(first.financingPercentage).toBe(100);
    expect(first.loanTermYears).toBe(50);
    expect(first.interestRateTin).toBe(DEFAULT_MORTGAGE_INPUTS.interestRateTin);
    expect(first.builtSquareMeters).toBe(1);
    expect(first.itpRate).toBe(100);
    expect(first.availableSavings).toBe(0);
    expect(first.annualNetIncome).toBe(0);

    const second = service.scenarios()[1].inputs;
    expect(second.loanTermYears).toBe(1);

    service.selectScenario('extreme-2');
    expect(service.amortizationSchedule().length).toBeLessThanOrEqual(600);
    expect(service.amortizationSchedule().length).toBe(12);
  });

  it('should erase localStorage keys on clearLocalData and resume persisting on next mutation', () => {
    localStorage.setItem('smp_scenarios_v1', JSON.stringify(service.scenarios()));
    localStorage.setItem('smp_active_id_v1', service.activeScenarioId());
    localStorage.setItem('pwa_ui_theme', 'dark');

    service.clearLocalData();
    TestBed.tick();

    expect(localStorage.getItem('smp_scenarios_v1')).toBeNull();
    expect(localStorage.getItem('smp_active_id_v1')).toBeNull();
    expect(localStorage.getItem('pwa_ui_theme')).toBeNull();
    expect(service.scenarios().length).toBe(2);
    expect(service.activeScenarioId()).toBe('scenario-seed-1');

    service.updateActiveInputs({ purchasePrice: 515000 });
    TestBed.tick();

    expect(localStorage.getItem('smp_scenarios_v1')).toContain('515000');
    expect(localStorage.getItem('smp_active_id_v1')).toBe('scenario-seed-1');
  });
});
