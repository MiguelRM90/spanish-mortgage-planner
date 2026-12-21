import { Injectable, inject } from '@angular/core';
import { MortgageInputs, PropertyTaxRegime } from '../models/mortgage-inputs.model';
import { MortgageResults, PaymentDiagnosis, LiquidityDiagnosis } from '../models/mortgage-results.model';
import { AmortizationPeriod, YearlyAmortizationSummary } from '../models/amortization-schedule.model';
import { RenovationCalculatorService } from './renovation-calculator.service';
import { RenovationInputs, RenovationResults } from '../models/renovation.model';

@Injectable({
  providedIn: 'root',
})
export class MortgageCalculatorService {
  private readonly renovationCalculator = inject(RenovationCalculatorService);

  /**
   * Calculates the rounded monthly French amortization payment for a given loan capital, term, and annual TIN rate.
   */
  public calculateMonthlyPayment(loanCapital: number, loanTermYears: number, interestRateTin: number): number {
    const capital = Math.max(0, Number.isFinite(loanCapital) ? loanCapital : 0);
    const clampedYears = this.clampLoanTermYears(loanTermYears);
    const totalMonths = Math.round(clampedYears * 12);
    const monthlyRate = Math.max(0, Number.isFinite(interestRateTin) ? interestRateTin : 0) / 100 / 12;
    return this.round(this.computeRawMonthlyPayment(capital, totalMonths, monthlyRate));
  }

  /**
   * Calculates comprehensive mortgage metrics, renovation costs, taxation (Madrid),
   * risk diagnostics and equity creation.
   */
  public calculate(inputs: MortgageInputs): MortgageResults {
    const purchasePrice = Math.max(0, Number.isFinite(inputs.purchasePrice) ? inputs.purchasePrice : 0);
    const financingPercentage = Math.max(0, Math.min(100, Number.isFinite(inputs.financingPercentage) ? inputs.financingPercentage : 0));
    const loanTermYears = this.clampLoanTermYears(inputs.loanTermYears);
    const interestRateTin = Math.max(0, Number.isFinite(inputs.interestRateTin) ? inputs.interestRateTin : 0);

    const propertyTaxRegime: PropertyTaxRegime =
      inputs.propertyTaxRegime === 'new_build' ? 'new_build' : 'resale';
    const itpRate = this.sanitizeNonNegative(inputs.itpRate, 6.0);
    const newBuildVatRate = this.sanitizeNonNegative(inputs.newBuildVatRate, 10.0);
    const newBuildAjdRate = this.sanitizeNonNegative(inputs.newBuildAjdRate, 0.75);

    const notaryFee = this.sanitizeNonNegative(inputs.notaryFee, 0);
    const registryFee = this.sanitizeNonNegative(inputs.registryFee, 0);
    const managementFee = this.sanitizeNonNegative(inputs.managementFee, 0);
    const appraisalFee = this.sanitizeNonNegative(inputs.appraisalFee, 0);

    const communityFeeMonthly = this.sanitizeNonNegative(inputs.communityFeeMonthly, 0);
    const ibiAnnual = this.sanitizeNonNegative(inputs.ibiAnnual, 0);
    const homeInsuranceAnnual = this.sanitizeNonNegative(inputs.homeInsuranceAnnual, 0);
    const lifeInsuranceAnnual = this.sanitizeNonNegative(inputs.lifeInsuranceAnnual, 0);

    const availableSavings = this.sanitizeNonNegative(inputs.availableSavings, 0);
    const annualNetIncome = this.sanitizeNonNegative(inputs.annualNetIncome, 0);

    // 1. Purchase taxes and expenses by regime (Madrid: resale = ITP only; new build = IVA + deed AJD)
    const isNewBuild = propertyTaxRegime === 'new_build';
    const itpAmount = isNewBuild ? 0 : purchasePrice * (itpRate / 100);
    const newBuildVatAmount = isNewBuild ? purchasePrice * (newBuildVatRate / 100) : 0;
    const newBuildAjdAmount = isNewBuild ? purchasePrice * (newBuildAjdRate / 100) : 0;
    const totalPurchaseTaxAmount = itpAmount + newBuildVatAmount + newBuildAjdAmount;
    const effectivePurchaseTaxRate = isNewBuild ? newBuildVatRate + newBuildAjdRate : itpRate;
    const totalPurchaseExpenses = totalPurchaseTaxAmount + notaryFee + registryFee + managementFee + appraisalFee;

    // 2. Renovation calculations
    const renovationResults = this.resolveRenovationResults(inputs, purchasePrice, totalPurchaseExpenses);

    // 3. Financing outputs (Property loan + Optional financed renovation)
    const loanCapital = purchasePrice * (financingPercentage / 100);
    const financedRenovationAmount = renovationResults.financedRenovationAmount;
    const totalLoanCapital = loanCapital + financedRenovationAmount;

    const totalMonths = Math.round(loanTermYears * 12);
    const monthlyRate = interestRateTin / 100 / 12;

    const monthlyPayment = this.computeRawMonthlyPayment(totalLoanCapital, totalMonths, monthlyRate);

    const totalLoanCost = monthlyPayment * totalMonths;
    const totalInterest = Math.max(0, totalLoanCost - totalLoanCapital);

    // 4. Upfront costs and liquidity requirements
    const downPayment = purchasePrice - loanCapital;
    const unfinancedRenovationAmount = renovationResults.unfinancedRenovationAmount;
    const totalInitialCapitalNeeded = downPayment + totalPurchaseExpenses + unfinancedRenovationAmount;
    const totalProjectCost = purchasePrice + totalPurchaseExpenses + renovationResults.totalRenovationCost;
    const liquidityDifference = availableSavings - totalInitialCapitalNeeded;
    const unfundedInitialCashGap = liquidityDifference < 0 ? Math.abs(liquidityDifference) : 0;

    // 5. Risk Ratios, Recurring Housing Expenses, and Diagnostics
    const monthlyNetIncome = annualNetIncome / 12;
    const recommendedDebtLimit = monthlyNetIncome * 0.35;
    const debtToIncomeRatio = monthlyNetIncome > 0 ? (monthlyPayment / monthlyNetIncome) * 100 : 0;
    const monthlyFixedHousingExpenses =
      communityFeeMonthly + (ibiAnnual + homeInsuranceAnnual + lifeInsuranceAnnual) / 12;
    const totalMonthlyHousingOutlay = monthlyPayment + monthlyFixedHousingExpenses;
    const totalHousingEffortRatio = monthlyNetIncome > 0 ? (totalMonthlyHousingOutlay / monthlyNetIncome) * 100 : 0;
    const netDisposableIncome = monthlyNetIncome - totalMonthlyHousingOutlay;

    const paymentDiagnosis: PaymentDiagnosis = debtToIncomeRatio <= 35 ? 'APPROVED' : 'RISK';
    const liquidityDiagnosis: LiquidityDiagnosis = liquidityDifference >= 0 ? 'SUFFICIENT' : 'INSUFFICIENT';

    return {
      loanCapital: this.round(loanCapital),
      totalLoanCapital: this.round(totalLoanCapital),
      financedRenovationAmount: this.round(financedRenovationAmount),
      monthlyPayment: this.round(monthlyPayment),
      totalInterest: this.round(totalInterest),
      totalLoanCost: this.round(totalLoanCost),
      propertyTaxRegime,
      downPayment: this.round(downPayment),
      itpAmount: this.round(itpAmount),
      newBuildVatAmount: this.round(newBuildVatAmount),
      newBuildAjdAmount: this.round(newBuildAjdAmount),
      totalPurchaseTaxAmount: this.round(totalPurchaseTaxAmount),
      effectivePurchaseTaxRate: this.round(effectivePurchaseTaxRate),
      totalPurchaseExpenses: this.round(totalPurchaseExpenses),
      unfinancedRenovationAmount: this.round(unfinancedRenovationAmount),
      totalInitialCapitalNeeded: this.round(totalInitialCapitalNeeded),
      totalProjectCost: this.round(totalProjectCost),
      liquidityDifference: this.round(liquidityDifference),
      unfundedInitialCashGap: this.round(unfundedInitialCashGap),
      renovationResults,
      projectedMarketValue: this.round(renovationResults.projectedMarketValue),
      netEquityCreated: this.round(renovationResults.netEquityCreated),
      equityPercentage: this.round(renovationResults.equityPercentage),
      monthlyNetIncome: this.round(monthlyNetIncome),
      recommendedDebtLimit: this.round(recommendedDebtLimit),
      debtToIncomeRatio: this.round(debtToIncomeRatio),
      monthlyFixedHousingExpenses: this.round(monthlyFixedHousingExpenses),
      totalMonthlyHousingOutlay: this.round(totalMonthlyHousingOutlay),
      totalHousingEffortRatio: this.round(totalHousingEffortRatio),
      netDisposableIncome: this.round(netDisposableIncome),
      paymentDiagnosis,
      liquidityDiagnosis,
    };
  }

  /**
   * Generates the detailed monthly French amortization schedule based on total loan amount
   */
  public generateAmortizationSchedule(inputs: MortgageInputs): AmortizationPeriod[] {
    const results = this.calculate(inputs);
    const loanCapital = results.totalLoanCapital;
    const clampedYears = this.clampLoanTermYears(inputs.loanTermYears);
    const totalMonths = Math.round(clampedYears * 12);
    const monthlyRate = Math.max(0, Number.isFinite(inputs.interestRateTin) ? inputs.interestRateTin : 0) / 100 / 12;

    if (loanCapital <= 0 || totalMonths <= 0) {
      return [];
    }

    let monthlyPayment = this.computeRawMonthlyPayment(loanCapital, totalMonths, monthlyRate);

    const schedule: AmortizationPeriod[] = [];
    let remainingBalance = loanCapital;
    let accumulatedPrincipal = 0;
    let accumulatedInterest = 0;

    for (let month = 1; month <= totalMonths; month++) {
      const interestPaid = remainingBalance * monthlyRate;
      let principalPaid = monthlyPayment - interestPaid;

      // Final month precision
      if (month === totalMonths || principalPaid > remainingBalance) {
        principalPaid = remainingBalance;
        monthlyPayment = principalPaid + interestPaid;
      }

      remainingBalance = Math.max(0, remainingBalance - principalPaid);
      accumulatedPrincipal += principalPaid;
      accumulatedInterest += interestPaid;

      schedule.push({
        month,
        year: Math.ceil(month / 12),
        monthlyPayment: this.round(monthlyPayment),
        principalPaid: this.round(principalPaid),
        interestPaid: this.round(interestPaid),
        remainingBalance: this.round(remainingBalance),
        accumulatedPrincipal: this.round(accumulatedPrincipal),
        accumulatedInterest: this.round(accumulatedInterest),
      });

      if (remainingBalance <= 0) break;
    }

    return schedule;
  }

  /**
   * Aggregates a monthly amortization schedule into annual summaries
   */
  public generateYearlySummary(schedule: AmortizationPeriod[]): YearlyAmortizationSummary[] {
    const yearMap = new Map<number, YearlyAmortizationSummary>();

    for (const period of schedule) {
      const existing = yearMap.get(period.year);
      if (!existing) {
        yearMap.set(period.year, {
          year: period.year,
          totalPayment: period.monthlyPayment,
          totalPrincipal: period.principalPaid,
          totalInterest: period.interestPaid,
          remainingBalance: period.remainingBalance,
        });
      } else {
        existing.totalPayment = this.round(existing.totalPayment + period.monthlyPayment);
        existing.totalPrincipal = this.round(existing.totalPrincipal + period.principalPaid);
        existing.totalInterest = this.round(existing.totalInterest + period.interestPaid);
        existing.remainingBalance = period.remainingBalance;
      }
    }

    return Array.from(yearMap.values());
  }

  /**
   * Resolves RenovationResults, either from detailed inputs or backwards-compatible renovationBudget.
   */
  private resolveRenovationResults(
    inputs: MortgageInputs,
    purchasePrice: number,
    purchaseExpenses: number
  ): RenovationResults {
    const squareMeters = inputs.builtSquareMeters ?? inputs.renovationDetails?.squareMeters ?? 120;
    const marketPricePerM2 = inputs.projectedMarketValuePerSqMeter ?? inputs.renovationDetails?.projectedMarketValuePerSqMeter ?? 7300;
    const financeRenovation = inputs.financeRenovation ?? inputs.renovationDetails?.financeRenovation ?? false;
    const renovationFinancingPct = inputs.renovationFinancingPercentage ?? inputs.renovationDetails?.renovationFinancingPercentage ?? 0;

    if (inputs.renovationDetails) {
      const normalizedRenovationInputs: RenovationInputs = {
        ...inputs.renovationDetails,
        squareMeters,
        financeRenovation,
        renovationFinancingPercentage: renovationFinancingPct,
        projectedMarketValuePerSqMeter: marketPricePerM2,
      };
      return this.renovationCalculator.calculate(normalizedRenovationInputs, purchasePrice, purchaseExpenses);
    }

    // Fallback if only renovationBudget was provided (e.g. in tests or legacy scenarios)
    const rawBudget = Math.max(0, inputs.renovationBudget || 0);
    const projectedMarketValue = squareMeters * marketPricePerM2;
    const totalOperationCost = purchasePrice + purchaseExpenses + rawBudget;
    const netEquityCreated = projectedMarketValue - totalOperationCost;
    const equityPercentage = totalOperationCost > 0 ? (netEquityCreated / totalOperationCost) * 100 : 0;

    let financedRenovationAmount = 0;
    if (financeRenovation) {
      financedRenovationAmount = rawBudget * (renovationFinancingPct / 100);
    }
    const unfinancedRenovationAmount = rawBudget - financedRenovationAmount;

    return {
      squareMeters,
      quality: 'custom',
      netBaseBudget: this.round(rawBudget / 1.14),
      vatAmount: this.round((rawBudget / 1.14) * 0.10),
      icioAmount: this.round((rawBudget / 1.14) * 0.04),
      totalRenovationCost: this.round(rawBudget),
      costPerSqMeterWithTaxes: squareMeters > 0 ? this.round(rawBudget / squareMeters) : 0,
      financedRenovationAmount: this.round(financedRenovationAmount),
      unfinancedRenovationAmount: this.round(unfinancedRenovationAmount),
      categoryBreakdown: {
        demolition: this.round(rawBudget * 0.08),
        masonryAndPlaster: this.round(rawBudget * 0.15),
        electrical: this.round(rawBudget * 0.10),
        plumbing: this.round(rawBudget * 0.08),
        hvac: this.round(rawBudget * 0.14),
        windows: this.round(rawBudget * 0.12),
        kitchen: this.round(rawBudget * 0.13),
        bathrooms: this.round(rawBudget * 0.09),
        flooring: this.round(rawBudget * 0.06),
        painting: this.round(rawBudget * 0.05),
      },
      projectedMarketValue: this.round(projectedMarketValue),
      totalOperationCost: this.round(totalOperationCost),
      netEquityCreated: this.round(netEquityCreated),
      equityPercentage: this.round(equityPercentage),
    };
  }

  private computeRawMonthlyPayment(loanCapital: number, totalMonths: number, monthlyRate: number): number {
    if (loanCapital <= 0 || totalMonths <= 0) {
      return 0;
    }
    if (monthlyRate === 0) {
      return loanCapital / totalMonths;
    }
    const factor = Math.pow(1 + monthlyRate, totalMonths);
    return (loanCapital * monthlyRate * factor) / (factor - 1);
  }

  private clampLoanTermYears(value: number | undefined): number {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      return 1;
    }
    return Math.min(50, Math.max(1, value));
  }

  private sanitizeNonNegative(value: number | undefined, fallback: number): number {
    return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : fallback;
  }

  private round(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }
}
