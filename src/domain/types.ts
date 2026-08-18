export type Cents = number;
export type BasisPoints = number;

export type ExpensePeriod =
  | "hour"
  | "transaction"
  | "day"
  | "week"
  | "month"
  | "quarter"
  | "year";

export interface PeriodDrivers {
  hoursPerYear?: number;
  transactionsPerYear?: number;
  operatingDaysPerYear?: number;
}

export interface MenuSalesItem {
  priceCents: Cents;
  servingsPerDay: number;
}

export interface PayrollTaxRule {
  id: string;
  employerRateBps: BasisPoints;
  taxableWageBaseCents?: Cents;
  exempt?: boolean;
}

export interface HourlyStaffRole {
  id: string;
  employeeCount: number;
  hourlyRateCents: Cents;
  regularHoursPerWeek: number;
  overtimeHoursPerWeek: number;
  overtimeMultiplierBps?: BasisPoints;
  weeksPerYear?: number;
}

export interface PayrollTaxResult {
  ruleId: string;
  taxableWagesCents: Cents;
  employerTaxCents: Cents;
}

export interface StaffPayrollResult {
  regularWagesCents: Cents;
  overtimeWagesCents: Cents;
  totalWagesCents: Cents;
  taxes: PayrollTaxResult[];
  totalEmployerTaxesCents: Cents;
  totalEmployerLaborCostCents: Cents;
}

export interface ProfitAndLossInput {
  revenueCents: Cents;
  costOfGoodsSoldCents: Cents;
  directLaborCents: Cents;
  payrollBurdenCents: Cents;
  operatingExpensesCents: Cents;
  seats?: number;
  customers?: number;
}

export interface ProfitAndLossResult extends ProfitAndLossInput {
  grossProfitCents: Cents;
  primeCostCents: Cents;
  totalOperatingCostsCents: Cents;
  operatingProfitCents: Cents;
  grossMarginBps: BasisPoints | null;
  foodCostBps: BasisPoints | null;
  laborBps: BasisPoints | null;
  primeCostBps: BasisPoints | null;
  operatingMarginBps: BasisPoints | null;
  revenuePerSeatCents: Cents | null;
  revenuePerCustomerCents: Cents | null;
  laborCostPerCustomerCents: Cents | null;
}

export interface VarianceResult {
  differenceCents: Cents;
  percentageDifferenceBps: BasisPoints | null;
}

export type BreakEvenResult =
  | {
      hasFiniteBreakEven: true;
      contributionMarginBps: BasisPoints;
      breakEvenRevenueCents: Cents;
      breakEvenCustomersPerDay: number | null;
    }
  | {
      hasFiniteBreakEven: false;
      contributionMarginBps: BasisPoints;
      reason: "NO_FINITE_BREAK_EVEN_POINT";
      breakEvenRevenueCents: null;
      breakEvenCustomersPerDay: null;
    };

export type AllocationCategory =
  | "food"
  | "directLabor"
  | "payrollBurden"
  | "occupancy"
  | "utilities"
  | "insurance"
  | "transactionCosts"
  | "cleaningMaintenance"
  | "otherOverhead"
  | "operatingProfit";

export type MealAllocation = Record<AllocationCategory, Cents>;

export type RevealVisibility = "hidden" | "value" | "explanation";

export interface RevealableItem {
  id: string;
  label: string;
  studentEstimateCents: Cents;
  modeledValueCents: Cents;
  explanation: string;
  sourceName?: string;
  sourceUrl?: string;
  visibility: RevealVisibility;
}

export interface StudentRevealProjection {
  id: string;
  label: string;
  studentEstimateCents: Cents;
  modeledValueCents?: Cents;
  explanation?: string;
  sourceName?: string;
  sourceUrl?: string;
}
