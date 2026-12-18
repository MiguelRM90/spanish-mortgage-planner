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
import { ScenarioService } from '../../core';
import { CurrencyFormatPipe } from '../../shared';
import { ScenarioManagerComponent } from '../scenarios';
import {
  PropertyFormComponent,
  ExpensesFormComponent,
  CapacityFormComponent,
  RenovationFormComponent,
} from '../forms';
import {
  KpiCardsComponent,
  EquityProjectionComponent,
  RiskAssessmentComponent,
  CapitalBreakdownComponent,
  AmortizationTableComponent,
} from '../results';
import { MarketObservatoryComponent } from '../market';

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
  private readonly simulatorTabBtn = viewChild<ElementRef<HTMLButtonElement>>('simulatorTabBtn');
  private readonly marketTabBtn = viewChild<ElementRef<HTMLButtonElement>>('marketTabBtn');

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

  public onTabKeydown(event: KeyboardEvent, currentTab: DashboardTab): void {
    let nextTab: DashboardTab | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      nextTab = currentTab === 'simulator' ? 'market' : 'simulator';
    } else if (event.key === 'Home') {
      nextTab = 'simulator';
    } else if (event.key === 'End') {
      nextTab = 'market';
    }

    if (!nextTab) {
      return;
    }

    event.preventDefault();
    this.activeTab.set(nextTab);
    const targetRef = nextTab === 'simulator' ? this.simulatorTabBtn() : this.marketTabBtn();
    targetRef?.nativeElement.focus();
  }
}
