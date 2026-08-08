import type { ExpensePeriod, ProfitAndLossResult } from '../domain/types'

export const restaurantTypes = ['Full Service', 'Fast Casual', 'Counter Service', 'Café', 'Diner', 'Bar & Grill'] as const
export const menuCategories = ['Entrée', 'Appetizer', 'Side', 'Beverage', 'Dessert', 'Alcohol', 'Other'] as const
export const staffRoleNames = ['Manager', 'Assistant Manager', 'Cook', 'Prep Cook', 'Dishwasher', 'Server', 'Host', 'Bartender', 'Busser', 'Cleaner', 'Other'] as const

export type RestaurantType = (typeof restaurantTypes)[number]
export type MenuCategory = (typeof menuCategories)[number]
export type StaffRoleName = (typeof staffRoleNames)[number]

export interface RestaurantProfile {
  name: string
  state: string
  city: string
  zip: string
  type: RestaurantType
  seats: number
  squareFeet: number
  daysOpen: number
  openingTime: string
  closingTime: string
  breakfast: boolean
  lunch: boolean
  dinner: boolean
  alcohol: boolean
  takeout: boolean
  delivery: boolean
  ownerWorks: boolean
}

export interface MenuItem {
  id: string
  name: string
  category: MenuCategory
  priceCents: number
  ingredientCostCents: number
  servingsPerDay: number
}

export interface CustomerAssumptions {
  averagePartySize: number
  tableDurationMinutes: number
  occupancyPercent: number
  tableTurns: number
  customersPerDay: number
}

export interface StaffRole {
  id: string
  role: StaffRoleName
  employeeCount: number
  hourlyRateCents: number
  regularHoursPerWeek: number
  overtimeHoursPerWeek: number
  tipped: boolean
}

export type ExpenseCategory = 'Occupancy' | 'Utilities' | 'Food & Consumables' | 'Insurance' | 'Cleaning' | 'Maintenance' | 'Technology & Professional'

export interface ExpenseItem {
  id: string
  category: ExpenseCategory
  label: string
  amountCents: number
  period: ExpensePeriod
}

export interface RevealState {
  values: boolean
  explanations: boolean
  simulator: boolean
}

export interface ScenarioState {
  restaurant: RestaurantProfile
  menu: MenuItem[]
  customers: CustomerAssumptions
  staff: StaffRole[]
  expenses: ExpenseItem[]
  locked: boolean
  submittedAt: string | null
  reveal: RevealState
}

export interface ScenarioMetrics {
  operatingDaysPerYear: number
  operatingHoursPerYear: number
  theoreticalTableTurnsPerDay: number
  theoreticalCustomersPerDay: number
  utilizationCustomersPerDay: number
  expectedPartiesPerDay: number
  expectedCustomers: { daily: number; weekly: number; monthly: number; annual: number }
  menuDailyRevenueCents: number
  menuDailyFoodCostCents: number
  annualRevenueCents: number
  annualFoodCostCents: number
  annualDirectWagesCents: number
  annualExpenseCents: number
  expenseByCategory: Record<ExpenseCategory, number>
  averageTicketCents: number
  pnl: ProfitAndLossResult
}

export interface DemoScenarioRecord {
  id: string
  name: string
  updatedAt: string
  archived: boolean
  studentCount: number
}
