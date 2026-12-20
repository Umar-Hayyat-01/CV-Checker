export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function formatDate(iso) {
  return new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
}

export function decisionTone(decision) {
  if (decision === 'Highly Recommended' || decision === 'Recommended') return 'positive'
  if (decision === 'Needs Improvement') return 'warning'
  return 'negative'
}

export function statusTone(status) {
  if (status === 'Pass') return 'positive'
  if (status === 'Needs Improvement') return 'warning'
  return 'negative'
}
