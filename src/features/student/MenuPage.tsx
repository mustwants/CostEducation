import { Field, MoneyField, SelectField } from '../../components/FormControls'
import { LessonActions, PageHeader } from '../../components/PageElements'
import { calculateContribution, calculateFoodCostPercentage } from '../../domain/calculations'
import { useScenario } from '../../state/useScenario'
import { menuCategories, type MenuItem } from '../../types/scenario'
import { formatMoney, formatPercent } from '../../utils/format'
import { MenuPdfImporter } from './MenuPdfImporter'

function makeMenuItem(): MenuItem { return { id: `${Date.now()}-${Math.random()}`, name: 'New menu item', category: 'Entrée', priceCents: 1200, ingredientCostCents: 400, servingsPerDay: 20 } }

export function MenuPage() {
  const { scenario, metrics, setMenu } = useScenario()
  const update = <K extends keyof MenuItem>(id: string, key: K, value: MenuItem[K]) => setMenu(scenario.menu.map((item) => item.id === id ? { ...item, [key]: value } : item))
  return <><PageHeader kicker="Lesson 02 · Price the plate" title="Build your menu">A selling price must first pay for ingredients before it can help cover labor and overhead.</PageHeader>
    <section className="paper-panel"><div className="section-heading"><span>02</span><div><h2>Menu economics</h2><p>All calculations use integer cents through the shared calculation engine.</p></div><button className="button secondary" disabled={scenario.locked} onClick={() => setMenu([...scenario.menu, makeMenuItem()])}>+ Add menu item</button></div>
      <MenuPdfImporter locked={scenario.locked} onAddItems={(items) => setMenu([...scenario.menu, ...items])} />
      <div className="menu-editor">{scenario.menu.map((item) => {
        const contribution = calculateContribution(item.priceCents, item.ingredientCostCents)
        const foodCost = calculateFoodCostPercentage(item.ingredientCostCents, item.priceCents)
        return <article className="menu-row" key={item.id}>
          <Field label="Item name" value={item.name} type="text" disabled={scenario.locked} onChange={(value) => update(item.id, 'name', value)} />
          <SelectField label="Category" value={item.category} disabled={scenario.locked} onChange={(value) => update(item.id, 'category', value as MenuItem['category'])}>{menuCategories.map((category) => <option key={category}>{category}</option>)}</SelectField>
          <MoneyField label="Selling price" cents={item.priceCents} disabled={scenario.locked} onChange={(value) => update(item.id, 'priceCents', value)} />
          <MoneyField label="Ingredient cost" cents={item.ingredientCostCents} disabled={scenario.locked} onChange={(value) => update(item.id, 'ingredientCostCents', value)} />
          <Field label="Servings / day" value={item.servingsPerDay} type="number" min="0" step="1" disabled={scenario.locked} onChange={(value) => { const next = Number(value); if (Number.isFinite(next) && next >= 0) update(item.id, 'servingsPerDay', next) }} />
          <dl className="item-math"><div><dt>Food cost</dt><dd>{formatPercent(foodCost)}</dd></div><div><dt>Contribution</dt><dd>{formatMoney(contribution, 2)}</dd></div><div><dt>Daily revenue</dt><dd>{formatMoney(item.priceCents * item.servingsPerDay)}</dd></div><div><dt>Monthly revenue</dt><dd>{formatMoney(item.priceCents * item.servingsPerDay * metrics.operatingDaysPerYear / 12)}</dd></div><div><dt>Annual revenue</dt><dd>{formatMoney(item.priceCents * item.servingsPerDay * metrics.operatingDaysPerYear)}</dd></div></dl>
          <button className="delete-button" aria-label={`Delete ${item.name}`} disabled={scenario.locked} onClick={() => setMenu(scenario.menu.filter((candidate) => candidate.id !== item.id))}>Delete</button>
        </article>
      })}</div>
      {scenario.menu.length === 0 ? <div className="empty-state"><h3>Your menu is empty.</h3><p>Add at least one item to create a revenue estimate.</p><button className="button primary" onClick={() => setMenu([makeMenuItem()])}>Add first item</button></div> : null}
      <div className="number-ribbon"><div><span>Daily menu revenue</span><b>{formatMoney(metrics.menuDailyRevenueCents)}</b></div><div><span>Monthly menu revenue</span><b>{formatMoney(metrics.annualRevenueCents / 12)}</b></div><div><span>Annual menu revenue</span><b>{formatMoney(metrics.annualRevenueCents)}</b></div></div>
    </section><LessonActions previous="/student/restaurant" next="/student/customers" disabled={scenario.menu.length === 0} />
  </>
}
