// Small wrapper around localStorage that never throws
export function loadItem(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function saveItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    return
  }
}

export function clearStorage() {
  try {
    localStorage.clear()
  } catch {
    return
  }
}
