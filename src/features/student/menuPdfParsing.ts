import type { MenuCategory } from '../../types/scenario'

export interface PositionedMenuText {
  text: string
  x: number
  y: number
  width: number
  height: number
  page: number
}

export interface DetectedMenuItem {
  name: string
  category: MenuCategory
  priceCents: number
}

const PRICE_PATTERN = /(?:^|\s)(?:\$\s*)?(\d{1,3})[.,](\d{2})(?=\s|$|[/*])/g
const LEADING_MARKS = /^[\s•·.\-–—:|]+/
const TRAILING_MARKS = /[\s•·.\-–—:|]+$/
const DESCRIPTION_START = /^(?:add|additional|all\s|also\s|ask\s|available|choice\s+of|comes?\s+with|consuming|extra\s|includes?|made\s+with|our\s|please\s|prices?|served|substitute|topped|with\s)/i
const NON_ITEM_COPY = /(?:www\.|https?:|\.com\b|follow\s+us|scan\s+(?:the\s+)?qr|phone|telephone|copyright|gift\s+card|catering|open\s+daily|hours?:|breakfast\s+served|lunch\s+served|dinner\s+served|street|avenue|road|boulevard|route\s+\d|\b(?:am|pm)\b)/i
const PHONE_PATTERN = /(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/

export function normalizeMenuText(value: string): string {
  return value
    .normalize('NFKC')
    .replace(/[\u00a0\t\r\n]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(LEADING_MARKS, '')
    .replace(TRAILING_MARKS, '')
    .trim()
}

export function detectPriceCents(value: string): number | null {
  const normalized = normalizeMenuText(value)
  const match = Array.from(normalized.matchAll(PRICE_PATTERN)).at(-1)
  if (!match) return null
  const dollars = Number(match[1])
  const cents = Number(match[2])
  return Number.isInteger(dollars) && Number.isInteger(cents) ? dollars * 100 + cents : null
}

export function inferMenuCategory(name: string): MenuCategory {
  const normalized = ` ${normalizeMenuText(name).toLowerCase()} `
  if (/\b(?:beer|wine|lager|ale|ipa|cocktail|mimosa|martini|margarita|bloody mary|vodka|bourbon|whiskey|tequila|rum)\b/.test(normalized)) return 'Alcohol'
  if (/\b(?:coffee|tea|soda|cola|juice|milk|lemonade|shake|smoothie|cocoa|espresso|cappuccino|latte|beverage|drink)\b/.test(normalized)) return 'Beverage'
  if (/\b(?:cake|pie|sundae|ice cream|pudding|brownie|cheesecake|cookie|dessert|cobbler)\b/.test(normalized)) return 'Dessert'
  if (/\b(?:appetizer|starter|wings|nachos|mozzarella sticks|shrimp cocktail|calamari|loaded skins?)\b/.test(normalized)) return 'Appetizer'
  if (/\b(?:burger|sandwich|wrap|panini|omelet|omelette|eggs?|steak|chicken|turkey|pasta|spaghetti|fish|salmon|pancake|waffle|french toast|gyro|hot dog|meatloaf|roast|entrée|entree|dinner|platter)\b/.test(normalized)) return 'Entrée'
  if (/\b(?:side|fries|home fries|hash browns|coleslaw|toast|bacon|sausage|onion rings|mac and cheese|mashed potatoes|vegetable)\b/.test(normalized)) return 'Side'
  return 'Other'
}

export function isLikelyMenuItemName(value: string): boolean {
  const name = normalizeMenuText(value)
  if (name.length < 2 || name.length > 88) return false
  if (/^(?:side|other side(?: for)?|cheese)$/i.test(name)) return false
  if (!/[A-Za-z]{2}/.test(name) || DESCRIPTION_START.test(name) || NON_ITEM_COPY.test(name) || PHONE_PATTERN.test(name)) return false
  if ((name.match(/\b\w+\b/g)?.length ?? 0) > 12) return false
  if ((name.match(/[.!?]/g)?.length ?? 0) > 1) return false
  return true
}

function priceMatches(line: string) {
  return Array.from(line.matchAll(PRICE_PATTERN))
}

function extractCandidate(line: string): DetectedMenuItem | null {
  const normalized = normalizeMenuText(line)
  const matches = priceMatches(normalized)
  const priceMatch = matches.at(-1)
  if (!priceMatch || priceMatch.index === undefined) return null

  const rawName = normalized.slice(0, priceMatch.index).replace(/\s+\$?$/, '')
  const name = normalizeMenuText(rawName.replace(/\s+(?:sm|small|med|medium|lg|large)$/i, ''))
  const priceCents = Number(priceMatch[1]) * 100 + Number(priceMatch[2])
  if (!isLikelyMenuItemName(name) || priceCents <= 0 || priceCents > 100_000) return null
  return { name, category: inferMenuCategory(name), priceCents }
}

function rowKey(item: PositionedMenuText) {
  return `${item.page}:${Math.round(item.y / 3)}`
}

/**
 * Reassembles PDF text spans into visual menu lines. A price closes a segment,
 * which keeps same-height text from neighboring menu columns in separate lines.
 */
export function segmentPositionedText(items: PositionedMenuText[]): string[] {
  const rows = new Map<string, PositionedMenuText[]>()
  for (const item of items) {
    const text = normalizeMenuText(item.text)
    if (!text) continue
    const key = rowKey(item)
    const row = rows.get(key) ?? []
    row.push({ ...item, text })
    rows.set(key, row)
  }

  const lines: string[] = []
  for (const row of rows.values()) {
    const sorted = [...row].sort((left, right) => left.x - right.x)
    let segment: string[] = []
    let previousEnd = 0
    for (const item of sorted) {
      const gap = segment.length ? item.x - previousEnd : 0
      const incomingIsPrice = detectPriceCents(item.text) !== null
      if (segment.length && gap > 100 && !incomingIsPrice) {
        lines.push(normalizeMenuText(segment.join(' ')))
        segment = []
      }
      segment.push(item.text)
      previousEnd = item.x + Math.max(0, item.width)
      if (incomingIsPrice) {
        lines.push(normalizeMenuText(segment.join(' ')))
        segment = []
      }
    }
    if (segment.length) lines.push(normalizeMenuText(segment.join(' ')))
  }
  return lines.filter(Boolean)
}

export function detectMenuItems(pages: PositionedMenuText[][]): DetectedMenuItem[] {
  const detected: DetectedMenuItem[] = []
  const seen = new Set<string>()
  for (const page of pages) {
    for (const line of segmentPositionedText(page)) {
      const candidate = extractCandidate(line)
      if (!candidate) continue
      const key = `${candidate.name.toLocaleLowerCase('en-US').replace(/[^a-z0-9]+/g, '')}:${candidate.priceCents}`
      if (seen.has(key)) continue
      seen.add(key)
      detected.push(candidate)
    }
  }
  return detected
}
