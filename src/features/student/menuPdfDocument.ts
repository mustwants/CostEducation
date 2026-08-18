import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { detectMenuItems, type DetectedMenuItem, type PositionedMenuText } from './menuPdfParsing'

export const MAX_MENU_PDF_BYTES = 10 * 1024 * 1024
export const MAX_MENU_PDF_PAGES = 12

export type MenuPdfErrorCode = 'file-type' | 'file-size' | 'page-count' | 'password' | 'invalid-pdf' | 'unknown'

export class MenuPdfError extends Error {
  constructor(public readonly code: MenuPdfErrorCode, message: string) {
    super(message)
    this.name = 'MenuPdfError'
  }
}

export interface MenuPdfResult {
  items: DetectedMenuItem[]
  pageCount: number
  textItemCount: number
}

interface PdfTextItem {
  str: string
  transform: ArrayLike<number>
  width: number
  height: number
}

function isPdfTextItem(value: unknown): value is PdfTextItem {
  if (typeof value !== 'object' || value === null || !('str' in value) || !('transform' in value)) return false
  const item = value as Record<string, unknown>
  return typeof item.str === 'string' && typeof item.width === 'number' && typeof item.height === 'number' && typeof item.transform === 'object' && item.transform !== null
}

function validateFile(file: File) {
  const hasPdfName = file.name.toLocaleLowerCase('en-US').endsWith('.pdf')
  if (file.type !== 'application/pdf' && !hasPdfName) throw new MenuPdfError('file-type', 'Choose a PDF file.')
  if (file.size > MAX_MENU_PDF_BYTES) throw new MenuPdfError('file-size', 'This PDF is larger than the 10 MB import limit.')
  if (file.size === 0) throw new MenuPdfError('invalid-pdf', 'This PDF is empty.')
}

export async function parseMenuPdf(file: File): Promise<MenuPdfResult> {
  validateFile(file)
  const pdfjs = await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl
  const bytes = new Uint8Array(await file.arrayBuffer())
  const loadingTask = pdfjs.getDocument({ data: bytes })

  try {
    const document = await loadingTask.promise
    if (document.numPages > MAX_MENU_PDF_PAGES) {
      throw new MenuPdfError('page-count', `This menu has ${document.numPages} pages. The import limit is ${MAX_MENU_PDF_PAGES}.`)
    }

    const pages: PositionedMenuText[][] = []
    let textItemCount = 0
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber)
      const content = await page.getTextContent()
      const positioned: PositionedMenuText[] = []
      for (const rawItem of content.items) {
        if (!isPdfTextItem(rawItem)) continue
        textItemCount += 1
        positioned.push({
          text: rawItem.str,
          x: Number(rawItem.transform[4] ?? 0),
          y: Number(rawItem.transform[5] ?? 0),
          width: rawItem.width,
          height: rawItem.height,
          page: pageNumber,
        })
      }
      pages.push(positioned)
      page.cleanup()
    }

    return { items: detectMenuItems(pages), pageCount: document.numPages, textItemCount }
  } catch (error: unknown) {
    if (error instanceof MenuPdfError) throw error
    if (typeof error === 'object' && error !== null && 'name' in error && error.name === 'PasswordException') {
      throw new MenuPdfError('password', 'Password-protected PDFs cannot be imported.')
    }
    if (error instanceof Error && /invalid pdf|missing pdf|unexpected server response/i.test(error.message)) {
      throw new MenuPdfError('invalid-pdf', 'This file could not be read as a PDF.')
    }
    throw new MenuPdfError('unknown', 'The PDF could not be processed. Try another text-based menu PDF.')
  } finally {
    await loadingTask.destroy()
  }
}
