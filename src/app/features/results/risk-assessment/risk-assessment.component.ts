import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ScenarioService } from '../../../core';
import { CurrencyFormatPipe } from '../../../shared';

@Component({
  selector: 'app-risk-assessment',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, CurrencyFormatPipe],
  templateUrl: './risk-assessment.component.html',
})
export class RiskAssessmentComponent {
  private readonly scenarioService = inject(ScenarioService);

  public readonly scenario = this.scenarioService.activeScenario;
  public readonly results = this.scenarioService.activeResults;

  public inputs() {
    return this.scenario().inputs;
  }
}

