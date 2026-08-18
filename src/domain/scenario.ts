import { calculateBreakEven, calculateHourlyStaffPayroll, calculateMenuRevenue, calculateProfitAndLoss, normalizeExpenseToAnnual } from './calculations'
import type { BasisPoints } from './types'
import type { ExpenseCategory, ScenarioMetrics, ScenarioState } from '../types/scenario'

const categories: ExpenseCategory[] = ['Occupancy', 'Utilities', 'Food & Consumables', 'Insurance', 'Cleaning', 'Maintenance', 'Technology & Professional']

export function operatingHours(openingTime: string, closingTime: string): number {
  const [openHour = 0, openMinute = 0] = openingTime.split(':').map(Number)
  const [closeHour = 0, closeMinute = 0] = closingTime.split(':').map(Number)
  const open = openHour * 60 + openMinute
  const close = closeHour * 60 + closeMinute
  if (!Number.isFinite(open) || !Number.isFinite(close) || close <= open) return 0
  return (close - open) / 60
}

export function calculateScenarioMetrics(scenario: ScenarioState): ScenarioMetrics {
  const operatingDaysPerYear = scenario.restaurant.daysOpen * 52
  const hoursPerDay = operatingHours(scenario.restaurant.openingTime, scenario.restaurant.closingTime)
  const operatingHoursPerYear = hoursPerDay * operatingDaysPerYear
  const theoreticalTableTurnsPerDay = scenario.customers.tableDurationMinutes > 0
    ? (hoursPerDay * 60) / scenario.customers.tableDurationMinutes
    : 0
  const theoreticalCustomersPerDay = scenario.restaurant.seats * theoreticalTableTurnsPerDay
  const utilizationCustomersPerDay = scenario.restaurant.seats
    * scenario.customers.tableTurns
    * (scenario.customers.occupancyPercent / 100)
  const expectedPartiesPerDay = scenario.customers.averagePartySize > 0
    ? scenario.customers.customersPerDay / scenario.customers.averagePartySize
    : 0
  const daily = scenario.customers.customersPerDay
  const expectedCustomers = { daily, weekly: daily * scenario.restaurant.daysOpen, monthly: daily * operatingDaysPerYear / 12, annual: daily * operatingDaysPerYear }
  const menuDailyRevenueCents = calculateMenuRevenue(scenario.menu, 1)
  const menuDailyFoodCostCents = scenario.menu.reduce((sum, item) => sum + item.ingredientCostCents * item.servingsPerDay, 0)
  const annualRevenueCents = calculateMenuRevenue(scenario.menu, operatingDaysPerYear)
  const annualFoodCostCents = Math.round(menuDailyFoodCostCents * operatingDaysPerYear)
  const annualDirectWagesCents = scenario.staff.reduce((sum, role) => sum + calculateHourlyStaffPayroll({
    id: role.id,
    employeeCount: role.employeeCount,
    hourlyRateCents: role.hourlyRateCents,
    regularHoursPerWeek: role.regularHoursPerWeek,
    overtimeHoursPerWeek: role.overtimeHoursPerWeek,
  }, []).totalWagesCents, 0)
  const expenseByCategory = Object.fromEntries(categories.map((category) => [category, 0])) as Record<ExpenseCategory, number>
  for (const expense of scenario.expenses) {
    expenseByCategory[expense.category] += normalizeExpenseToAnnual(expense.amountCents, expense.period, {
      hoursPerYear: operatingHoursPerYear,
      transactionsPerYear: expectedCustomers.annual,
      operatingDaysPerYear,
    })
  }
  const annualExpenseCents = Object.values(expenseByCategory).reduce((sum, amount) => sum + amount, 0)
  const averageTicketCents = expectedCustomers.annual > 0 ? Math.round(annualRevenueCents / expectedCustomers.annual) : 0
  const pnl = calculateProfitAndLoss({
    revenueCents: annualRevenueCents,
    costOfGoodsSoldCents: annualFoodCostCents,
    directLaborCents: annualDirectWagesCents,
    payrollBurdenCents: 0,
    operatingExpensesCents: annualExpenseCents,
    seats: scenario.restaurant.seats,
    customers: expectedCustomers.annual,
  })
  return { operatingDaysPerYear, operatingHoursPerYear, theoreticalTableTurnsPerDay, theoreticalCustomersPerDay, utilizationCustomersPerDay, expectedPartiesPerDay, expectedCustomers, menuDailyRevenueCents, menuDailyFoodCostCents, annualRevenueCents, annualFoodCostCents, annualDirectWagesCents, annualExpenseCents, expenseByCategory, averageTicketCents, pnl }
}

export function scenarioBreakEven(metrics: ScenarioMetrics) {
  const variableCostBps = metrics.pnl.foodCostBps ?? 0
  return calculateBreakEven(
    metrics.annualDirectWagesCents + metrics.annualExpenseCents,
    Math.max(0, variableCostBps) as BasisPoints,
    metrics.averageTicketCents,
    metrics.operatingDaysPerYear,
  )
}
