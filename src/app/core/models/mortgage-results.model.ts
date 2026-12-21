import { PropertyTaxRegime } from './mortgage-inputs.model';
import { RenovationResults } from './renovation.model';

export type PaymentDiagnosis = 'APPROVED' | 'RISK';
export type LiquidityDiagnosis = 'SUFFICIENT' | 'INSUFFICIENT';

export interface MortgageResults {
  // Financing outputs
  loanCapital: number; // Préstamo para el inmueble
  totalLoanCapital: number; // Préstamo total (inmueble + parte de reforma financiada)
  financedRenovationAmount: number; // Importe de reforma financiada en hipoteca
  monthlyPayment: number;
  totalInterest: number;
  totalLoanCost: number;

  // Expenses & Upfront Capital outputs
  propertyTaxRegime: PropertyTaxRegime;
  downPayment: number;
  itpAmount: number;
  newBuildVatAmount: number;
  newBuildAjdAmount: number;
  totalPurchaseTaxAmount: number;
  effectivePurchaseTaxRate: number;
  totalPurchaseExpenses: number;
  unfinancedRenovationAmount: number; // Reforma a pagar de fondos propios
  totalInitialCapitalNeeded: number;
  totalProjectCost: number;
  liquidityDifference: number; // positive = surplus, negative = deficit
  unfundedInitialCashGap: number; // 0 if sufficient, or abs(liquidityDifference) if insufficient

  // Renovation & Equity Projections
  renovationResults: RenovationResults;
  projectedMarketValue: number; // Valor de mercado del piso terminado
  netEquityCreated: number; // Plusvalía neta latente
  equityPercentage: number; // Margen sobre coste total (%)

  // Income, Risk Ratios & Diagnostics
  monthlyNetIncome: number;
  recommendedDebtLimit: number; // 35% of net monthly income
  debtToIncomeRatio: number; // in % (mortgage payment only)
  monthlyFixedHousingExpenses: number; // community fee + prorated annual IBI and insurances
  totalMonthlyHousingOutlay: number; // monthlyPayment + monthlyFixedHousingExpenses
  totalHousingEffortRatio: number; // in % (totalMonthlyHousingOutlay / monthlyNetIncome)
  netDisposableIncome: number; // monthlyNetIncome - totalMonthlyHousingOutlay
  paymentDiagnosis: PaymentDiagnosis;
  liquidityDiagnosis: LiquidityDiagnosis;
}

