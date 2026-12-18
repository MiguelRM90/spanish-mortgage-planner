import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ScenarioService } from '../../../core';
import { CurrencyFormatPipe } from '../../../shared';

@Component({
  selector: 'app-equity-projection',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, CurrencyFormatPipe],
  templateUrl: './equity-projection.component.html',
})
export class EquityProjectionComponent {
  private readonly scenarioService = inject(ScenarioService);

  public readonly scenario = this.scenarioService.activeScenario;
  public readonly results = this.scenarioService.activeResults;

  public costBarPercentage(): number {
    const cost = this.results().totalProjectCost;
    const value = this.results().projectedMarketValue;
    if (value <= 0) return 100;
    return Math.min(100, Math.max(5, (cost / value) * 100));
  }
}

