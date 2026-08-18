import type {
  BasisPoints,
  BreakEvenResult,
  Cents,
  ExpensePeriod,
  HourlyStaffRole,
  MealAllocation,
  MenuSalesItem,
  PayrollTaxResult,
  PayrollTaxRule,
  PeriodDrivers,
  ProfitAndLossInput,
  ProfitAndLossResult,
  RevealableItem,
  StaffPayrollResult,
  StudentRevealProjection,
  VarianceResult,
} from "./types";

const BASIS_POINTS = 10_000;

function requireFinite(value: number, name: string): void {
  if (!Number.isFinite(value)) throw new RangeError(`${name} must be finite`);
}

function requireNonNegative(value: number, name: string): void {
  requireFinite(value, name);
  if (value < 0) throw new RangeError(`${name} cannot be negative`);
}

function cents(value: number, name: string): Cents {
  requireFinite(value, name);
  if (!Number.isSafeInteger(value)) throw new RangeError(`${name} must be integer cents`);
  return value;
}

export function dollarsToCents(dollars: number): Cents {
  requireFinite(dollars, "dollars");
  return Math.round((dollars + Number.EPSILON) * 100);
}

export function applyBasisPoints(amountCents: Cents, rateBps: BasisPoints): Cents {
  cents(amountCents, "amountCents");
  requireNonNegative(rateBps, "rateBps");
  return Math.round((amountCents * rateBps) / BASIS_POINTS);
}

export function safeRatioBps(numerator: number, denominator: number): BasisPoints | null {
  requireFinite(numerator, "numerator");
  requireFinite(denominator, "denominator");
  return denominator === 0 ? null : Math.round((numerator / denominator) * BASIS_POINTS);
}

export function calculateCustomerRevenue(
  customersPerDay: number,
  averageTicketCents: Cents,
  operatingDays: number,
): Cents {
  requireNonNegative(customersPerDay, "customersPerDay");
  requireNonNegative(operatingDays, "operatingDays");
  cents(averageTicketCents, "averageTicketCents");
  requireNonNegative(averageTicketCents, "averageTicketCents");
  return Math.round(customersPerDay * averageTicketCents * operatingDays);
}

export function calculateMenuRevenue(items: readonly MenuSalesItem[], operatingDays: number): Cents {
  requireNonNegative(operatingDays, "operatingDays");
  return Math.round(
    items.reduce((total, item) => {
      cents(item.priceCents, "priceCents");
      requireNonNegative(item.priceCents, "priceCents");
      requireNonNegative(item.servingsPerDay, "servingsPerDay");
      return total + item.priceCents * item.servingsPerDay * operatingDays;
    }, 0),
  );
}

export function separateSalesTax(grossCollectedCents: Cents, salesTaxCents: Cents): Cents {
  cents(grossCollectedCents, "grossCollectedCents");
  cents(salesTaxCents, "salesTaxCents");
  requireNonNegative(grossCollectedCents, "grossCollectedCents");
  requireNonNegative(salesTaxCents, "salesTaxCents");
  if (salesTaxCents > grossCollectedCents) throw new RangeError("sales tax cannot exceed gross collected");
  return grossCollectedCents - salesTaxCents;
}

export function normalizeExpenseToAnnual(
  amountCents: Cents,
  period: ExpensePeriod,
  drivers: PeriodDrivers = {},
): Cents {
  cents(amountCents, "amountCents");
  requireNonNegative(amountCents, "amountCents");
  const multiplier: Record<Exclude<ExpensePeriod, "hour" | "transaction" | "day">, number> = {
    week: 52,
    month: 12,
    quarter: 4,
    year: 1,
  };
  if (period === "hour") {
    requireNonNegative(drivers.hoursPerYear ?? Number.NaN, "hoursPerYear");
    return Math.round(amountCents * (drivers.hoursPerYear as number));
  }
  if (period === "transaction") {
    requireNonNegative(drivers.transactionsPerYear ?? Number.NaN, "transactionsPerYear");
    return Math.round(amountCents * (drivers.transactionsPerYear as number));
  }
  if (period === "day") {
    requireNonNegative(drivers.operatingDaysPerYear ?? Number.NaN, "operatingDaysPerYear");
    return Math.round(amountCents * (drivers.operatingDaysPerYear as number));
  }
  return amountCents * multiplier[period];
}

export function annualToMonthly(annualCents: Cents): Cents {
  cents(annualCents, "annualCents");
  return Math.round(annualCents / 12);
}

export const annualizeCost = normalizeExpenseToAnnual;

export function monthlyCost(annualCents: Cents): Cents {
  return annualToMonthly(annualCents);
}

export function weeklyCost(annualCents: Cents): Cents {
  cents(annualCents, "annualCents");
  return Math.round(annualCents / 52);
}

export function calculateFoodCostPercentage(ingredientCostCents: Cents, sellingPriceCents: Cents): BasisPoints | null {
  cents(ingredientCostCents, "ingredientCostCents");
  cents(sellingPriceCents, "sellingPriceCents");
  requireNonNegative(ingredientCostCents, "ingredientCostCents");
  requireNonNegative(sellingPriceCents, "sellingPriceCents");
  return safeRatioBps(ingredientCostCents, sellingPriceCents);
}

export function calculateContribution(sellingPriceCents: Cents, ingredientCostCents: Cents): Cents {
  cents(sellingPriceCents, "sellingPriceCents");
  cents(ingredientCostCents, "ingredientCostCents");
  requireNonNegative(sellingPriceCents, "sellingPriceCents");
  requireNonNegative(ingredientCostCents, "ingredientCostCents");
  return sellingPriceCents - ingredientCostCents;
}

export function calculatePayrollTax(wagesCents: Cents, rule: PayrollTaxRule): PayrollTaxResult {
  cents(wagesCents, "wagesCents");
  requireNonNegative(wagesCents, "wagesCents");
  requireNonNegative(rule.employerRateBps, "employerRateBps");
  const wageBase = rule.taxableWageBaseCents ?? wagesCents;
  cents(wageBase, "taxableWageBaseCents");
  requireNonNegative(wageBase, "taxableWageBaseCents");
  const taxableWagesCents = rule.exempt ? 0 : Math.min(wagesCents, wageBase);
  return {
    ruleId: rule.id,
    taxableWagesCents,
    employerTaxCents: applyBasisPoints(taxableWagesCents, rule.employerRateBps),
  };
}

export function calculateHourlyStaffPayroll(
  role: HourlyStaffRole,
  taxRules: readonly PayrollTaxRule[],
): StaffPayrollResult {
  requireNonNegative(role.employeeCount, "employeeCount");
  if (!Number.isInteger(role.employeeCount)) throw new RangeError("employeeCount must be an integer");
  cents(role.hourlyRateCents, "hourlyRateCents");
  requireNonNegative(role.hourlyRateCents, "hourlyRateCents");
  requireNonNegative(role.regularHoursPerWeek, "regularHoursPerWeek");
  requireNonNegative(role.overtimeHoursPerWeek, "overtimeHoursPerWeek");
  const weeks = role.weeksPerYear ?? 52;
  const overtimeMultiplierBps = role.overtimeMultiplierBps ?? 15_000;
  requireNonNegative(weeks, "weeksPerYear");
  requireNonNegative(overtimeMultiplierBps, "overtimeMultiplierBps");
  const regularPerEmployee = Math.round(role.hourlyRateCents * role.regularHoursPerWeek * weeks);
  const overtimeRate = applyBasisPoints(role.hourlyRateCents, overtimeMultiplierBps);
  const overtimePerEmployee = Math.round(overtimeRate * role.overtimeHoursPerWeek * weeks);
  const wagesPerEmployee = regularPerEmployee + overtimePerEmployee;
  const taxes = taxRules.map((rule) => {
    const perEmployee = calculatePayrollTax(wagesPerEmployee, rule);
    return {
      ...perEmployee,
      taxableWagesCents: perEmployee.taxableWagesCents * role.employeeCount,
      employerTaxCents: perEmployee.employerTaxCents * role.employeeCount,
    };
  });
  const regularWagesCents = regularPerEmployee * role.employeeCount;
  const overtimeWagesCents = overtimePerEmployee * role.employeeCount;
  const totalWagesCents = regularWagesCents + overtimeWagesCents;
  const totalEmployerTaxesCents = taxes.reduce((sum, tax) => sum + tax.employerTaxCents, 0);
  return {
    regularWagesCents,
    overtimeWagesCents,
    totalWagesCents,
    taxes,
    totalEmployerTaxesCents,
    totalEmployerLaborCostCents: totalWagesCents + totalEmployerTaxesCents,
  };
}

export function calculateProfitAndLoss(input: ProfitAndLossInput): ProfitAndLossResult {
  for (const [name, value] of Object.entries(input)) {
    if (value !== undefined) requireNonNegative(value, name);
  }
  const grossProfitCents = input.revenueCents - input.costOfGoodsSoldCents;
  const primeCostCents = input.costOfGoodsSoldCents + input.directLaborCents + input.payrollBurdenCents;
  const totalOperatingCostsCents = primeCostCents + input.operatingExpensesCents;
  const operatingProfitCents = input.revenueCents - totalOperatingCostsCents;
  const totalLabor = input.directLaborCents + input.payrollBurdenCents;
  return {
    ...input,
    grossProfitCents,
    primeCostCents,
    totalOperatingCostsCents,
    operatingProfitCents,
    grossMarginBps: safeRatioBps(grossProfitCents, input.revenueCents),
    foodCostBps: safeRatioBps(input.costOfGoodsSoldCents, input.revenueCents),
    laborBps: safeRatioBps(totalLabor, input.revenueCents),
    primeCostBps: safeRatioBps(primeCostCents, input.revenueCents),
    operatingMarginBps: safeRatioBps(operatingProfitCents, input.revenueCents),
    revenuePerSeatCents: input.seats ? Math.round(input.revenueCents / input.seats) : null,
    revenuePerCustomerCents: input.customers ? Math.round(input.revenueCents / input.customers) : null,
    laborCostPerCustomerCents: input.customers ? Math.round(totalLabor / input.customers) : null,
  };
}

export function calculateVariance(studentEstimateCents: Cents, modeledValueCents: Cents): VarianceResult {
  cents(studentEstimateCents, "studentEstimateCents");
  cents(modeledValueCents, "modeledValueCents");
  const differenceCents = modeledValueCents - studentEstimateCents;
  return {
    differenceCents,
    percentageDifferenceBps: safeRatioBps(differenceCents, studentEstimateCents),
  };
}

export function calculateBreakEven(
  fixedCostsCents: Cents,
  variableCostBps: BasisPoints,
  averageTicketCents?: Cents,
  operatingDaysPerYear?: number,
): BreakEvenResult {
  cents(fixedCostsCents, "fixedCostsCents");
  requireNonNegative(fixedCostsCents, "fixedCostsCents");
  requireNonNegative(variableCostBps, "variableCostBps");
  const contributionMarginBps = BASIS_POINTS - variableCostBps;
  if (contributionMarginBps <= 0) {
    return {
      hasFiniteBreakEven: false,
      contributionMarginBps,
      reason: "NO_FINITE_BREAK_EVEN_POINT",
      breakEvenRevenueCents: null,
      breakEvenCustomersPerDay: null,
    };
  }
  const breakEvenRevenueCents = Math.ceil((fixedCostsCents * BASIS_POINTS) / contributionMarginBps);
  let breakEvenCustomersPerDay: number | null = null;
  if (averageTicketCents !== undefined && operatingDaysPerYear !== undefined) {
    requireNonNegative(averageTicketCents, "averageTicketCents");
    requireNonNegative(operatingDaysPerYear, "operatingDaysPerYear");
    if (averageTicketCents > 0 && operatingDaysPerYear > 0) {
      breakEvenCustomersPerDay = breakEvenRevenueCents / averageTicketCents / operatingDaysPerYear;
    }
  }
  return { hasFiniteBreakEven: true, contributionMarginBps, breakEvenRevenueCents, breakEvenCustomersPerDay };
}

export function allocateMealPurchase(
  purchaseCents: Cents,
  annualRevenueCents: Cents,
  annualCosts: Omit<MealAllocation, "operatingProfit">,
): MealAllocation {
  cents(purchaseCents, "purchaseCents");
  cents(annualRevenueCents, "annualRevenueCents");
  requireNonNegative(purchaseCents, "purchaseCents");
  if (annualRevenueCents <= 0) throw new RangeError("annualRevenueCents must be greater than zero");
  const entries = Object.entries(annualCosts) as [keyof typeof annualCosts, Cents][];
  const allocation = {} as MealAllocation;
  let allocated = 0;
  for (const [category, annualCost] of entries) {
    cents(annualCost, category);
    requireNonNegative(annualCost, category);
    const share = Math.round((purchaseCents * annualCost) / annualRevenueCents);
    allocation[category] = share;
    allocated += share;
  }
  allocation.operatingProfit = purchaseCents - allocated;
  return allocation;
}

export function projectRevealForStudent(item: RevealableItem): StudentRevealProjection {
  const projection: StudentRevealProjection = {
    id: item.id,
    label: item.label,
    studentEstimateCents: item.studentEstimateCents,
  };
  if (item.visibility === "value" || item.visibility === "explanation") {
    projection.modeledValueCents = item.modeledValueCents;
  }
  if (item.visibility === "explanation") {
    projection.explanation = item.explanation;
    projection.sourceName = item.sourceName;
    projection.sourceUrl = item.sourceUrl;
  }
  return projection;
}
