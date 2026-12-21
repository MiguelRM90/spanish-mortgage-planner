import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  MarketDataService,
  MortgageCalculatorService,
  ScenarioService,
} from '../../../core';
import { CurrencyFormatPipe, NumericSliderInputComponent } from '../../../shared';

export interface MarketChartPoint {
  index: number;
  period: string;
  x: number;
  askingY: number;
  realY: number;
  hitX: number;
  hitWidth: number;
  leftPercent: number;
  tooltipSide: 'left' | 'right';
  askingPricePerM2: number;
  realPricePerM2: number;
  negotiationSpreadPercent: number;
  discountPerM2: number;
  daysOnMarket: number;
  transactionsCount: number;
}

@Component({
  selector: 'app-market-observatory',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, FormsModule, CurrencyFormatPipe, NumericSliderInputComponent],
  templateUrl: './market-observatory.component.html',
  styleUrl: './market-observatory.component.css',
})
export class MarketObservatoryComponent {
  private readonly marketDataService = inject(MarketDataService);
  private readonly mortgageCalculator = inject(MortgageCalculatorService);
  private readonly scenarioService = inject(ScenarioService);

  public readonly report = this.marketDataService.report;
  public readonly hoveredPoint = signal<MarketChartPoint | null>(null);
  public readonly probeAskingPrice = signal<number>(600000);
  public readonly probeDiscountPercent = signal<number>(8.6);
  public readonly effectiveTaxRate = computed(
    () => this.scenarioService.activeResults().effectivePurchaseTaxRate
  );
  public readonly isNewBuild = computed(
    () => this.scenarioService.activeScenario().inputs.propertyTaxRegime === 'new_build'
  );

  public readonly offerCalculation = computed(() => {
    return this.marketDataService.calculateRecommendedOffer(
      this.probeAskingPrice(),
      this.probeDiscountPercent(),
      this.effectiveTaxRate()
    );
  });

  public readonly chartPoints = computed<MarketChartPoint[]>(() => {
    const series = this.report().historicalSeries;
    const minX = 60;
    const maxX = 670;
    const minY = 20;  // corresponds to 8000 €/m²
    const maxY = 210; // corresponds to 4500 €/m²
    const priceMin = 4500;
    const priceMax = 8000;

    const count = series.length;
    const stepX = (maxX - minX) / Math.max(1, count - 1);
    const halfStep = stepX / 2;

    return series.map((item, idx) => {
      const x = Math.round(minX + idx * stepX);
      const askingY = Math.round(maxY - ((item.askingPricePerM2 - priceMin) / (priceMax - priceMin)) * (maxY - minY));
      const realY = Math.round(maxY - ((item.realPricePerM2 - priceMin) / (priceMax - priceMin)) * (maxY - minY));

      const leftBound =
        count <= 1
          ? 40
          : idx === 0
            ? Math.max(40, minX - halfStep)
            : minX + idx * stepX - halfStep;
      const rightBound =
        count <= 1
          ? 680
          : idx === count - 1
            ? Math.min(688, maxX + halfStep)
            : minX + idx * stepX + halfStep;

      const hitX = Math.round(leftBound * 100) / 100;
      const hitWidth = Math.round((rightBound - leftBound) * 100) / 100;
      const leftPercent = Math.round((x / 700) * 10000) / 100;
      const tooltipSide: 'left' | 'right' = x >= 340 ? 'left' : 'right';

      return {
        index: idx,
        period: item.period,
        x,
        askingY,
        realY,
        hitX,
        hitWidth,
        leftPercent,
        tooltipSide,
        askingPricePerM2: item.askingPricePerM2,
        realPricePerM2: item.realPricePerM2,
        negotiationSpreadPercent: item.negotiationSpreadPercent,
        discountPerM2: Math.round(item.askingPricePerM2 - item.realPricePerM2),
        daysOnMarket: item.daysOnMarket,
        transactionsCount: item.transactionsCount,
      };
    });
  });

  public setHoveredPoint(point: MarketChartPoint): void {
    this.hoveredPoint.set(point);
  }

  public clearHoveredPoint(): void {
    this.hoveredPoint.set(null);
  }

  public onChartFocusOut(event: FocusEvent): void {
    const container = event.currentTarget as HTMLElement | null;
    const nextTarget = event.relatedTarget as Node | null;
    if (!container || !nextTarget || !container.contains(nextTarget)) {
      this.clearHoveredPoint();
    }
  }

  public onPointKeydown(event: KeyboardEvent, index: number): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.clearHoveredPoint();
      return;
    }

    const points = this.chartPoints();
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const current = points[index];
      if (current) {
        this.setHoveredPoint(current);
      }
      return;
    }

    let nextIndex: number | null = null;
    if (event.key === 'ArrowLeft') {
      nextIndex = Math.max(0, index - 1);
    } else if (event.key === 'ArrowRight') {
      nextIndex = Math.min(points.length - 1, index + 1);
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = points.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetPoint = points[nextIndex];
      if (targetPoint) {
        this.setHoveredPoint(targetPoint);
      }
      const hitAreas = (event.currentTarget as Element | null)
        ?.closest('svg')
        ?.querySelectorAll<SVGElement>('.smp-chart-hit-area');
      hitAreas?.[nextIndex]?.focus();
    }
  }

  public readonly askingLinePoints = computed(() => {
    return this.chartPoints().map((p) => `${p.x},${p.askingY}`).join(' ');
  });

  public readonly realLinePoints = computed(() => {
    return this.chartPoints().map((p) => `${p.x},${p.realY}`).join(' ');
  });

  public readonly chartPolygonPoints = computed(() => {
    const pts = this.chartPoints();
    if (pts.length === 0) return '';
    const forward = pts.map((p) => `${p.x},${p.askingY}`).join(' ');
    const backward = [...pts].reverse().map((p) => `${p.x},${p.realY}`).join(' ');
    return `${forward} ${backward}`;
  });

  public applyOfferToActiveScenario(): void {
    const offer = this.offerCalculation().recommendedOffer;
    this.scenarioService.updateActiveInputs({ purchasePrice: offer });
  }

  public stressPayment(tinRate: number): number {
    const capital = this.scenarioService.activeResults().totalLoanCapital;
    const years = this.scenarioService.activeScenario().inputs.loanTermYears || 30;
    return this.mortgageCalculator.calculateMonthlyPayment(capital, years, tinRate);
  }

  public paymentDiff(tinRate: number): number {
    const stress = this.stressPayment(tinRate);
    const current = this.scenarioService.activeResults().monthlyPayment;
    return Math.round((stress - current) * 100) / 100;
  }
}

