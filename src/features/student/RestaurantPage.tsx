import { Field, SelectField, Toggle } from '../../components/FormControls'
import { LessonActions, PageHeader } from '../../components/PageElements'
import { usStates } from '../../data/catalog'
import { restaurantTypes } from '../../types/scenario'
import { useScenario } from '../../state/useScenario'

function nonNegative(value: string) { const next = Number(value); return Number.isFinite(next) && next >= 0 ? next : null }

export function RestaurantPage() {
  const { scenario, updateRestaurant } = useScenario()
  const profile = scenario.restaurant
  const locked = scenario.locked
  const timeError = profile.closingTime <= profile.openingTime ? 'Closing time must be later than opening time.' : undefined
  const zipError = /^\d{5}(-\d{4})?$/.test(profile.zip) ? undefined : 'Enter a 5-digit ZIP code, optionally followed by 4 digits.'
  const daysError = profile.daysOpen < 1 || profile.daysOpen > 7 ? 'Days open must be from 1 to 7.' : undefined
  return <><PageHeader kicker="Lesson 01 · Set the table" title="Build your restaurant">Every later decision begins with the space, service model, and operating schedule.</PageHeader>
    {locked ? <p className="locked-note">Plan locked. Ask the instructor to reset the submission before editing.</p> : null}
    <section className="paper-panel"><div className="section-heading"><span>01</span><div><h2>Restaurant profile</h2><p>These are student-created assumptions, not live market facts.</p></div></div>
      <div className="form-grid">
        <Field label="Restaurant name" value={profile.name} type="text" required disabled={locked} onChange={(value) => updateRestaurant('name', value)} />
        <SelectField label="Restaurant type" value={profile.type} disabled={locked} onChange={(value) => updateRestaurant('type', value as typeof profile.type)}>{restaurantTypes.map((type) => <option key={type}>{type}</option>)}</SelectField>
        <Field label="City" value={profile.city} type="text" required disabled={locked} onChange={(value) => updateRestaurant('city', value)} />
        <SelectField label="State" value={profile.state} disabled={locked} onChange={(value) => updateRestaurant('state', value)}>{usStates.map(([code, name]) => <option key={code} value={code}>{name}</option>)}</SelectField>
        <Field label="ZIP code" value={profile.zip} type="text" inputMode="numeric" error={zipError} disabled={locked} onChange={(value) => updateRestaurant('zip', value)} />
        <Field label="Number of seats" value={profile.seats} type="number" min="0" step="1" disabled={locked} onChange={(value) => { const next = nonNegative(value); if (next !== null) updateRestaurant('seats', Math.round(next)) }} />
        <Field label="Square footage" value={profile.squareFeet} type="number" min="0" step="1" disabled={locked} onChange={(value) => { const next = nonNegative(value); if (next !== null) updateRestaurant('squareFeet', Math.round(next)) }} />
        <Field label="Days open per week" value={profile.daysOpen} type="number" min="1" max="7" step="1" disabled={locked} error={daysError} onChange={(value) => { const next = Number(value); if (Number.isInteger(next)) updateRestaurant('daysOpen', next) }} />
        <Field label="Opening time" value={profile.openingTime} type="time" disabled={locked} onChange={(value) => updateRestaurant('openingTime', value)} />
        <Field label="Closing time" value={profile.closingTime} type="time" disabled={locked} error={timeError} onChange={(value) => updateRestaurant('closingTime', value)} />
      </div>
      <fieldset className="toggle-grid"><legend>Service model</legend>
        <Toggle label="Breakfast offered" checked={profile.breakfast} disabled={locked} onChange={(value) => updateRestaurant('breakfast', value)} />
        <Toggle label="Lunch offered" checked={profile.lunch} disabled={locked} onChange={(value) => updateRestaurant('lunch', value)} />
        <Toggle label="Dinner offered" checked={profile.dinner} disabled={locked} onChange={(value) => updateRestaurant('dinner', value)} />
        <Toggle label="Alcohol served" checked={profile.alcohol} disabled={locked} onChange={(value) => updateRestaurant('alcohol', value)} />
        <Toggle label="Takeout available" checked={profile.takeout} disabled={locked} onChange={(value) => updateRestaurant('takeout', value)} />
        <Toggle label="Delivery available" checked={profile.delivery} disabled={locked} onChange={(value) => updateRestaurant('delivery', value)} />
        <Toggle label="Owner works in business" checked={profile.ownerWorks} disabled={locked} onChange={(value) => updateRestaurant('ownerWorks', value)} />
      </fieldset>
    </section><LessonActions previous="/student" next="/student/menu" disabled={Boolean(zipError || timeError || daysError)} />
  </>
}
