// The browser's side: the Fetch standard's CORS steps for one request.
// Messages are worded as Chrome prints them in the console.

import { origin as originOf, type Http, type Request, type Server } from './config.ts'
import { respond } from './server.ts'

export type StepKind = 'send' | 'pass' | 'fail' | 'note'

export type Check = 'Preflight' | 'Origin' | 'Credentials' | 'Method' | 'Headers'

export interface Step {
  kind: StepKind
  title: string
  detail: string
  headers?: [string, string][]
  /** On a failing step: the check that failed. */
  check?: Check
}

const checkOf = (reason: string): Check => (reason.includes('Allow-Credentials') ? 'Credentials' : 'Origin')

export type Result = 'same-origin' | 'pass' | 'blocked' | 'opaque' | 'error'

export interface Outcome {
  request: Request
  result: Result
  preflight: boolean
  /** Why a preflight is needed: the method or header names that are not safelisted. */
  why: string[]
  steps: Step[]
  /** The console message for a blocked request. */
  message: string
  /** Response headers JavaScript can read, and ones that came back but stay hidden. */
  readable: string[]
  hidden: string[]
  cookies: boolean
  cache: { chrome: number; firefox: number } | null
}

const SAFE_METHODS = ['GET', 'HEAD', 'POST']
const FORBIDDEN_METHODS = ['CONNECT', 'TRACE', 'TRACK']
const SAFE_CONTENT_TYPES = ['application/x-www-form-urlencoded', 'multipart/form-data', 'text/plain']
const FORBIDDEN = new Set(['accept-charset', 'accept-encoding', 'access-control-request-headers', 'access-control-request-method', 'connection', 'content-length', 'cookie', 'cookie2', 'date', 'dnt', 'expect', 'host', 'keep-alive', 'origin', 'referer', 'set-cookie', 'te', 'trailer', 'transfer-encoding', 'upgrade', 'via'])
export const SAFE_RESPONSE = ['cache-control', 'content-language', 'content-length', 'content-type', 'expires', 'last-modified', 'pragma']
export const CHROME_MAX_AGE = 7200
export const FIREFOX_MAX_AGE = 86400

/** Whether a header the page sets keeps the request simple. */
function safelisted(name: string, value: string): boolean {
  if (value.length > 128) return false
  if (name === 'accept') return !/[\u0000-\u0008\u000a-\u001f"():<>?@[\\\]{}\u007f]/.test(value)
  if (name === 'accept-language' || name === 'content-language') return /^[0-9A-Za-z *,\-.;=]*$/.test(value)
  if (name === 'content-type') return SAFE_CONTENT_TYPES.includes(value.split(';')[0]!.trim().toLowerCase())
  if (name === 'range') return /^bytes=\d+-\d*$/.test(value.trim())
  return false
}

const values = (h: Http, name: string) => h.headers.filter(([k]) => k === name).map(([, v]) => v)
const joined = (h: Http, name: string): string | null => {
  const v = values(h, name)
  return v.length ? v.join(', ') : null
}
const names = (v: string | null) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean)

/** The CORS check on a response. Returns the reason it fails, or '' when it passes. */
function corsCheck(res: Http, from: string, include: boolean): string {
  const acao = joined(res, 'access-control-allow-origin')
  if (acao === null) return "No 'Access-Control-Allow-Origin' header is present on the requested resource."
  if (values(res, 'access-control-allow-origin').length > 1 || acao.includes(','))
    return `The 'Access-Control-Allow-Origin' header contains multiple values '${acao}', but only one is allowed.`
  if (acao === '*' && !include) return ''
  if (acao === '*') return "The value of the 'Access-Control-Allow-Origin' header in the response must not be the wildcard '*' when the request's credentials mode is 'include'."
  if (acao !== from) return `The 'Access-Control-Allow-Origin' header has a value '${acao}' that is not equal to the supplied origin.`
  if (!include) return ''
  const acac = joined(res, 'access-control-allow-credentials') ?? ''
  return acac === 'true' ? '' : `The value of the 'Access-Control-Allow-Credentials' header in the response is '${acac}' which must be 'true' when the request's credentials mode is 'include'.`
}

export function run(server: Server, req: Request): Outcome {
  const steps: Step[] = []
  const target = originOf(req.url)
  const out: Outcome = { request: req, result: 'pass', preflight: false, why: [], steps, message: '', readable: [], hidden: [], cookies: false, cache: null }
  const prefix = `Access to fetch at '${req.url}' from origin '${req.from}' has been blocked by CORS policy: `
  const block = (reason: string, preflight: boolean, extra = '') => {
    out.result = 'blocked'
    out.message = prefix + (preflight ? "Response to preflight request doesn't pass access control check: " : '') + reason + extra
    return out
  }

  if (FORBIDDEN_METHODS.includes(req.method.toUpperCase())) {
    out.result = 'error'
    out.message = `TypeError: Failed to execute 'fetch' on 'Window': '${req.method}' HTTP method is unsupported.`
    steps.push({ kind: 'fail', title: `${req.method} cannot be sent from a page`, detail: 'fetch throws before any request leaves the browser.' })
    return out
  }

  const dropped = req.headers.filter(([k]) => FORBIDDEN.has(k) || k.startsWith('proxy-') || k.startsWith('sec-'))
  const headers = req.headers.filter((h) => !dropped.includes(h))
  if (dropped.length)
    steps.push({ kind: 'note', title: `The browser drops ${dropped.map(([k]) => k).join(', ')}`, detail: 'Pages cannot set these headers; fetch removes them without an error.' })

  if (req.from === target) {
    out.result = 'same-origin'
    out.cookies = req.credentials !== 'omit'
    steps.push({ kind: 'pass', title: 'Same origin, no CORS', detail: `The page and ${req.url} share an origin, so the browser sends the request as is and the page reads everything.` })
    return out
  }

  const unsafe = headers.filter(([k, v]) => !safelisted(k, v)).map(([k]) => k)
  const total = headers.filter(([k, v]) => safelisted(k, v)).reduce((n, [, v]) => n + v.length, 0)
  const unsafeNames = [...new Set(total > 1024 ? headers.map(([k]) => k) : unsafe)].sort()
  const include = req.credentials === 'include'
  out.cookies = include

  if (req.mode === 'no-cors') {
    if (!SAFE_METHODS.includes(req.method) || unsafeNames.length) {
      out.result = 'error'
      out.message = `TypeError: Failed to execute 'fetch' on 'Window': '${SAFE_METHODS.includes(req.method) ? unsafeNames[0] : req.method}' is unsupported in no-cors mode.`
      steps.push({ kind: 'fail', title: 'Not allowed in no-cors mode', detail: 'no-cors only sends GET, HEAD or POST with safelisted headers.' })
      return out
    }
    out.result = 'opaque'
    steps.push({ kind: 'send', title: `${req.method} ${req.url}`, detail: 'Sent without CORS. The response is opaque: status 0, no headers, no body for the page.', headers: requestHeaders(req, headers) })
    return out
  }

  out.why = [...(SAFE_METHODS.includes(req.method) ? [] : [req.method]), ...unsafeNames]
  if (out.why.length) {
    out.preflight = true
    const acrh = unsafeNames.join(',')
    const pre: [string, string][] = [['origin', req.from], ['access-control-request-method', req.method], ...(acrh ? [['access-control-request-headers', acrh] as [string, string]] : [])]
    steps.push({ kind: 'send', title: `Preflight: OPTIONS ${req.url}`, detail: `Needed because of ${out.why.map((w) => (w === req.method ? `the ${w} method` : w)).join(', ')}. Preflights never carry cookies.`, headers: pre })
    const res = respond(server, { origin: req.from, preflight: true, requestHeaders: acrh })
    if (!res) return block('No preflight response was given.', true)
    steps.push({ kind: 'note', title: `The server answers ${res.status}`, detail: '', headers: res.headers })
    if (res.status < 200 || res.status > 299) {
      steps.push({ kind: 'fail', check: 'Preflight', title: 'Preflight status is not 2xx', detail: 'The OPTIONS request has to succeed before the real one is sent.' })
      return block('It does not have HTTP ok status.', true)
    }
    const reason = corsCheck(res, req.from, include)
    if (reason) {
      steps.push({ kind: 'fail', check: checkOf(reason), title: `Preflight fails the ${checkOf(reason).toLowerCase()} check`, detail: reason })
      return block(reason, true)
    }
    const methods = names(joined(res, 'access-control-allow-methods'))
    if (!SAFE_METHODS.includes(req.method) && !methods.includes(req.method) && !(methods.includes('*') && !include)) {
      const reason = `Method ${req.method} is not allowed by Access-Control-Allow-Methods in preflight response.`
      steps.push({ kind: 'fail', check: 'Method', title: `${req.method} is not in Access-Control-Allow-Methods`, detail: methods.includes('*') ? 'A * there counts only for requests without credentials.' : `Allowed: ${methods.join(', ') || 'none'}.` })
      return block(reason, false)
    }
    const allowed = names(joined(res, 'access-control-allow-headers')).map((h) => h.toLowerCase())
    for (const h of unsafeNames) {
      const star = allowed.includes('*') && !include && h !== 'authorization'
      if (allowed.includes(h) || star) continue
      steps.push({
        kind: 'fail',
        check: 'Headers',
        title: `${h} is not in Access-Control-Allow-Headers`,
        detail: allowed.includes('*') ? (h === 'authorization' ? 'A * never covers Authorization; it has to be listed by name.' : 'A * there counts only for requests without credentials.') : `Allowed: ${allowed.join(', ') || 'none'}.`,
      })
      return block(`Request header field ${h} is not allowed by Access-Control-Allow-Headers in preflight response.`, false)
    }
    const age = Number(joined(res, 'access-control-max-age') ?? 5)
    const secs = Number.isFinite(age) && age >= 0 ? age : 5
    out.cache = { chrome: Math.min(secs, CHROME_MAX_AGE), firefox: Math.min(secs, FIREFOX_MAX_AGE) }
    steps.push({ kind: 'pass', title: 'Preflight passes', detail: `The browser remembers it for ${duration(out.cache.chrome)} in Chrome and ${duration(out.cache.firefox)} in Firefox.` })
  }

  steps.push({ kind: 'send', title: `${req.method} ${req.url}`, detail: include ? 'Sent with cookies, if the browser keeps cookies for this site.' : 'Sent without cookies.', headers: requestHeaders(req, headers) })
  const res = respond(server, { origin: req.from, preflight: false, requestHeaders: '' })
  if (!res) return block('No response was given.', false)
  steps.push({ kind: 'note', title: `The server answers ${res.status}`, detail: '', headers: res.headers })
  const reason = corsCheck(res, req.from, include)
  if (reason) {
    steps.push({ kind: 'fail', check: checkOf(reason), title: `The response fails the ${checkOf(reason).toLowerCase()} check`, detail: `${reason} The request reached the server and ran; only the page is kept from the answer.` })
    return block(reason, false, out.preflight ? '' : " If an opaque response serves your needs, set the request's mode to 'no-cors' to fetch the resource with CORS disabled.")
  }
  const expose = names(joined(res, 'access-control-expose-headers')).map((h) => h.toLowerCase())
  const all = [...new Set(res.headers.map(([k]) => k))].filter((k) => !k.startsWith('access-control-') && k !== 'vary')
  for (const h of all) {
    const ok = h !== 'set-cookie' && (SAFE_RESPONSE.includes(h) || expose.includes(h) || (expose.includes('*') && !include))
    ;(ok ? out.readable : out.hidden).push(h)
  }
  steps.push({
    kind: 'pass',
    title: 'The page can read the response',
    detail: out.hidden.length ? `Hidden from JavaScript: ${out.hidden.join(', ')}.` : 'Every header that came back is readable.',
  })
  return out
}

function requestHeaders(req: Request, kept: [string, string][]): [string, string][] {
  return [['origin', req.from], ...kept]
}

export function duration(s: number): string {
  if (s >= 3600 && s % 3600 === 0) return `${s / 3600} ${s === 3600 ? 'hour' : 'hours'}`
  if (s >= 60 && s % 60 === 0) return `${s / 60} ${s === 60 ? 'minute' : 'minutes'}`
  return `${s} ${s === 1 ? 'second' : 'seconds'}`
}
