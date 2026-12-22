import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { MarketDataService, isValidMarketReport } from './market-data.service';

describe('MarketDataService', () => {
  let service: MarketDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MarketDataService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should load initial fallback report for La Guindalera', () => {
    const report = service.report();
    expect(report.postalCode).toBe('28028');
    expect(report.currentRealPricePerM2).toBe(7150);
    expect(report.currentAskingPricePerM2).toBe(7820);
    expect(report.trend).toBe('stagnating');
    expect(report.mortgageRates.averageNewLoanTin).toBe(2.85);
    expect(service.bankMortgageRates().averageNewLoanTin).toBe(2.85);
    expect(report.historicalSeries.length).toBeGreaterThanOrEqual(18);
  });

  it('should accurately calculate recommended counter-offer and ITP savings', () => {
    // If an agency asks 600,000 € in La Guindalera, with an average negotiation discount of 8.57%:
    // Recommended offer: 600,000 * (1 - 0.0857) = 548,580 €
    // Cash savings: 51,420 €
    // ITP savings (6% in Madrid): 51,420 * 0.06 = 3,085 €
    const calc = service.calculateRecommendedOffer(600000);

    expect(calc.askingPrice).toBe(600000);
    expect(calc.discountPercent).toBeCloseTo(8.57, 1);
    expect(calc.recommendedOffer).toBe(548580);
    expect(calc.cashSavings).toBe(51420);
    expect(calc.itpSavings).toBe(3085);
    expect(calc.totalSavings).toBe(54505);
  });

  it('should support custom discount percentage', () => {
    const calc = service.calculateRecommendedOffer(500000, 10.0);

    expect(calc.recommendedOffer).toBe(450000);
    expect(calc.cashSavings).toBe(50000);
    expect(calc.itpSavings).toBe(3000);
    expect(calc.totalSavings).toBe(53000);
  });

  it('should synchronize tax savings with custom effective tax rate', () => {
    const calc = service.calculateRecommendedOffer(600000, 10.0, 4.0);

    expect(calc.effectiveTaxRatePercent).toBe(4.0);
    expect(calc.recommendedOffer).toBe(540000);
    expect(calc.cashSavings).toBe(60000);
    expect(calc.itpSavings).toBe(2400);
    expect(calc.totalSavings).toBe(62400);
  });

  it('should validate market reports strictly with isValidMarketReport', () => {
    const validReport = service.report();
    expect(isValidMarketReport(validReport)).toBe(true);
    expect(isValidMarketReport(null)).toBe(false);
    expect(isValidMarketReport({ ...validReport, euribor: null })).toBe(false);
    expect(isValidMarketReport({ ...validReport, trend: 'unknown' })).toBe(false);
    expect(isValidMarketReport({ ...validReport, currentRealPricePerM2: -100 })).toBe(false);
    expect(
      isValidMarketReport({
        ...validReport,
        euribor: { ...validReport.euribor, currentMonthly: 999 },
      })
    ).toBe(false);
    expect(isValidMarketReport({ ...validReport, mortgageRates: null })).toBe(false);
    expect(
      isValidMarketReport({
        ...validReport,
        mortgageRates: { ...validReport.mortgageRates, averageNewLoanTin: 0 },
      })
    ).toBe(false);
    expect(
      isValidMarketReport({
        ...validReport,
        mortgageRates: { ...validReport.mortgageRates, averageNewLoanTin: -2 },
      })
    ).toBe(false);
    expect(
      isValidMarketReport({
        ...validReport,
        mortgageRates: { ...validReport.mortgageRates, averageNewLoanTin: 99 },
      })
    ).toBe(false);
    expect(isValidMarketReport({ ...validReport, historicalSeries: [] })).toBe(false);
    expect(
      isValidMarketReport({
        ...validReport,
        historicalSeries: [{ ...validReport.historicalSeries[0], period: 'invalid' }],
      })
    ).toBe(false);
  });

  it('should accept valid remote data and reject malformed remote data', async () => {
    const updatedReport = {
      ...service.report(),
      currentRealPricePerM2: 7210,
    };

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(updatedReport), { status: 200 })
    );
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const validRemoteService = TestBed.inject(MarketDataService);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(validRemoteService.report().currentRealPricePerM2).toBe(7210);

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ currentRealPricePerM2: -500, historicalSeries: [{}] }), {
        status: 200,
      })
    );
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const invalidRemoteService = TestBed.inject(MarketDataService);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(invalidRemoteService.report().postalCode).toBe('28028');
    expect(invalidRemoteService.report().currentRealPricePerM2).toBe(7150);
  });
});

