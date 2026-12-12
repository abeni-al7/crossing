// The setup file: how the server answers cross-origin requests, and the requests front ends make.
//
// server:                       # either rules ...
//   origins: [https://app.example.com, /^https:\/\/[a-z]+\.example\.com$/]
//   reflect: false              # echo any Origin back
//   credentials: true
//   methods: [GET, POST, PUT]
//   allow_headers: [content-type]   # or "*", or "reflect"
//   expose_headers: [x-request-id]
//   max_age: 600
//   vary: true                  # sends Vary: Origin
//   preflight_status: 204       # what OPTIONS returns when it reaches the CORS code
//   response_headers: [content-type, x-request-id]
// server:                       # ... or raw responses, as curl -i prints them
//   preflight: |
//     HTTP/1.1 204 No Content
//     Access-Control-Allow-Origin: https://app.example.com
//   response: |
//     HTTP/1.1 200 OK
//     ...
// requests:
//   - name: Save settings
//     from: https://app.example.com
//     fetch: PUT https://api.example.com/settings
//     headers: { Content-Type: application/json }
//     credentials: include      # omit | same-origin | include
//     mode: cors                # cors | no-cors

import { LineCounter, isMap, isSeq, parseDocument, type Node } from 'yaml'

export const INPUT_LIMIT = 200_000

export interface Rules {
  kind: 'rules'
  origins: string[]
  reflect: boolean
  credentials: boolean
  methods: string[]
  allowHeaders: string[] | '*' | 'reflect'
  exposeHeaders: string[]
  maxAge: number | null
  vary: boolean
  preflightStatus: number
  responseHeaders: string[]
}

export interface Raw {
  kind: 'raw'
  preflight: Http | null
  response: Http | null
}

export interface Http {
  status: number
  headers: [string, string][]
}

export type Server = Rules | Raw

export interface Request {
  name: string
  from: string
  method: string
  url: string
  headers: [string, string][]
  credentials: 'omit' | 'same-origin' | 'include'
  mode: 'cors' | 'no-cors'
  line: number
}

export interface Problem {
  line: number
  message: string
}

export interface Setup {
  server: Server | null
  requests: Request[]
  problems: Problem[]
  /** Line of a key path such as ['server', 'origins', 1]. */
  line: (path: (string | number)[]) => number
}

const str = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'number' || typeof v === 'boolean' ? String(v) : '')
const list = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : typeof v === 'string' ? v.split(',').map((s) => s.trim()).filter(Boolean) : [])

export function parseHttp(text: string): Http | null {
  const lines = text.replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean)
  if (!lines.length) return null
  const m = /^HTTP\/[\d.]+\s+(\d{3})/.exec(lines[0]!)
  const headers: [string, string][] = []
  for (const l of m ? lines.slice(1) : lines) {
    const i = l.indexOf(':')
    if (i > 0) headers.push([l.slice(0, i).trim().toLowerCase(), l.slice(i + 1).trim()])
  }
  return { status: m ? Number(m[1]) : 200, headers }
}

export function readSetup(text: string): Setup {
  const counter = new LineCounter()
  const none: Setup = { server: null, requests: [], problems: [], line: () => 0 }
  if (!text.trim()) return none
  if (text.length > INPUT_LIMIT) return { ...none, problems: [{ line: 1, message: `The setup is over ${INPUT_LIMIT / 1000} KB.` }] }
  const doc = parseDocument(text, { lineCounter: counter, uniqueKeys: false })
  const problems: Problem[] = doc.errors.map((e) => ({ line: counter.linePos(e.pos[0]).line, message: e.message.split('\n')[0]! }))
  const line = (path: (string | number)[]) => {
    const n = doc.getIn(path, true) as Node | undefined
    const pair = path.length ? (doc.getIn(path.slice(0, -1), true) as Node | undefined) : undefined
    const at = n?.range?.[0] ?? pair?.range?.[0]
    return at === undefined ? 0 : counter.linePos(at).line
  }
  if (problems.length) return { ...none, problems, line }
  const root = doc.toJS() as Record<string, unknown> | null
  if (!root || typeof root !== 'object') return { ...none, problems: [{ line: 1, message: 'Expected a server: section and a requests: list.' }], line }

  let server: Server | null = null
  const s = root.server as Record<string, unknown> | undefined
  if (!s || typeof s !== 'object') problems.push({ line: 1, message: 'There is no server: section.' })
  else if ('preflight' in s || 'response' in s) {
    server = { kind: 'raw', preflight: parseHttp(str(s.preflight)), response: parseHttp(str(s.response)) }
  } else {
    const ah = s.allow_headers
    const status = Number(s.preflight_status ?? 204)
    server = {
      kind: 'rules',
      origins: list(s.origins),
      reflect: s.reflect === true,
      credentials: s.credentials === true,
      methods: list(s.methods).map((m) => m.toUpperCase()),
      allowHeaders: ah === '*' ? '*' : ah === 'reflect' ? 'reflect' : list(ah).map((h) => h.toLowerCase()),
      exposeHeaders: list(s.expose_headers).map((h) => h.toLowerCase()),
      maxAge: s.max_age === undefined || s.max_age === null ? null : Number(s.max_age),
      vary: s.vary === true,
      preflightStatus: Number.isInteger(status) && status >= 100 && status < 600 ? status : 204,
      responseHeaders: list(s.response_headers).map((h) => h.toLowerCase()),
    }
  }

  const requests: Request[] = []
  const rs = root.requests
  if (!Array.isArray(rs) || !rs.length) problems.push({ line: line(['requests']) || 1, message: 'There are no requests to check.' })
  else
    rs.slice(0, 40).forEach((r: Record<string, unknown>, i) => {
      const at = line(['requests', i])
      if (!r || typeof r !== 'object') return problems.push({ line: at, message: `Request ${i + 1} is not a mapping.` })
      const m = /^\s*([A-Za-z]+)\s+(\S+)\s*$/.exec(str(r.fetch))
      const from = str(r.from).trim()
      if (!m) return problems.push({ line: at, message: `Request ${i + 1}: write fetch as "METHOD https://host/path".` })
      if (!origin(from) && from !== 'null') return problems.push({ line: at, message: `Request ${i + 1}: from must be an origin like https://app.example.com.` })
      if (!origin(m[2]!)) return problems.push({ line: at, message: `Request ${i + 1}: the URL must start with http:// or https://.` })
      const hs = r.headers && typeof r.headers === 'object' && !Array.isArray(r.headers) ? Object.entries(r.headers as Record<string, unknown>).map(([k, v]) => [k.toLowerCase(), str(v)] as [string, string]) : []
      const cred = str(r.credentials)
      requests.push({
        name: str(r.name) || `Request ${i + 1}`,
        from,
        method: normalizeMethod(m[1]!),
        url: m[2]!,
        headers: hs,
        credentials: cred === 'include' || cred === 'omit' ? cred : 'same-origin',
        mode: str(r.mode) === 'no-cors' ? 'no-cors' : 'cors',
        line: at,
      })
    })
  return { server, requests, problems, line }
}

/** The origin of a URL ("scheme://host[:port]"), or '' when it is not an http(s) URL. */
export function origin(url: string): string {
  try {
    const u = new URL(url)
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.origin : ''
  } catch {
    return ''
  }
}

/** Fetch uppercases these six methods; any other is sent exactly as written. */
export function normalizeMethod(m: string): string {
  const up = m.toUpperCase()
  return ['DELETE', 'GET', 'HEAD', 'OPTIONS', 'POST', 'PUT'].includes(up) ? up : m
}
