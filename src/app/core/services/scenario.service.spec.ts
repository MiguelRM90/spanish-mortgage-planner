import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ScenarioService } from './scenario.service';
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
});
