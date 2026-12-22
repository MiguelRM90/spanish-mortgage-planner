import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, output, signal } from '@angular/core';
import { PwaToastService } from 'pwa-ui-core/services';
import {
  DEFAULT_MORTGAGE_INPUTS,
  MarketDataService,
  MortgageCalculatorService,
  MortgageInputs,
  MortgageResults,
  PropertyTaxRegime,
  RENOVATION_QUALITY_PRESETS,
  RenovationQuality,
  ScenarioService,
} from '../../../core';
import { CurrencyFormatPipe, NumericSliderInputComponent } from '../../../shared';

export const BUILT_TO_USABLE_RATIO = 1.18;

export type WizardStep = 1 | 2 | 3 | 4 | 5;
export type WizardPriceMode = 'asking' | 'negotiated';
export type SurfaceInputMode = 'both' | 'built_only' | 'usable_only' | 'empty';

export interface SurfaceResolution {
  mode: SurfaceInputMode;
  effectiveBuiltSqm: number;
  effectiveUsableSqm: number;
  isBuiltEstimated: boolean;
  isUsableEstimated: boolean;
  isValid: boolean;
  errorMessage: string | null;
}

export interface WizardOptionSummary {
  price: number;
  pricePerBuiltSqm: number;
  results: MortgageResults;
  minMonthlyNetIncome: number;
  minAnnualNetIncome: number;
}

interface WizardStepMeta {
  step: WizardStep;
  shortLabel: string;
}

interface RenovationOptionItem {
  value: Exclude<RenovationQuality, 'custom'>;
  label: string;
  costLabel: string;
  description: string;
  recommended: boolean;
}

const MIN_ASKING_PRICE = 50_000;
const MAX_ASKING_PRICE = 20_000_000;
const MIN_BUILT_SQM = 15;
const MAX_BUILT_SQM = 2_000;
const MIN_USABLE_SQM = 12;
const MAX_USABLE_SQM = 2_000;
const DEFAULT_BUILT_SQM = 95;
const DEFAULT_FINANCING_PERCENTAGE = 80;
const DEFAULT_TERM_YEARS = 30;
const STANDARD_CLOSING_FEES = {
  notaryFee: 1000,
  registryFee: 500,
  managementFee: 400,
  appraisalFee: 600,
};

@Component({
  selector: 'app-guindalera-wizard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, CurrencyFormatPipe, NumericSliderInputComponent],
  templateUrl: './guindalera-wizard.component.html',
  styleUrl: './guindalera-wizard.component.css',
})
export class GuindaleraWizardComponent {
  private readonly marketDataService = inject(MarketDataService);
  private readonly mortgageCalculator = inject(MortgageCalculatorService);
  private readonly scenarioService = inject(ScenarioService);
  private readonly toastService = inject(PwaToastService);

  public readonly scenarioExported = output<string>();

  public readonly builtToUsableRatio = BUILT_TO_USABLE_RATIO;
  public readonly report = this.marketDataService.report;
  public readonly bankMortgageRates = this.marketDataService.bankMortgageRates;

  public readonly stepsMeta: ReadonlyArray<WizardStepMeta> = [
    { step: 1, shortLabel: 'Precio' },
    { step: 2, shortLabel: 'Superficie' },
    { step: 3, shortLabel: 'Reforma' },
    { step: 4, shortLabel: 'Impuestos' },
    { step: 5, shortLabel: 'Resumen' },
  ];

  public readonly renovationOptions: ReadonlyArray<RenovationOptionItem> = [
    {
      value: 'none',
      label: 'Sin reforma',
      costLabel: '0 € / Entrar a vivir',
      description: 'Solo gastos de compraventa e impuestos.',
      recommended: false,
    },
    {
      value: 'basic',
      label: RENOVATION_QUALITY_PRESETS.basic.label,
      costLabel: `~${RENOVATION_QUALITY_PRESETS.basic.costPerM2} €/m²`,
      description: RENOVATION_QUALITY_PRESETS.basic.description,
      recommended: false,
    },
    {
      value: 'medium',
      label: 'Media / Confort',
      costLabel: `~${RENOVATION_QUALITY_PRESETS.medium.costPerM2} €/m² ★`,
      description: RENOVATION_QUALITY_PRESETS.medium.description,
      recommended: true,
    },
    {
      value: 'high',
      label: RENOVATION_QUALITY_PRESETS.high.label,
      costLabel: `~${RENOVATION_QUALITY_PRESETS.high.costPerM2} €/m²`,
      description: RENOVATION_QUALITY_PRESETS.high.description,
      recommended: false,
    },
  ];

  public readonly currentStep = signal<WizardStep>(1);
  public readonly askingPrice = signal<number>(650_000);
  public readonly builtSqmInput = signal<number | null>(DEFAULT_BUILT_SQM);
  public readonly usableSqmInput = signal<number | null>(null);
  public readonly renovationQuality = signal<RenovationQuality>('medium');
  public readonly propertyTaxRegime = signal<PropertyTaxRegime>('resale');

  public readonly isStep1Valid = computed(() => {
    const price = this.askingPrice();
    return Number.isFinite(price) && price >= MIN_ASKING_PRICE && price <= MAX_ASKING_PRICE;
  });

  public readonly surfaceResolution = computed<SurfaceResolution>(() => {
    const built = this.builtSqmInput();
    const usable = this.usableSqmInput();

    const hasBuiltRaw = built !== null;
    const hasUsableRaw = usable !== null;
    const isBuiltValid = built !== null && Number.isFinite(built) && built >= MIN_BUILT_SQM && built <= MAX_BUILT_SQM;
    const isUsableValid = usable !== null && Number.isFinite(usable) && usable >= MIN_USABLE_SQM && usable <= MAX_USABLE_SQM;

    if (hasBuiltRaw && !isBuiltValid) {
      return {
        mode: 'empty',
        effectiveBuiltSqm: DEFAULT_BUILT_SQM,
        effectiveUsableSqm: Math.round(DEFAULT_BUILT_SQM / BUILT_TO_USABLE_RATIO),
        isBuiltEstimated: false,
        isUsableEstimated: false,
        isValid: false,
        errorMessage: `Los m² construidos deben estar entre ${MIN_BUILT_SQM} y ${MAX_BUILT_SQM}.`,
      };
    }

    if (hasUsableRaw && !isUsableValid) {
      return {
        mode: 'empty',
        effectiveBuiltSqm: DEFAULT_BUILT_SQM,
        effectiveUsableSqm: Math.round(DEFAULT_BUILT_SQM / BUILT_TO_USABLE_RATIO),
        isBuiltEstimated: false,
        isUsableEstimated: false,
        isValid: false,
        errorMessage: `Los m² útiles deben estar entre ${MIN_USABLE_SQM} y ${MAX_USABLE_SQM}.`,
      };
    }

    if (isBuiltValid && isUsableValid && built !== null && usable !== null) {
      return {
        mode: 'both',
        effectiveBuiltSqm: Math.round(built),
        effectiveUsableSqm: Math.round(usable),
        isBuiltEstimated: false,
        isUsableEstimated: false,
        isValid: true,
        errorMessage: null,
      };
    }

    if (isBuiltValid && built !== null) {
      const roundedBuilt = Math.round(built);
      return {
        mode: 'built_only',
        effectiveBuiltSqm: roundedBuilt,
        effectiveUsableSqm: Math.max(1, Math.round(roundedBuilt / BUILT_TO_USABLE_RATIO)),
        isBuiltEstimated: false,
        isUsableEstimated: true,
        isValid: true,
        errorMessage: null,
      };
    }

    if (isUsableValid && usable !== null) {
      const roundedUsable = Math.round(usable);
      return {
        mode: 'usable_only',
        effectiveBuiltSqm: Math.max(1, Math.round(roundedUsable * BUILT_TO_USABLE_RATIO)),
        effectiveUsableSqm: roundedUsable,
        isBuiltEstimated: true,
        isUsableEstimated: false,
        isValid: true,
        errorMessage: null,
      };
    }

    return {
      mode: 'empty',
      effectiveBuiltSqm: DEFAULT_BUILT_SQM,
      effectiveUsableSqm: Math.round(DEFAULT_BUILT_SQM / BUILT_TO_USABLE_RATIO),
      isBuiltEstimated: false,
      isUsableEstimated: false,
      isValid: false,
      errorMessage: 'Introduce al menos una superficie (m² construidos o m² útiles) para continuar.',
    };
  });

  public readonly canAdvance = computed(() => {
    const step = this.currentStep();
    if (step === 1) {
      return this.isStep1Valid();
    }
    if (step === 2) {
      return this.surfaceResolution().isValid;
    }
    return true;
  });

  public readonly progressPercent = computed(() => (this.currentStep() / 5) * 100);

  public readonly effectiveTaxRate = computed(() =>
    this.propertyTaxRegime() === 'new_build'
      ? DEFAULT_MORTGAGE_INPUTS.newBuildVatRate + DEFAULT_MORTGAGE_INPUTS.newBuildAjdRate
      : DEFAULT_MORTGAGE_INPUTS.itpRate
  );

  public readonly renovationPreview = computed(() => {
    const results = this.mortgageCalculator.calculate(this.buildScenarioInputs(this.askingPrice()));
    return results.renovationResults;
  });

  public readonly negotiatedOffer = computed(() =>
    this.marketDataService.calculateRecommendedOffer(
      this.askingPrice(),
      this.report().averageNegotiationDiscount,
      this.effectiveTaxRate()
    )
  );

  public readonly askingSummary = computed<WizardOptionSummary>(() =>
    this.computeSummary(this.askingPrice())
  );

  public readonly negotiatedSummary = computed<WizardOptionSummary>(() =>
    this.computeSummary(this.negotiatedOffer().recommendedOffer)
  );

  public readonly marketComparison = computed(() => {
    const report = this.report();
    const askingPerM2 = this.askingSummary().pricePerBuiltSqm;
    const realDiffPercent =
      report.currentRealPricePerM2 > 0
        ? Math.round(((askingPerM2 - report.currentRealPricePerM2) / report.currentRealPricePerM2) * 1000) / 10
        : 0;
    const askingDiffPercent =
      report.currentAskingPricePerM2 > 0
        ? Math.round(((askingPerM2 - report.currentAskingPricePerM2) / report.currentAskingPricePerM2) * 1000) / 10
        : 0;

    let status: 'below_real' | 'in_line' | 'above_asking' = 'in_line';
    let label = 'En línea con el barrio';
    if (askingPerM2 <= report.currentRealPricePerM2) {
      status = 'below_real';
      label = 'Por debajo de escritura';
    } else if (askingPerM2 > report.currentAskingPricePerM2) {
      status = 'above_asking';
      label = 'Por encima de Idealista';
    }

    return {
      askingPerM2,
      realDiffPercent,
      askingDiffPercent,
      status,
      label,
    };
  });

  public readonly cashSavedByNegotiating = computed(() =>
    Math.round(
      this.askingSummary().results.totalInitialCapitalNeeded -
        this.negotiatedSummary().results.totalInitialCapitalNeeded
    )
  );

  public readonly monthlyPaymentSavedByNegotiating = computed(() =>
    Math.round(
      (this.askingSummary().results.monthlyPayment -
        this.negotiatedSummary().results.monthlyPayment) *
        100
    ) / 100
  );

  public onAskingPriceChange(value: number): void {
    this.askingPrice.set(value);
  }

  public onBuiltSqmInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value.trim();
    if (raw === '') {
      this.builtSqmInput.set(null);
      return;
    }
    this.builtSqmInput.set(Number(raw.replace(',', '.')));
  }

  public onUsableSqmInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value.trim();
    if (raw === '') {
      this.usableSqmInput.set(null);
      return;
    }
    this.usableSqmInput.set(Number(raw.replace(',', '.')));
  }

  public selectRenovationQuality(quality: Exclude<RenovationQuality, 'custom'>): void {
    this.renovationQuality.set(quality);
  }

  public selectTaxRegime(regime: PropertyTaxRegime): void {
    this.propertyTaxRegime.set(regime);
  }

  public nextStep(): void {
    if (!this.canAdvance()) {
      return;
    }
    const step = this.currentStep();
    if (step < 5) {
      this.currentStep.set((step + 1) as WizardStep);
    }
  }

  public prevStep(): void {
    const step = this.currentStep();
    if (step > 1) {
      this.currentStep.set((step - 1) as WizardStep);
    }
  }

  public goToStep(target: WizardStep): void {
    if (target >= 2 && !this.isStep1Valid()) {
      this.currentStep.set(1);
      return;
    }
    if (target >= 3 && !this.surfaceResolution().isValid) {
      this.currentStep.set(2);
      return;
    }
    this.currentStep.set(target);
  }

  public getRenovationTotalForQuality(quality: Exclude<RenovationQuality, 'custom'>): number {
    if (quality === 'none') {
      return 0;
    }
    const sqm = this.surfaceResolution().effectiveBuiltSqm;
    const costPerM2 = RENOVATION_QUALITY_PRESETS[quality].costPerM2;
    return Math.round(sqm * costPerM2 * 1.14);
  }

  public exportToSimulator(mode: WizardPriceMode): void {
    const selected = mode === 'negotiated' ? this.negotiatedSummary() : this.askingSummary();
    const sqm = this.surfaceResolution().effectiveBuiltSqm;
    const baseInputs = this.buildScenarioInputs(selected.price);
    const exportedInputs: MortgageInputs = {
      ...baseInputs,
      availableSavings: Math.ceil(selected.results.totalInitialCapitalNeeded),
      annualNetIncome: selected.minAnnualNetIncome,
    };

    const name = mode === 'negotiated' ? `Guindalera ${sqm} m² (Negociado)` : `Guindalera ${sqm} m²`;
    const created = this.scenarioService.addScenario(name, exportedInputs);

    this.toastService.success(
      'Escenario creado en el Simulador',
      `Se ha añadido "${created.name}" para que puedas ajustarlo a medida.`
    );
    this.scenarioExported.emit(created.id);
  }

  private computeSummary(targetPrice: number): WizardOptionSummary {
    const results = this.mortgageCalculator.calculate(this.buildScenarioInputs(targetPrice));
    const sqm = this.surfaceResolution().effectiveBuiltSqm;
    const minMonthlyNetIncome = Math.ceil(results.monthlyPayment / 0.35);
    return {
      price: targetPrice,
      pricePerBuiltSqm: sqm > 0 ? Math.round(targetPrice / sqm) : 0,
      results,
      minMonthlyNetIncome,
      minAnnualNetIncome: minMonthlyNetIncome * 12,
    };
  }

  private buildScenarioInputs(targetPrice: number): MortgageInputs {
    const sqm = this.surfaceResolution().effectiveBuiltSqm;
    const quality = this.renovationQuality();
    const isRenovationEnabled = quality !== 'none';
    const costPerM2 =
      quality === 'none'
        ? 0
        : quality === 'custom'
          ? RENOVATION_QUALITY_PRESETS.medium.costPerM2
          : RENOVATION_QUALITY_PRESETS[quality].costPerM2;
    const renovationBudget = isRenovationEnabled ? Math.round(sqm * costPerM2 * 1.14) : 0;

    return {
      ...DEFAULT_MORTGAGE_INPUTS,
      purchasePrice: targetPrice,
      financingPercentage: DEFAULT_FINANCING_PERCENTAGE,
      loanTermYears: DEFAULT_TERM_YEARS,
      interestRateTin: this.bankMortgageRates().averageNewLoanTin,
      builtSquareMeters: sqm,
      propertyTaxRegime: this.propertyTaxRegime(),
      itpRate: DEFAULT_MORTGAGE_INPUTS.itpRate,
      newBuildVatRate: DEFAULT_MORTGAGE_INPUTS.newBuildVatRate,
      newBuildAjdRate: DEFAULT_MORTGAGE_INPUTS.newBuildAjdRate,
      ...STANDARD_CLOSING_FEES,
      renovationBudget,
      communityFeeMonthly: 0,
      ibiAnnual: 0,
      homeInsuranceAnnual: 0,
      lifeInsuranceAnnual: 0,
      financeRenovation: false,
      renovationFinancingPercentage: 0,
      projectedMarketValuePerSqMeter: DEFAULT_MORTGAGE_INPUTS.projectedMarketValuePerSqMeter ?? 7300,
      renovationDetails: {
        enabled: isRenovationEnabled,
        squareMeters: sqm,
        quality,
        costPerSquareMeter: costPerM2,
        vatRate: 10.0,
        icioRate: 4.0,
        financeRenovation: false,
        renovationFinancingPercentage: 0,
        projectedMarketValuePerSqMeter: DEFAULT_MORTGAGE_INPUTS.projectedMarketValuePerSqMeter ?? 7300,
      },
    };
  }
}
