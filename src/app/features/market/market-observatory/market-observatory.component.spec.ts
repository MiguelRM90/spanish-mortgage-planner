import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MarketObservatoryComponent } from './market-observatory.component';

describe('MarketObservatoryComponent', () => {
  let fixture: ComponentFixture<MarketObservatoryComponent>;
  let component: MarketObservatoryComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarketObservatoryComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MarketObservatoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should enrich chartPoints with market metrics and boundary-aware tooltip side', () => {
    const points = component.chartPoints();
    expect(points.length).toBe(18);

    const first = points[0];
    expect(first.period).toBe('2022-T1');
    expect(first.askingPricePerM2).toBe(5850);
    expect(first.realPricePerM2).toBe(5350);
    expect(first.discountPerM2).toBe(500);
    expect(first.negotiationSpreadPercent).toBe(8.55);
    expect(first.daysOnMarket).toBe(48);
    expect(first.transactionsCount).toBe(98);
    expect(first.tooltipSide).toBe('right');

    const last = points[points.length - 1];
    expect(last.period).toBe('2026-T2');
    expect(last.askingPricePerM2).toBe(7820);
    expect(last.realPricePerM2).toBe(7150);
    expect(last.discountPerM2).toBe(670);
    expect(last.tooltipSide).toBe('left');
  });

  it('should render 18 focusable hit-areas and hide tooltip and guide line initially', () => {
    const el = fixture.nativeElement as HTMLElement;
    const hitAreas = el.querySelectorAll('rect.smp-chart-hit-area[tabindex="0"]');

    expect(hitAreas.length).toBe(18);
    expect(el.querySelector('.smp-chart-tooltip')).toBeNull();
    expect(el.querySelector('.smp-chart-guide-line')).toBeNull();
  });

  it('should show tooltip on mouseenter, click, and focus with boundary positioning and active dots', () => {
    const el = fixture.nativeElement as HTMLElement;
    const firstHit = el.querySelector('rect.smp-chart-hit-area[data-period="2022-T1"]') as SVGRectElement;
    const lastHit = el.querySelector('rect.smp-chart-hit-area[data-period="2026-T2"]') as SVGRectElement;
    const firstPt = component.chartPoints()[0];
    const lastPt = component.chartPoints()[component.chartPoints().length - 1];

    // Mouse hover on left quarter
    firstHit.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();

    expect(component.hoveredPoint()?.period).toBe('2022-T1');
    const guideLine = el.querySelector('.smp-chart-guide-line');
    expect(guideLine?.getAttribute('x1')).toBe(String(firstPt.x));

    const activeDots = el.querySelectorAll('circle.smp-chart-point--active');
    expect(activeDots.length).toBe(2);
    expect(activeDots[0].getAttribute('r')).toBe('6');
    expect(activeDots[1].getAttribute('r')).toBe('6');

    const tooltipLeft = el.querySelector('.smp-chart-tooltip');
    expect(tooltipLeft?.classList.contains('smp-chart-tooltip--right')).toBe(true);
    expect(tooltipLeft?.textContent).toContain('2022-T1');
    expect(tooltipLeft?.textContent).toContain('5850');
    expect(tooltipLeft?.textContent).toContain('5350');
    expect(tooltipLeft?.textContent).toContain('500');
    expect(tooltipLeft?.textContent).toContain('98 ventas');
    expect(tooltipLeft?.textContent).toContain('48d');

    // Click on right quarter should stay open (idempotent) and flip side
    lastHit.dispatchEvent(new MouseEvent('click'));
    fixture.detectChanges();

    expect(component.hoveredPoint()?.period).toBe('2026-T2');
    const tooltipRight = el.querySelector('.smp-chart-tooltip');
    expect(tooltipRight?.classList.contains('smp-chart-tooltip--left')).toBe(true);
    expect(tooltipRight?.textContent).toContain('2026-T2');
    expect(tooltipRight?.textContent).toContain('7820');
    expect(tooltipRight?.textContent).toContain('7150');
    expect(tooltipRight?.textContent).toContain('670');
    expect(el.querySelector('.smp-chart-guide-line')?.getAttribute('x1')).toBe(String(lastPt.x));

    // Focus updates active quarter
    firstHit.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect(component.hoveredPoint()?.period).toBe('2022-T1');
  });

  it('should navigate quarters with Arrow keys, dismiss on Escape, mouseleave, and external focusout', () => {
    const el = fixture.nativeElement as HTMLElement;
    const stage = el.querySelector('.smp-chart-stage') as HTMLElement;
    const firstHit = el.querySelector('rect.smp-chart-hit-area[data-period="2022-T1"]') as SVGRectElement;
    const secondHit = el.querySelector('rect.smp-chart-hit-area[data-period="2022-T2"]') as SVGRectElement;

    firstHit.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect(component.hoveredPoint()?.period).toBe('2022-T1');

    firstHit.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();
    expect(component.hoveredPoint()?.period).toBe('2022-T2');

    secondHit.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    fixture.detectChanges();
    expect(component.hoveredPoint()?.period).toBe('2022-T1');

    firstHit.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(component.hoveredPoint()).toBeNull();
    expect(el.querySelector('.smp-chart-tooltip')).toBeNull();

    // Mouseleave dismisses tooltip
    firstHit.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    expect(component.hoveredPoint()?.period).toBe('2022-T1');
    stage.dispatchEvent(new MouseEvent('mouseleave'));
    fixture.detectChanges();
    expect(component.hoveredPoint()).toBeNull();

    // Internal focusout keeps tooltip; external focusout clears it
    firstHit.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    stage.dispatchEvent(new FocusEvent('focusout', { relatedTarget: secondHit }));
    fixture.detectChanges();
    expect(component.hoveredPoint()?.period).toBe('2022-T1');

    stage.dispatchEvent(new FocusEvent('focusout', { relatedTarget: document.body }));
    fixture.detectChanges();
    expect(component.hoveredPoint()).toBeNull();
  });
});
