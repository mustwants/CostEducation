import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { initialDemoScenarios, initialScenario } from '../data/seed'
import { calculateScenarioMetrics } from '../domain/scenario'
import type { DemoScenarioRecord, ScenarioState } from '../types/scenario'
import { ScenarioContext } from './ScenarioContext'

const STORAGE_KEY = 'costeducation:restaurant-demo:v1'
const SCENARIOS_KEY = 'costeducation:instructor-scenarios:v1'

function readStored<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) as T : fallback
  } catch {
    return fallback
  }
}

function makeId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`
}

export function ScenarioProvider({ children }: { children: ReactNode }) {
  const [scenario, setScenario] = useState<ScenarioState>(() => readStored(STORAGE_KEY, initialScenario))
  const [demoScenarios, setDemoScenarios] = useState<DemoScenarioRecord[]>(() => readStored(SCENARIOS_KEY, initialDemoScenarios))
  const metrics = useMemo(() => calculateScenarioMetrics(scenario), [scenario])

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(scenario)), [scenario])
  useEffect(() => localStorage.setItem(SCENARIOS_KEY, JSON.stringify(demoScenarios)), [demoScenarios])

  const value = useMemo(() => ({
    scenario,
    metrics,
    demoScenarios,
    updateRestaurant: <K extends keyof ScenarioState['restaurant'],>(key: K, next: ScenarioState['restaurant'][K]) => setScenario((current) => ({ ...current, restaurant: { ...current.restaurant, [key]: next } })),
    updateCustomers: <K extends keyof ScenarioState['customers'],>(key: K, next: ScenarioState['customers'][K]) => setScenario((current) => ({ ...current, customers: { ...current.customers, [key]: next } })),
    setMenu: (menu: ScenarioState['menu']) => setScenario((current) => ({ ...current, menu })),
    setStaff: (staff: ScenarioState['staff']) => setScenario((current) => ({ ...current, staff })),
    setExpenses: (expenses: ScenarioState['expenses']) => setScenario((current) => ({ ...current, expenses })),
    submit: () => setScenario((current) => ({ ...current, locked: true, submittedAt: new Date().toISOString() })),
    resetSubmission: () => setScenario((current) => ({ ...current, locked: false, submittedAt: null, reveal: { values: false, explanations: false, simulator: false } })),
    setReveal: (key: keyof ScenarioState['reveal'], next: boolean) => setScenario((current) => ({ ...current, reveal: { ...current.reveal, [key]: next } })),
    createDemoScenario: (name: string) => setDemoScenarios((current) => [...current, { id: makeId(), name, updatedAt: new Date().toISOString().slice(0, 10), archived: false, studentCount: 0 }]),
    duplicateDemoScenario: (id: string) => setDemoScenarios((current) => {
      const source = current.find((item) => item.id === id)
      return source ? [...current, { ...source, id: makeId(), name: `${source.name} copy`, updatedAt: new Date().toISOString().slice(0, 10), studentCount: 0 }] : current
    }),
    renameDemoScenario: (id: string, name: string) => setDemoScenarios((current) => current.map((item) => item.id === id ? { ...item, name, updatedAt: new Date().toISOString().slice(0, 10) } : item)),
    archiveDemoScenario: (id: string) => setDemoScenarios((current) => current.map((item) => item.id === id ? { ...item, archived: !item.archived } : item)),
  }), [scenario, metrics, demoScenarios])

  return <ScenarioContext.Provider value={value}>{children}</ScenarioContext.Provider>
}
