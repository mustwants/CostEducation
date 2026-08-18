import { describe, expect, it } from "vitest";
import {
  allocateMealPurchase,
  annualToMonthly,
  calculateBreakEven,
  calculateCustomerRevenue,
  calculateHourlyStaffPayroll,
  calculateMenuRevenue,
  calculatePayrollTax,
  calculateProfitAndLoss,
  calculateVariance,
  calculateContribution,
  calculateFoodCostPercentage,
  dollarsToCents,
  monthlyCost,
  normalizeExpenseToAnnual,
  projectRevealForStudent,
  separateSalesTax,
  weeklyCost,
} from "./calculations";
import { calculateScenarioMetrics } from "./scenario";
import { initialScenario } from "../data/seed";

describe("money and revenue", () => {
  it("converts dollars to integer cents deterministically", () => {
    expect(dollarsToCents(10.235)).toBe(1024);
  });

  it("calculates customer and menu revenue without combining the models", () => {
    expect(calculateCustomerRevenue(100, 2_000, 300)).toBe(60_000_000);
    expect(calculateMenuRevenue([{ priceCents: 2_000, servingsPerDay: 100 }], 300)).toBe(60_000_000);
  });

  it("excludes customer-collected sales tax from revenue", () => {
    expect(separateSalesTax(10_600, 600)).toBe(10_000);
  });
});

describe("expense normalization", () => {
  it("normalizes monthly, annual, fixed, and variable expenses", () => {
    expect(normalizeExpenseToAnnual(100_00, "month")).toBe(1_200_00);
    expect(annualToMonthly(1_200_00)).toBe(100_00);
    expect(normalizeExpenseToAnnual(30, "transaction", { transactionsPerYear: 10_000 })).toBe(300_000);
    expect(normalizeExpenseToAnnual(2_500_00, "year")).toBe(2_500_00);
  });

  it("normalizes hourly, daily, weekly, and quarterly periods", () => {
    expect(normalizeExpenseToAnnual(2_000, "hour", { hoursPerYear: 100 })).toBe(200_000);
    expect(normalizeExpenseToAnnual(1_000, "day", { operatingDaysPerYear: 300 })).toBe(300_000);
    expect(normalizeExpenseToAnnual(10_000, "week")).toBe(520_000);
    expect(normalizeExpenseToAnnual(25_000, "quarter")).toBe(100_000);
    expect(monthlyCost(1_200_00)).toBe(100_00);
    expect(weeklyCost(5_200_00)).toBe(100_00);
  });

  it("rejects missing variable-period drivers and negative costs", () => {
    expect(() => normalizeExpenseToAnnual(100, "day")).toThrow(RangeError);
    expect(() => normalizeExpenseToAnnual(-1, "year")).toThrow(RangeError);
  });
});

describe("menu economics", () => {
  it("calculates food cost percentage and contribution", () => {
    expect(calculateFoodCostPercentage(400, 1_600)).toBe(2_500);
    expect(calculateContribution(1_600, 400)).toBe(1_200);
  });

  it("returns a safe ratio state for a zero selling price", () => {
    expect(calculateFoodCostPercentage(0, 0)).toBeNull();
  });
});

describe("payroll", () => {
  it("calculates Social Security, Medicare, and capped wage bases", () => {
    expect(calculatePayrollTax(100_000_00, { id: "fica", employerRateBps: 620 })).toMatchObject({
      taxableWagesCents: 100_000_00,
      employerTaxCents: 6_200_00,
    });
    expect(calculatePayrollTax(100_000_00, { id: "futa", employerRateBps: 60, taxableWageBaseCents: 7_000_00 })).toMatchObject({
      taxableWagesCents: 7_000_00,
      employerTaxCents: 4_200,
    });
    expect(calculatePayrollTax(100_000_00, { id: "medicare", employerRateBps: 145 }).employerTaxCents).toBe(1_450_00);
  });

  it("calculates overtime and applies wage caps per employee", () => {
    const result = calculateHourlyStaffPayroll(
      { id: "cook", employeeCount: 2, hourlyRateCents: 2_000, regularHoursPerWeek: 40, overtimeHoursPerWeek: 5 },
      [{ id: "futa", employerRateBps: 60, taxableWageBaseCents: 7_000_00 }],
    );
    expect(result.regularWagesCents).toBe(8_320_000);
    expect(result.overtimeWagesCents).toBe(1_560_000);
    expect(result.taxes[0]?.taxableWagesCents).toBe(1_400_000);
  });

  it("returns zero payroll for zero wages", () => {
    const result = calculateHourlyStaffPayroll(
      { id: "host", employeeCount: 1, hourlyRateCents: 0, regularHoursPerWeek: 40, overtimeHoursPerWeek: 0 },
      [{ id: "fica", employerRateBps: 620 }],
    );
    expect(result.totalEmployerLaborCostCents).toBe(0);
  });
});

describe("profit, variance, and break-even", () => {
  it("calculates gross profit, operating profit, and margins", () => {
    const result = calculateProfitAndLoss({
      revenueCents: 100_000,
      costOfGoodsSoldCents: 30_000,
      directLaborCents: 25_000,
      payrollBurdenCents: 2_500,
      operatingExpensesCents: 20_000,
    });
    expect(result.grossProfitCents).toBe(70_000);
    expect(result.operatingProfitCents).toBe(22_500);
    expect(result.operatingMarginBps).toBe(2_250);
  });

  it("handles zero estimate variance without Infinity or NaN", () => {
    expect(calculateVariance(0, 4_250_00)).toEqual({ differenceCents: 4_250_00, percentageDifferenceBps: null });
  });

  it("calculates finite break-even and rejects zero or negative contribution", () => {
    expect(calculateBreakEven(40_000_00, 6_000)).toMatchObject({
      hasFiniteBreakEven: true,
      contributionMarginBps: 4_000,
      breakEvenRevenueCents: 100_000_00,
    });
    expect(calculateBreakEven(40_000_00, 10_000)).toMatchObject({ hasFiniteBreakEven: false });
    expect(calculateBreakEven(40_000_00, 11_000)).toMatchObject({ hasFiniteBreakEven: false });
  });
});

describe("meal allocation and reveal projection", () => {
  it("allocates a scenario-derived $20 purchase exactly, including profit", () => {
    const allocation = allocateMealPurchase(2_000, 100_000, {
      food: 30_000,
      directLabor: 20_000,
      payrollBurden: 2_000,
      occupancy: 10_000,
      utilities: 5_000,
      insurance: 2_000,
      transactionCosts: 3_000,
      cleaningMaintenance: 3_000,
      otherOverhead: 5_000,
    });
    expect(allocation.food).toBe(600);
    expect(Object.values(allocation).reduce((sum, value) => sum + value, 0)).toBe(2_000);
    expect(allocation.operatingProfit).toBe(400);
  });

  const item = {
    id: "rent",
    label: "Rent",
    studentEstimateCents: 100_000,
    modeledValueCents: 164_000,
    explanation: "Scenario lease assumption",
    sourceName: "Instructor scenario",
  } as const;

  it("does not project hidden modeled values to students", () => {
    expect(projectRevealForStudent({ ...item, visibility: "hidden" })).toEqual({
      id: "rent",
      label: "Rent",
      studentEstimateCents: 100_000,
    });
  });

  it("projects values and explanations according to independent reveal level", () => {
    expect(projectRevealForStudent({ ...item, visibility: "value" })).not.toHaveProperty("explanation");
    expect(projectRevealForStudent({ ...item, visibility: "explanation" })).toMatchObject({
      modeledValueCents: 164_000,
      explanation: "Scenario lease assumption",
    });
  });
});

describe("restaurant capacity", () => {
  it("distinguishes theoretical capacity from occupancy and table-turn utilization", () => {
    const scenario = structuredClone(initialScenario);
    scenario.restaurant.seats = 40;
    scenario.restaurant.openingTime = "10:00";
    scenario.restaurant.closingTime = "20:00";
    scenario.customers.tableDurationMinutes = 60;
    scenario.customers.tableTurns = 2;
    scenario.customers.occupancyPercent = 50;
    scenario.customers.averagePartySize = 2;
    scenario.customers.customersPerDay = 60;
    const metrics = calculateScenarioMetrics(scenario);
    expect(metrics.theoreticalTableTurnsPerDay).toBe(10);
    expect(metrics.theoreticalCustomersPerDay).toBe(400);
    expect(metrics.utilizationCustomersPerDay).toBe(40);
    expect(metrics.expectedPartiesPerDay).toBe(30);
  });
});
