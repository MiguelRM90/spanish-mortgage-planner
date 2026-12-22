import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { MarketDataService, ScenarioService } from '../../../core';
import {
  BUILT_TO_USABLE_RATIO,
  GuindaleraWizardComponent,
} from './guindalera-wizard.component';

describe('GuindaleraWizardComponent', () => {
  let fixture: ComponentFixture<GuindaleraWizardComponent>;
  let component: GuindaleraWizardComponent;
  let scenarioService: ScenarioService;
  let marketDataService: MarketDataService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [GuindaleraWizardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuindaleraWizardComponent);
    component = fixture.componentInstance;
    scenarioService = TestBed.inject(ScenarioService);
    marketDataService = TestBed.inject(MarketDataService);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should navigate step by step from 1 to 5 and block step 2 when both surface fields are empty', () => {
    expect(component.currentStep()).toBe(1);
    component.nextStep();
    expect(component.currentStep()).toBe(2);

    component.builtSqmInput.set(null);
    component.usableSqmInput.set(null);
    expect(component.surfaceResolution().isValid).toBe(false);
    expect(component.canAdvance()).toBe(false);

    component.nextStep();
    expect(component.currentStep()).toBe(2);
    component.goToStep(5);
    expect(component.currentStep()).toBe(2);

    component.builtSqmInput.set(95);
    expect(component.canAdvance()).toBe(true);
    component.nextStep();
    expect(component.currentStep()).toBe(3);
    component.nextStep();
    expect(component.currentStep()).toBe(4);
    component.nextStep();
    expect(component.currentStep()).toBe(5);
  });

  it('should resolve surface correctly for built-only, usable-only, and both inputs', () => {
    component.builtSqmInput.set(100);
    component.usableSqmInput.set(null);
    const builtOnly = component.surfaceResolution();
    expect(builtOnly.mode).toBe('built_only');
    expect(builtOnly.effectiveBuiltSqm).toBe(100);
    expect(builtOnly.effectiveUsableSqm).toBe(Math.round(100 / BUILT_TO_USABLE_RATIO));
    expect(builtOnly.isBuiltEstimated).toBe(false);
    expect(builtOnly.isUsableEstimated).toBe(true);

    component.builtSqmInput.set(null);
    component.usableSqmInput.set(80);
    const usableOnly = component.surfaceResolution();
    expect(usableOnly.mode).toBe('usable_only');
    expect(usableOnly.effectiveBuiltSqm).toBe(Math.round(80 * BUILT_TO_USABLE_RATIO));
    expect(usableOnly.effectiveUsableSqm).toBe(80);
    expect(usableOnly.isBuiltEstimated).toBe(true);
    expect(usableOnly.isUsableEstimated).toBe(false);

    component.builtSqmInput.set(110);
    component.usableSqmInput.set(90);
    const both = component.surfaceResolution();
    expect(both.mode).toBe('both');
    expect(both.effectiveBuiltSqm).toBe(110);
    expect(both.effectiveUsableSqm).toBe(90);
    expect(both.isBuiltEstimated).toBe(false);
    expect(both.isUsableEstimated).toBe(false);
  });

  it('should compute taxes, renovation, bank TIN, and 35% BdE minimum income accurately', () => {
    component.askingPrice.set(600_000);
    component.builtSqmInput.set(100);
    component.usableSqmInput.set(null);
    component.selectRenovationQuality('none');
    component.selectTaxRegime('resale');

    const resale = component.askingSummary();
    expect(resale.results.totalPurchaseTaxAmount).toBe(36_000);
    expect(resale.results.unfinancedRenovationAmount).toBe(0);
    expect(resale.results.totalInitialCapitalNeeded).toBe(158_500);
    expect(resale.minMonthlyNetIncome).toBe(Math.ceil(resale.results.monthlyPayment / 0.35));
    expect(resale.minAnnualNetIncome).toBe(resale.minMonthlyNetIncome * 12);

    component.selectTaxRegime('new_build');
    const newBuild = component.askingSummary();
    expect(newBuild.results.newBuildVatAmount).toBe(60_000);
    expect(newBuild.results.newBuildAjdAmount).toBe(4_500);
    expect(newBuild.results.totalPurchaseTaxAmount).toBe(64_500);

    component.selectRenovationQuality('high');
    const withHighReno = component.askingSummary();
    expect(withHighReno.results.renovationResults.totalRenovationCost).toBe(153_900);
    expect(component.negotiatedOffer().recommendedOffer).toBe(
      marketDataService.calculateRecommendedOffer(
        600_000,
        marketDataService.report().averageNegotiationDiscount,
        10.75
      ).recommendedOffer
    );
  });

  it('should create a new scenario on export for asking and negotiated prices and emit its ID', () => {
    const initialCount = scenarioService.scenarios().length;
    const emitSpy = vi.spyOn(component.scenarioExported, 'emit');

    component.askingPrice.set(650_000);
    component.builtSqmInput.set(95);
    component.selectRenovationQuality('medium');
    component.selectTaxRegime('resale');

    component.exportToSimulator('asking');
    expect(scenarioService.scenarios().length).toBe(initialCount + 1);
    const createdAsking = scenarioService.activeScenario();
    expect(createdAsking.name).toBe('Guindalera 95 m²');
    expect(createdAsking.inputs.purchasePrice).toBe(650_000);
    expect(createdAsking.inputs.builtSquareMeters).toBe(95);
    expect(createdAsking.inputs.interestRateTin).toBe(
      marketDataService.bankMortgageRates().averageNewLoanTin
    );
    expect(createdAsking.inputs.propertyTaxRegime).toBe('resale');
    expect(createdAsking.inputs.renovationDetails?.quality).toBe('medium');
    expect(emitSpy).toHaveBeenCalledWith(createdAsking.id);

    const expectedNegotiated = component.negotiatedOffer().recommendedOffer;
    component.exportToSimulator('negotiated');
    expect(scenarioService.scenarios().length).toBe(initialCount + 2);
    const createdNegotiated = scenarioService.activeScenario();
    expect(createdNegotiated.name).toBe('Guindalera 95 m² (Negociado)');
    expect(createdNegotiated.inputs.purchasePrice).toBe(expectedNegotiated);
    expect(emitSpy).toHaveBeenCalledWith(createdNegotiated.id);
  });
});
