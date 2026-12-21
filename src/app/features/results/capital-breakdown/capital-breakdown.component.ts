import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ScenarioService } from '../../../core';
import { CurrencyFormatPipe } from '../../../shared';

@Component({
  selector: 'app-capital-breakdown',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, CurrencyFormatPipe],
  templateUrl: './capital-breakdown.component.html',
  styleUrl: './capital-breakdown.component.css',
})
export class CapitalBreakdownComponent {
  private readonly scenarioService = inject(ScenarioService);

  public readonly scenario = this.scenarioService.activeScenario;
  public readonly results = this.scenarioService.activeResults;

  public inputs() {
    return this.scenario().inputs;
  }
}
