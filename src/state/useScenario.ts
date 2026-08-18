import { useContext } from 'react'
import { ScenarioContext } from './ScenarioContext'

export function useScenario() {
  const value = useContext(ScenarioContext)
  if (!value) throw new Error('useScenario must be used within ScenarioProvider')
  return value
}
