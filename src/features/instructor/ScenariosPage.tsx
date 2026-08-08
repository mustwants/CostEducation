import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Field } from '../../components/FormControls'
import { PageHeader } from '../../components/PageElements'
import { useScenario } from '../../state/useScenario'

export function ScenariosPage() {
  const { demoScenarios, createDemoScenario, duplicateDemoScenario, renameDemoScenario, archiveDemoScenario } = useScenario()
  const [name, setName] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  return <><PageHeader kicker="Scenario management · Local demo" title="Design the lesson, not the answer key">Scenario values are instructor-created assumptions unless a verified source classification is attached later.</PageHeader>
    <form className="create-scenario" onSubmit={(event) => { event.preventDefault(); const trimmed = name.trim(); if (trimmed) { createDemoScenario(trimmed); setName('') } }}><Field label="New scenario name" value={name} type="text" required onChange={setName} /><button className="button primary" disabled={!name.trim()} type="submit">Create scenario</button></form>
    <div className="scenario-list">{demoScenarios.map((item) => <article key={item.id} className={item.archived ? 'archived' : ''}><div><span className="scenario-status">{item.archived ? 'Archived' : 'Active'}</span>{editing === item.id ? <Field label="Scenario name" value={item.name} autoFocus onChange={(value) => renameDemoScenario(item.id, value)} /> : <h2>{item.name}</h2>}<p>Updated {item.updatedAt} · {item.studentCount} student{item.studentCount === 1 ? '' : 's'}</p></div><div className="scenario-actions">{editing === item.id ? <button className="button secondary" onClick={() => setEditing(null)}>Done</button> : <button className="button secondary" onClick={() => setEditing(item.id)}>Edit</button>}<button className="button secondary" onClick={() => duplicateDemoScenario(item.id)}>Duplicate</button><button className="button text" onClick={() => archiveDemoScenario(item.id)}>{item.archived ? 'Restore' : 'Archive'}</button>{!item.archived ? <Link className="button primary" to={`/instructor/session/${item.id}`}>Open session</Link> : null}</div></article>)}</div>
  </>
}
