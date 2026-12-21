import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { PropertyTaxRegime, ScenarioService } from '../../../core';
import { CurrencyFormatPipe } from '../../../shared';

type IntegerExpenseField =
  | 'notaryFee'
  | 'registryFee'
  | 'managementFee'
  | 'appraisalFee'
  | 'communityFeeMonthly'
  | 'ibiAnnual'
  | 'homeInsuranceAnnual'
  | 'lifeInsuranceAnnual';

type RateField = 'newBuildVatRate' | 'newBuildAjdRate';
type EditableField = IntegerExpenseField | RateField;

function isCompactMobileViewport(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(max-width: 767px)').matches
  );
}

@Component({
  selector: 'app-expenses-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, CurrencyFormatPipe],
  templateUrl: './expenses-form.component.html',
})
export class ExpensesFormComponent {
  private readonly scenarioService = inject(ScenarioService);

  public readonly scenario = this.scenarioService.activeScenario;
  public readonly results = this.scenarioService.activeResults;
  public readonly isExpanded = signal<boolean>(!isCompactMobileViewport());
  public readonly focusedField = signal<EditableField | null>(null);
  public readonly draftValue = signal<string>('');

  public inputs() {
    return this.scenario().inputs;
  }

  public toggleExpanded(): void {
    this.isExpanded.update((open) => !open);
  }

  public onRegimeChange(regime: PropertyTaxRegime): void {
    this.scenarioService.updateActiveInputs({ propertyTaxRegime: regime });
  }

  public onItpRateChange(rate: number): void {
    this.scenarioService.updateActiveInputs({ itpRate: rate });
  }

  public onNewBuildAjdPreset(rate: number): void {
    this.scenarioService.updateActiveInputs({ newBuildAjdRate: rate });
  }

  public onDisableRenovation(): void {
    const current = this.inputs();
    const sqm = current.builtSquareMeters ?? current.renovationDetails?.squareMeters ?? 120;
    const marketValue =
      current.projectedMarketValuePerSqMeter ?? current.renovationDetails?.projectedMarketValuePerSqMeter ?? 7300;

    this.scenarioService.updateActiveInputs({
      renovationBudget: 0,
      financeRenovation: false,
      renovationFinancingPercentage: 0,
      renovationDetails: {
        ...(current.renovationDetails || {}),
        enabled: false,
        squareMeters: sqm,
        quality: 'none',
        costPerSquareMeter: 0,
        vatRate: current.renovationDetails?.vatRate ?? 10,
        icioRate: current.renovationDetails?.icioRate ?? 4,
        financeRenovation: false,
        renovationFinancingPercentage: 0,
        projectedMarketValuePerSqMeter: marketValue,
      },
    });
  }

  public getFieldDisplayValue(field: EditableField): string | number {
    return this.focusedField() === field ? this.draftValue() : this.inputs()[field];
  }

  public onFieldFocus(field: EditableField, event: FocusEvent): void {
    this.focusedField.set(field);
    this.draftValue.set(String(this.inputs()[field]));
    const target = event.target as HTMLInputElement;
    target.select?.();
  }

  public onFieldInput(field: EditableField, event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    this.draftValue.set(raw);

    if (raw.trim() === '') {
      return;
    }

    const parsed = this.parseNumericDraft(raw, field);
    if (parsed !== null) {
      const next = this.isRateField(field) ? Math.min(100, parsed) : parsed;
      this.scenarioService.updateActiveInputs({ [field]: next });
    }
  }

  public commitFieldDraft(field: EditableField): void {
    const raw = this.draftValue().trim();
    this.focusedField.set(null);

    if (raw === '') {
      return;
    }

    const parsed = this.parseNumericDraft(raw, field);
    if (parsed === null) {
      return;
    }

    const sanitized = this.isRateField(field)
      ? Math.round(Math.min(100, parsed) * 100) / 100
      : Math.round(parsed);

    if (sanitized !== this.inputs()[field]) {
      this.scenarioService.updateActiveInputs({ [field]: sanitized });
    }
  }

  public onFieldEnter(field: EditableField, event: Event): void {
    this.commitFieldDraft(field);
    (event.target as HTMLInputElement).blur();
  }

  private isRateField(field: EditableField): field is RateField {
    return field === 'newBuildVatRate' || field === 'newBuildAjdRate';
  }

  private parseNumericDraft(raw: string, field: EditableField): number | null {
    const normalized = this.isRateField(field) ? raw.replace(',', '.') : raw;
    const parsed = Number(normalized);
    if (!Number.isFinite(parsed) || parsed < 0) {
      return null;
    }
    return parsed;
  }
}
