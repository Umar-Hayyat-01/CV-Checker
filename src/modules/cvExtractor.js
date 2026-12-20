import { readPdf } from './pdfProcessor'
import { readDocx } from './docxProcessor'

export const MAX_SIZE_MB = 10
export const ACCEPTED_TYPES = '.pdf,.docx,.txt'

const TYPE_BY_EXTENSION = { pdf: 'pdf', docx: 'docx', txt: 'txt' }
const SIGNATURES = { pdf: [0x25, 0x50, 0x44, 0x46], docx: [0x50, 0x4b] }

export function getFileType(file) {
  const extension = file.name.split('.').pop().toLowerCase()
  return TYPE_BY_EXTENSION[extension] || null
}

// Returns an error message, or an empty string when the file is valid
export function validateFile(file) {
  if (!getFileType(file)) return 'Only PDF, Word (DOCX) and TXT documents are supported. Images, videos and other files cannot be analyzed.'
  if (file.size === 0) return 'This file is empty.'
  if (file.size > MAX_SIZE_MB * 1024 * 1024) return `This file is larger than ${MAX_SIZE_MB} MB.`
  return ''
}

function cleanText(text) {
  return text.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
}

// Rejects files whose content does not match their extension, such as a renamed image
async function matchesType(file, type) {
  const signature = SIGNATURES[type]
  if (!signature) return !/[\u0000]/.test(await file.slice(0, 512).text())
  const bytes = new Uint8Array(await file.slice(0, signature.length).arrayBuffer())
  return signature.every((value, i) => bytes[i] === value)
}

// Extracts CV text from any supported file and reports progress as 0-100
export async function extractText(file, onProgress) {
  const type = getFileType(file)
  try {
    if (!(await matchesType(file, type))) throw new Error('This file is not a valid document. Upload a real PDF, Word (DOCX) or TXT file.')
    let result
    if (type === 'pdf') result = await readPdf(file, onProgress)
    else if (type === 'docx') result = { text: await readDocx(file), method: 'DOCX text' }
    else result = { text: await file.text(), method: 'Plain text' }
    onProgress(100, 'Done')
    return { text: cleanText(result.text), method: result.method }
  } catch (error) {
    if (error?.name === 'PasswordException') throw new Error('This PDF is password protected.')
    throw error
  }
}
