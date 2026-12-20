import mammoth from 'mammoth/mammoth.browser'

// Extracts plain text from a DOCX file
export async function readDocx(file) {
  const arrayBuffer = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer })
  return result.value
}
