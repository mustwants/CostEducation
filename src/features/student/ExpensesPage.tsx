import { MoneyField, SelectField } from '../../components/FormControls'
import { LessonActions, PageHeader } from '../../components/PageElements'
import { expenseCatalog } from '../../data/catalog'
import { normalizeExpenseToAnnual } from '../../domain/calculations'
import { useScenario } from '../../state/useScenario'
import type { ExpenseCategory, ExpenseItem } from '../../types/scenario'
import type { ExpensePeriod } from '../../domain/types'
import { formatMoney } from '../../utils/format'

const periods: { value: ExpensePeriod; label: string }[] = [{ value: 'hour', label: 'Per hour' }, { value: 'transaction', label: 'Per transaction' }, { value: 'day', label: 'Daily' }, { value: 'week', label: 'Weekly' }, { value: 'month', label: 'Monthly' }, { value: 'quarter', label: 'Quarterly' }, { value: 'year', label: 'Annual' }]

export function ExpensesPage() {
  const { scenario, metrics, setExpenses } = useScenario()
  const update = <K extends keyof ExpenseItem>(id: string, key: K, value: ExpenseItem[K]) => setExpenses(scenario.expenses.map((expense) => expense.id === id ? { ...expense, [key]: value } : expense))
  const addExpense = (category: ExpenseCategory, label: string) => setExpenses([...scenario.expenses, { id: `${Date.now()}-${Math.random()}`, category, label, amountCents: 0, period: 'month' }])
  return <><PageHeader kicker="Lesson 05 · Operating costs" title="Estimate every bill">Unlike periods become comparable only after they are normalized to a full operating year.</PageHeader>
    <section className="expense-groups">{Object.entries(expenseCatalog).map(([rawCategory, labels]) => {
      const category = rawCategory as ExpenseCategory
      const categoryItems = scenario.expenses.filter((expense) => expense.category === category)
      const available = labels.filter((label) => !categoryItems.some((expense) => expense.label === label))
      return <details key={category} className="expense-group" open={categoryItems.length > 0}><summary><span><b>{category}</b><small>{categoryItems.length} estimated · {formatMoney(metrics.expenseByCategory[category])} annual</small></span><i>+</i></summary><div className="expense-body">
        {categoryItems.map((expense) => <article className="expense-row" key={expense.id}><div><b>{expense.label}</b><small>{category}</small></div><MoneyField label="Amount" cents={expense.amountCents} disabled={scenario.locked} onChange={(value) => update(expense.id, 'amountCents', value)} /><SelectField label="Period" value={expense.period} disabled={scenario.locked} onChange={(value) => update(expense.id, 'period', value as ExpensePeriod)}>{periods.map((period) => <option key={period.value} value={period.value}>{period.label}</option>)}</SelectField><div className="expense-annual"><span>Annualized</span><b>{formatMoney(normalizeExpenseToAnnual(expense.amountCents, expense.period, { hoursPerYear: metrics.operatingHoursPerYear, transactionsPerYear: metrics.expectedCustomers.annual, operatingDaysPerYear: metrics.operatingDaysPerYear }))}</b></div><button className="delete-button" disabled={scenario.locked} onClick={() => setExpenses(scenario.expenses.filter((candidate) => candidate.id !== expense.id))}>Remove</button></article>)}
        {available.length ? <SelectField className="add-expense" label="Add an expense" value="" disabled={scenario.locked} onChange={(label) => { if (label) addExpense(category, label) }}><option value="">Choose an item…</option>{available.map((label) => <option key={label}>{label}</option>)}</SelectField> : null}
        {categoryItems.length === 0 ? <p className="empty-inline">No estimate entered for this category.</p> : null}
      </div></details>
    })}</section>
    <div className="annual-total floating"><span>Total annual operating expenses</span><b>{formatMoney(metrics.annualExpenseCents)}</b></div>
    <LessonActions previous="/student/staffing" next="/student/review" />
  </>
}
