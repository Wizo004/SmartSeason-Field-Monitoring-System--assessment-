// Lightweight console logger that buffers errors so they can be exported.
const buffer = []
const orig = { log: console.log, warn: console.warn, error: console.error }

export function installLogger() {
  ['log','warn','error'].forEach(level => {
    console[level] = (...args) => {
      buffer.push({ level, time: new Date().toISOString(), args: args.map(a => safe(a)) })
      orig[level](...args)
    }
  })
  window.addEventListener('error', e => buffer.push({ level: 'error', time: new Date().toISOString(), args: [String(e.error || e.message)] }))
  window.addEventListener('unhandledrejection', e => buffer.push({ level: 'error', time: new Date().toISOString(), args: ['unhandled', String(e.reason)] }))
}

export function downloadLog() {
  const blob = new Blob([JSON.stringify(buffer, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = `smartseason-frontend-${Date.now()}.log.json`; a.click()
  URL.revokeObjectURL(url)
}

function safe(v) {
  try { return typeof v === 'string' ? v : JSON.parse(JSON.stringify(v)) } catch { return String(v) }
}
