import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

const MIN_TEXT_LENGTH = 80

// Reads the text layer of every page, keeping line breaks
async function readTextLayer(pdf, onProgress) {
  const pages = []
  for (let i = 1; i <= pdf.numPages; i += 1) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    pages.push(content.items.map((item) => item.str + (item.hasEOL ? '\n' : ' ')).join(''))
    onProgress((i / pdf.numPages) * 100, 'Reading PDF text')
  }
  return pages.join('\n\n')
}

export async function readPdf(file, onProgress) {
  const data = new Uint8Array(await file.arrayBuffer())
  const pdf = await pdfjs.getDocument({ data }).promise
  const text = await readTextLayer(pdf, onProgress)
  if (text.replace(/\s/g, '').length < MIN_TEXT_LENGTH) {
    throw new Error('This PDF has no readable text. It looks like a scanned or image-only file. Upload a PDF saved from Word or Google Docs.')
  }
  return { text, method: 'PDF text' }
}
