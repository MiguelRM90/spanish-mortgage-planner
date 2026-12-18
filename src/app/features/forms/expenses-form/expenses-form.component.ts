import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ScenarioService } from '../../../core/services/scenario.service';
import { CurrencyFormatPipe } from '../../../shared/pipes/currency-format.pipe';

type FeeField = 'notaryFee' | 'registryFee' | 'managementFee' | 'appraisalFee';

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
  imports: [CurrencyFormatPipe],
  templateUrl: './expenses-form.component.html',
})
export class ExpensesFormComponent {
  private readonly scenarioService = inject(ScenarioService);

  public readonly scenario = this.scenarioService.activeScenario;
  public readonly results = this.scenarioService.activeResults;
  public readonly isExpanded = signal<boolean>(!isCompactMobileViewport());
  public readonly focusedFeeField = signal<FeeField | null>(null);
  public readonly draftFeeValue = signal<string>('');

  public inputs() {
    return this.scenario().inputs;
  }

  public toggleExpanded(): void {
    this.isExpanded.update((open) => !open);
  }

  public onFieldChange(field: string, val: number): void {
    this.scenarioService.updateActiveInputs({ [field]: val });
  }

  public getFeeDisplayValue(field: FeeField): string | number {
    return this.focusedFeeField() === field ? this.draftFeeValue() : this.inputs()[field];
  }

  public onFeeFocus(field: FeeField, event: FocusEvent): void {
    this.focusedFeeField.set(field);
    this.draftFeeValue.set(String(this.inputs()[field]));
    const target = event.target as HTMLInputElement;
    target.select?.();
  }

  public onFeeInput(field: FeeField, event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    this.draftFeeValue.set(raw);

    if (raw.trim() === '') {
      return;
    }

    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= 0) {
      this.scenarioService.updateActiveInputs({ [field]: parsed });
    }
  }

  public commitFeeDraft(field: FeeField): void {
    const raw = this.draftFeeValue().trim();
    this.focusedFeeField.set(null);

    if (raw === '') {
      return;
    }

    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) {
      return;
    }

    const sanitized = Math.max(0, Math.round(parsed));
    if (sanitized !== this.inputs()[field]) {
      this.scenarioService.updateActiveInputs({ [field]: sanitized });
    }
  }

  public onFeeEnter(field: FeeField, event: Event): void {
    this.commitFeeDraft(field);
    (event.target as HTMLInputElement).blur();
  }
}
