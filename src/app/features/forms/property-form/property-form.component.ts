import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ScenarioService } from '../../../core';
import { NumericSliderInputComponent, CurrencyFormatPipe } from '../../../shared';

type PropertyNumericField = 'purchasePrice' | 'financingPercentage' | 'loanTermYears' | 'interestRateTin';

@Component({
  selector: 'app-property-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NumericSliderInputComponent, CurrencyFormatPipe],
  templateUrl: './property-form.component.html',
})
export class PropertyFormComponent {
  private readonly scenarioService = inject(ScenarioService);

  public readonly scenario = this.scenarioService.activeScenario;
  public readonly results = this.scenarioService.activeResults;
  public readonly isExpanded = signal<boolean>(true);

  public inputs() {
    return this.scenario().inputs;
  }

  public toggleExpanded(): void {
    this.isExpanded.update((open) => !open);
  }

  public onFieldChange(field: PropertyNumericField, val: number): void {
    this.scenarioService.updateActiveInputs({ [field]: val });
  }
}
