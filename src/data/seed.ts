import type { DemoScenarioRecord, ScenarioState } from '../types/scenario'

export const initialScenario: ScenarioState = {
  restaurant: {
    name: 'The Corner Table', state: 'OH', city: 'Dayton', zip: '45402', type: 'Fast Casual', seats: 48, squareFeet: 2200,
    daysOpen: 6, openingTime: '11:00', closingTime: '21:00', breakfast: false, lunch: true, dinner: true,
    alcohol: false, takeout: true, delivery: false, ownerWorks: true,
  },
  menu: [
    { id: 'tomato-melt', name: 'Tomato Melt', category: 'Entrée', priceCents: 1400, ingredientCostCents: 420, servingsPerDay: 42 },
    { id: 'market-bowl', name: 'Market Bowl', category: 'Entrée', priceCents: 1600, ingredientCostCents: 510, servingsPerDay: 30 },
    { id: 'citrus-soda', name: 'Citrus Soda', category: 'Beverage', priceCents: 400, ingredientCostCents: 65, servingsPerDay: 55 },
  ],
  customers: { averagePartySize: 2.4, tableDurationMinutes: 68, occupancyPercent: 72, tableTurns: 2.5, customersPerDay: 118 },
  staff: [
    { id: 'manager', role: 'Manager', employeeCount: 1, hourlyRateCents: 2200, regularHoursPerWeek: 40, overtimeHoursPerWeek: 4, tipped: false },
    { id: 'cook', role: 'Cook', employeeCount: 2, hourlyRateCents: 1700, regularHoursPerWeek: 36, overtimeHoursPerWeek: 0, tipped: false },
    { id: 'server', role: 'Server', employeeCount: 3, hourlyRateCents: 1300, regularHoursPerWeek: 28, overtimeHoursPerWeek: 0, tipped: true },
  ],
  expenses: [
    { id: 'rent', category: 'Occupancy', label: 'Base Rent', amountCents: 520000, period: 'month' },
    { id: 'electricity', category: 'Utilities', label: 'Electricity', amountCents: 180000, period: 'month' },
    { id: 'liability', category: 'Insurance', label: 'General Liability', amountCents: 720000, period: 'year' },
    { id: 'janitorial', category: 'Cleaning', label: 'Janitorial Labor', amountCents: 110000, period: 'month' },
    { id: 'accounting', category: 'Technology & Professional', label: 'Accounting', amountCents: 80000, period: 'month' },
  ],
  locked: false,
  submittedAt: null,
  reveal: { values: false, explanations: false, simulator: false },
}

export const initialDemoScenarios: DemoScenarioRecord[] = [
  { id: 'corner-table', name: 'The Corner Table', updatedAt: '2026-08-08', archived: false, studentCount: 8 },
  { id: 'lunch-counter', name: 'Lunch Counter Exercise', updatedAt: '2026-08-07', archived: false, studentCount: 0 },
]
