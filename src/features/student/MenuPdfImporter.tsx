import { useId, useRef, useState, type DragEvent } from 'react'
import { Field, MoneyField, SelectField } from '../../components/FormControls'
import { menuCategories, type MenuCategory, type MenuItem } from '../../types/scenario'
import { MAX_MENU_PDF_BYTES, MenuPdfError, parseMenuPdf } from './menuPdfDocument'
import type { DetectedMenuItem } from './menuPdfParsing'

interface DraftMenuItem extends DetectedMenuItem { id: string }

type ImportView = 'idle' | 'processing' | 'review' | 'empty' | 'scanned' | 'error' | 'success'

function makeId(prefix: string) {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? `${prefix}-${crypto.randomUUID()}` : `${prefix}-${Date.now()}-${Math.random()}`
}

function toDraft(item: DetectedMenuItem): DraftMenuItem {
  return { ...item, id: makeId('pdf-draft') }
}

function toMenuItem(item: DraftMenuItem): MenuItem {
  return { id: makeId('menu'), name: item.name.trim(), category: item.category, priceCents: item.priceCents, ingredientCostCents: 0, servingsPerDay: 0 }
}

export function MenuPdfImporter({ locked, onAddItems }: { locked: boolean; onAddItems: (items: MenuItem[]) => void }) {
  const inputId = useId()
  const fileInput = useRef<HTMLInputElement>(null)
  const requestNumber = useRef(0)
  const [view, setView] = useState<ImportView>('idle')
  const [message, setMessage] = useState('Choose a text-based menu PDF to begin.')
  const [sourceName, setSourceName] = useState('')
  const [drafts, setDrafts] = useState<DraftMenuItem[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const validDrafts = drafts.filter((item) => item.name.trim().length >= 2 && item.priceCents > 0)

  const reset = (nextMessage = 'Choose a text-based menu PDF to begin.') => {
    requestNumber.current += 1
    setView('idle')
    setMessage(nextMessage)
    setSourceName('')
    setDrafts([])
    setIsDragging(false)
    if (fileInput.current) fileInput.current.value = ''
  }

  const processFile = async (file: File | undefined) => {
    if (!file || locked) return
    const currentRequest = requestNumber.current + 1
    requestNumber.current = currentRequest
    setView('processing')
    setSourceName(file.name)
    setDrafts([])
    setMessage(`Reading ${file.name} in this browser…`)
    try {
      const result = await parseMenuPdf(file)
      if (requestNumber.current !== currentRequest) return
      if (result.items.length === 0) {
        const scanned = result.textItemCount === 0
        setView(scanned ? 'scanned' : 'empty')
        setMessage(scanned
          ? 'No selectable text was found. This may be a scanned or image-only menu.'
          : 'Text was found, but no clear item-and-price pairs could be detected.')
        return
      }
      setDrafts(result.items.map(toDraft))
      setView('review')
      setMessage(`${result.items.length} likely menu ${result.items.length === 1 ? 'item' : 'items'} detected across ${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'}. Review every row before adding.`)
    } catch (error: unknown) {
      if (requestNumber.current !== currentRequest) return
      const detail = error instanceof MenuPdfError ? error.message : 'The PDF could not be processed. Try another text-based menu PDF.'
      setView('error')
      setMessage(detail)
    } finally {
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    if (!locked && view !== 'processing') void processFile(event.dataTransfer.files.item(0) ?? undefined)
  }

  const chooseAnother = () => {
    reset()
    window.requestAnimationFrame(() => fileInput.current?.click())
  }

  const updateDraft = <K extends keyof DraftMenuItem>(id: string, key: K, value: DraftMenuItem[K]) => {
    setDrafts((current) => current.map((item) => item.id === id ? { ...item, [key]: value } : item))
  }

  const confirm = () => {
    if (locked || validDrafts.length === 0) return
    onAddItems(validDrafts.map(toMenuItem))
    const count = validDrafts.length
    setDrafts([])
    setView('success')
    setMessage(`${count} ${count === 1 ? 'item was' : 'items were'} appended to your menu. Ingredient cost and servings per day start at zero.`)
  }

  return <section className={`menu-import-slip ${isDragging ? 'is-dragging' : ''}`} aria-labelledby={`${inputId}-heading`}>
    <div className="menu-import-heading">
      <span className="pdf-badge" aria-hidden="true">PDF</span>
      <div><p className="intake-label">Menu intake · Review required</p><h3 id={`${inputId}-heading`}>Import menu PDF</h3><p>Transcribe likely item names and selling prices, then approve what belongs in your plan.</p></div>
      <span className="intake-status">{view === 'review' ? `${drafts.length} detected` : view}</span>
    </div>

    <input ref={fileInput} id={inputId} className="visually-hidden" type="file" accept="application/pdf,.pdf" disabled={locked || view === 'processing'} onChange={(event) => void processFile(event.target.files?.[0])} />

    {locked ? <p className="menu-import-locked">This plan is locked. Ask the instructor to reset it before importing a menu.</p> : null}

    {!locked && (view === 'idle' || view === 'processing') ? <div className="menu-drop-target" onDragEnter={(event) => { event.preventDefault(); setIsDragging(true) }} onDragOver={(event) => event.preventDefault()} onDragLeave={() => setIsDragging(false)} onDrop={handleDrop}>
      <b>{view === 'processing' ? 'Reading the menu…' : 'Drop a PDF menu here'}</b>
      <span>{view === 'processing' ? 'Finding positioned item-and-price pairs.' : `Text-based PDF · up to ${MAX_MENU_PDF_BYTES / 1024 / 1024} MB`}</span>
      <button className="button primary" type="button" disabled={view === 'processing'} onClick={() => fileInput.current?.click()}>{view === 'processing' ? 'Processing…' : 'Choose PDF'}</button>
    </div> : null}

    <p className="menu-import-privacy"><b>Private by design:</b> processing happens in this browser. CostEducation does not upload or store your PDF.</p>
    <p className={`menu-import-message ${view === 'error' || view === 'scanned' ? 'error' : ''}`} aria-live="polite" aria-atomic="true">{message}</p>

    {!locked && (view === 'error' || view === 'empty' || view === 'scanned') ? <div className="menu-import-actions"><button className="button secondary" type="button" onClick={chooseAnother}>Choose another PDF</button><button className="button text" type="button" onClick={() => reset()}>Cancel</button></div> : null}

    {view === 'review' ? <>
      <div className="menu-import-summary"><div><span>Source</span><b>{sourceName}</b></div><div><span>Draft rows</span><b>{drafts.length}</b></div></div>
      <ol className="menu-import-drafts">{drafts.map((item, index) => <li key={item.id}>
        <span className="draft-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <div className="draft-fields">
          <Field label={`Item ${index + 1} name`} value={item.name} type="text" disabled={locked} error={item.name.trim().length < 2 ? 'Enter an item name.' : undefined} onChange={(value) => updateDraft(item.id, 'name', value)} />
          <SelectField label="Category" value={item.category} disabled={locked} onChange={(value) => updateDraft(item.id, 'category', value as MenuCategory)}>{menuCategories.map((category) => <option key={category}>{category}</option>)}</SelectField>
          <MoneyField label="Selling price" cents={item.priceCents} disabled={locked} hint={item.priceCents === 0 ? 'Enter a price above zero.' : undefined} onChange={(value) => updateDraft(item.id, 'priceCents', value)} />
        </div>
        <button className="delete-button" type="button" disabled={locked} onClick={() => setDrafts((current) => current.filter((candidate) => candidate.id !== item.id))}>Remove draft</button>
      </li>)}</ol>
      <aside className="menu-import-teaching"><b>Complete the costs next.</b><p>A public menu tells us the selling price—not ingredient cost or daily demand. Imported items start at $0 ingredient cost and 0 servings per day for you to estimate.</p></aside>
      <div className="menu-import-actions"><button className="button primary" type="button" disabled={locked || validDrafts.length === 0} onClick={confirm}>Add {validDrafts.length} {validDrafts.length === 1 ? 'item' : 'items'} to menu</button><button className="button secondary" type="button" onClick={chooseAnother}>Choose another PDF</button><button className="button text" type="button" onClick={() => reset()}>Cancel</button></div>
    </> : null}

    {view === 'success' ? <div className="menu-import-success"><b>Draft added—not finished.</b><p>Find the new rows below and estimate ingredient cost and servings per day before continuing.</p><button className="button secondary" type="button" onClick={chooseAnother}>Import another PDF</button></div> : null}
  </section>
}
