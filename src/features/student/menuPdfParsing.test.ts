import { describe, expect, it } from 'vitest'
import { detectMenuItems, detectPriceCents, inferMenuCategory, isLikelyMenuItemName, normalizeMenuText, segmentPositionedText, type PositionedMenuText } from './menuPdfParsing'

function text(textValue: string, x: number, y: number, width = 70): PositionedMenuText {
  return { text: textValue, x, y, width, height: 12, page: 1 }
}

describe('menu PDF text normalization', () => {
  it('normalizes PDF whitespace and decorative leaders', () => {
    expect(normalizeMenuText('  •  Turkey\u00a0Club   ... ')).toBe('Turkey Club')
  })

  it('detects conventional selling prices without treating whole numbers as prices', () => {
    expect(detectPriceCents('Turkey Club $14.95')).toBe(1495)
    expect(detectPriceCents('Coffee 3,25')).toBe(325)
    expect(detectPriceCents('Serves 12 people')).toBeNull()
  })
})

describe('menu item filtering and category inference', () => {
  it('filters descriptions, contact details, and promotional copy', () => {
    expect(isLikelyMenuItemName('Served with your choice of potato')).toBe(false)
    expect(isLikelyMenuItemName('Call 607-555-0142')).toBe(false)
    expect(isLikelyMenuItemName('Visit us at example.com')).toBe(false)
    expect(isLikelyMenuItemName('Classic Turkey Club')).toBe(true)
  })

  it('infers only strongly signaled categories and otherwise uses Other', () => {
    expect(inferMenuCategory('Chocolate Cream Pie')).toBe('Dessert')
    expect(inferMenuCategory('Iced Coffee')).toBe('Beverage')
    expect(inferMenuCategory('House Burger')).toBe('Entrée')
    expect(inferMenuCategory('Two eggs and toast')).toBe('Entrée')
    expect(inferMenuCategory('Village Favorite')).toBe('Other')
  })
})

describe('position-aware menu extraction', () => {
  it('segments item-price pairs in two columns sharing the same baseline', () => {
    const lines = segmentPositionedText([
      text('Turkey Club', 40, 700, 80), text('$14.95', 150, 700, 38),
      text('Hot Coffee', 330, 700, 72), text('3.25', 430, 700, 30),
    ])
    expect(lines).toEqual(['Turkey Club $14.95', 'Hot Coffee 3.25'])
  })

  it('does not merge an unpriced continuation with a neighboring column item', () => {
    const lines = segmentPositionedText([
      text('toast & home fries', 40, 700, 105),
      text('Meat lover’s omelet', 300, 699, 130), text('$16.00', 465, 699, 38),
    ])
    expect(lines).toEqual(['toast & home fries', 'Meat lover’s omelet $16.00'])
  })

  it('deduplicates repeated name-price pairs while retaining different items', () => {
    const page = [
      text('Turkey Club', 40, 700), text('$14.95', 150, 700),
      text('Turkey Club', 40, 680), text('$14.95', 150, 680),
      text('Chocolate Pie', 40, 660), text('$6.50', 150, 660),
    ]
    expect(detectMenuItems([page])).toEqual([
      { name: 'Turkey Club', category: 'Entrée', priceCents: 1495 },
      { name: 'Chocolate Pie', category: 'Dessert', priceCents: 650 },
    ])
  })

  it('ignores description lines even when they contain a decimal price', () => {
    const page = [
      text('Served with toast add 2.50', 40, 700, 160),
      text('Garden Burger', 40, 680), text('12.95', 150, 680),
    ]
    expect(detectMenuItems([page])).toEqual([
      { name: 'Garden Burger', category: 'Entrée', priceCents: 1295 },
    ])
  })
})
