import type { Finding, Outcome } from '@crossing/core'

export type Mark = 'ok' | 'fail' | 'skip' | 'unreached' | 'part'

export interface Box {
  label: string
  mark: Mark
  note: string
}

const SAFE = ['GET', 'HEAD', 'POST']

/** The clearance boxes on a strip, in the order the browser checks them. */
export function boxes(o: Outcome): Box[] {
  const fail = o.steps.find((s) => s.kind === 'fail')
  const failed = (): string => {
    if (!fail) return ''
    if (fail.title.startsWith('Preflight status')) return 'Preflight'
    if (fail.title.includes('Allow-Methods')) return 'Method'
    if (fail.title.includes('Allow-Headers')) return 'Headers'
    if (fail.detail.includes('Allow-Credentials')) return 'Credentials'
    if (fail.title.includes('origin check')) return 'Origin'
    return 'Preflight'
  }
  const at = failed()
  const include = o.request.credentials === 'include'
  const unsafeHeaders = o.why.filter((w) => w !== o.request.method)
  const list: [string, boolean, string][] = [
    ['Preflight', o.preflight, o.preflight ? 'sent' : 'none'],
    ['Origin', true, ''],
    ['Credentials', include, include ? 'cookies' : 'none'],
    ['Method', o.preflight && !SAFE.includes(o.request.method), SAFE.includes(o.request.method) ? 'simple' : o.request.method],
    ['Headers', unsafeHeaders.length > 0, unsafeHeaders.length ? `${unsafeHeaders.length} custom` : 'simple'],
  ]
  const out: Box[] = []
  let stopped = false
  for (const [label, needed, note] of list) {
    if (stopped) out.push({ label, mark: needed ? 'unreached' : 'skip', note: needed ? 'skipped' : note })
    else if (label === at) {
      out.push({ label, mark: 'fail', note: 'unable' })
      stopped = true
    } else out.push({ label, mark: needed ? 'ok' : 'skip', note })
  }
  if (o.result === 'error' || o.result === 'opaque') return out.map((b) => ({ ...b, mark: 'skip', note: o.result === 'opaque' ? 'no CORS' : 'not sent' }))
  out.push(stopped ? { label: 'Readable', mark: 'unreached', note: 'no' } : { label: 'Readable', mark: o.hidden.length ? 'part' : 'ok', note: o.hidden.length ? `${o.hidden.length} hidden` : 'all' })
  return out
}

/** A request that got through because of an exposure finding: the strip carries the conflict mark. */
export function conflict(o: Outcome, findings: Finding[]): Finding | undefined {
  if (o.result !== 'pass') return undefined
  return findings.find((f) => f.level === 'exposed' && f.proof !== undefined && (f.proof === o.request.from || (f.id === 'reflect-credentials' && o.request.credentials === 'include' && /attacker|evil/.test(o.request.from))))
}

export const RESULT_WORD = { 'same-origin': 'Same origin', pass: 'Cleared', blocked: 'Unable', opaque: 'Opaque', error: 'Refused' } as const
export const LEVEL_WORD = { exposed: 'Other sites get in', broken: 'Good requests fail', note: 'Worth knowing' } as const
