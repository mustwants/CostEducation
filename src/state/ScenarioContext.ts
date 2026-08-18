import { createContext } from 'react'
import type { DemoScenarioRecord, ScenarioMetrics, ScenarioState } from '../types/scenario'

export interface ScenarioContextValue {
  scenario: ScenarioState
  metrics: ScenarioMetrics
  demoScenarios: DemoScenarioRecord[]
  updateRestaurant: <K extends keyof ScenarioState['restaurant']>(key: K, value: ScenarioState['restaurant'][K]) => void
  updateCustomers: <K extends keyof ScenarioState['customers']>(key: K, value: ScenarioState['customers'][K]) => void
  setMenu: (menu: ScenarioState['menu']) => void
  setStaff: (staff: ScenarioState['staff']) => void
  setExpenses: (expenses: ScenarioState['expenses']) => void
  submit: () => void
  resetSubmission: () => void
  setReveal: (key: keyof ScenarioState['reveal'], value: boolean) => void
  createDemoScenario: (name: string) => void
  duplicateDemoScenario: (id: string) => void
  renameDemoScenario: (id: string, name: string) => void
  archiveDemoScenario: (id: string) => void
}

export const ScenarioContext = createContext<ScenarioContextValue | null>(null)
