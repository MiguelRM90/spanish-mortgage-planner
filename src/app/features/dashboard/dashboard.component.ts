import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ScenarioService } from '../../core/services/scenario.service';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';
import { ScenarioManagerComponent } from '../scenarios/scenario-manager/scenario-manager.component';
import { PropertyFormComponent } from '../forms/property-form/property-form.component';
import { ExpensesFormComponent } from '../forms/expenses-form/expenses-form.component';
import { CapacityFormComponent } from '../forms/capacity-form/capacity-form.component';
import { RenovationFormComponent } from '../forms/renovation-form/renovation-form.component';
import { KpiCardsComponent } from '../results/kpi-cards/kpi-cards.component';
import { EquityProjectionComponent } from '../results/equity-projection/equity-projection.component';
import { RiskAssessmentComponent } from '../results/risk-assessment/risk-assessment.component';
import { CapitalBreakdownComponent } from '../results/capital-breakdown/capital-breakdown.component';
import { AmortizationTableComponent } from '../results/amortization-table/amortization-table.component';
import { MarketObservatoryComponent } from '../market/market-observatory/market-observatory.component';

export type DashboardTab = 'simulator' | 'market';
export type MobileSimulatorSection = 'inputs' | 'results';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DecimalPipe,
    CurrencyFormatPipe,
    ScenarioManagerComponent,
    PropertyFormComponent,
    ExpensesFormComponent,
    RenovationFormComponent,
    CapacityFormComponent,
    KpiCardsComponent,
    EquityProjectionComponent,
    RiskAssessmentComponent,
    CapitalBreakdownComponent,
    AmortizationTableComponent,
    MarketObservatoryComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private readonly scenarioService = inject(ScenarioService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly inputsContainer = viewChild<ElementRef<HTMLElement>>('simulatorInputs');
  private readonly resultsContainer = viewChild<ElementRef<HTMLElement>>('simulatorResults');

  public readonly activeTab = signal<DashboardTab>('simulator');
  public readonly activeSection = signal<MobileSimulatorSection>('inputs');
  public readonly results = this.scenarioService.activeResults;

  public readonly viabilitySummary = computed(() => {
    const res = this.results();
    if (res.paymentDiagnosis === 'APPROVED' && res.liquidityDiagnosis === 'SUFFICIENT') {
      return { status: 'ok' as const, label: 'Viable' };
    }
    if (res.liquidityDiagnosis === 'INSUFFICIENT') {
      return { status: 'danger' as const, label: 'Falta liquidez' };
    }
    return { status: 'warning' as const, label: 'Ratio > 35%' };
  });

  constructor() {
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') {
        return;
      }

      const resultsEl = this.resultsContainer()?.nativeElement;
      if (!resultsEl) {
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            this.activeSection.set(entry.isIntersecting ? 'results' : 'inputs');
          }
        },
        { threshold: 0.15 },
      );

      observer.observe(resultsEl);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  public toggleMobileSection(): void {
    const targetSection: MobileSimulatorSection =
      this.activeSection() === 'inputs' ? 'results' : 'inputs';
    this.activeSection.set(targetSection);

    const targetEl =
      targetSection === 'results'
        ? this.resultsContainer()?.nativeElement
        : this.inputsContainer()?.nativeElement;

    targetEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
