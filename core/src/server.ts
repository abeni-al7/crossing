// What the server sends back, from rules or from pasted responses.

import type { Http, Raw, Rules, Server } from './config.ts'

export interface Asked {
  origin: string
  preflight: boolean
  /** Access-Control-Request-Headers on a preflight, as the browser sends it. */
  requestHeaders: string
}

/** Turn "/^https:\/\/x$/i" into a RegExp, or null when the entry is not written as a regex. */
export function regexOf(entry: string): RegExp | null {
  const m = /^\/(.+)\/([a-z]*)$/.exec(entry)
  if (!m) return null
  try {
    return new RegExp(m[1]!, m[2]!.replace(/[^imsu]/g, ''))
  } catch {
    return null
  }
}

/** How the rules treat an origin: listed (or matched), allowed through "*", or not allowed. */
export function originRule(rules: Rules, origin: string): { how: 'match' | 'star' | 'none'; entry: string } {
  if (rules.reflect) return { how: 'match', entry: 'reflect' }
  for (const e of rules.origins) {
    const re = regexOf(e)
    if (re ? re.test(origin) : e === origin) return { how: 'match', entry: e }
  }
  return rules.origins.includes('*') ? { how: 'star', entry: '*' } : { how: 'none', entry: '' }
}

export function respond(server: Server, asked: Asked): Http | null {
  return server.kind === 'raw' ? fromRaw(server, asked) : fromRules(server, asked)
}

function fromRaw(raw: Raw, asked: Asked): Http | null {
  return asked.preflight ? raw.preflight : raw.response
}

function fromRules(rules: Rules, asked: Asked): Http {
  const headers: [string, string][] = []
  const status = asked.preflight ? rules.preflightStatus : 200
  if (!asked.preflight) for (const h of rules.responseHeaders) headers.push([h, sample(h)])
  const rule = originRule(rules, asked.origin)
  const corsRuns = !asked.preflight || (status >= 200 && status < 300)
  if (corsRuns && rule.how !== 'none') {
    headers.push(['access-control-allow-origin', rule.how === 'star' ? '*' : asked.origin])
    if (rules.credentials) headers.push(['access-control-allow-credentials', 'true'])
    if (asked.preflight) {
      if (rules.methods.length) headers.push(['access-control-allow-methods', rules.methods.join(', ')])
      const ah = rules.allowHeaders === 'reflect' ? asked.requestHeaders : rules.allowHeaders === '*' ? '*' : rules.allowHeaders.join(', ')
      if (ah) headers.push(['access-control-allow-headers', ah])
      if (rules.maxAge !== null) headers.push(['access-control-max-age', String(rules.maxAge)])
    } else if (rules.exposeHeaders.length) headers.push(['access-control-expose-headers', rules.exposeHeaders.join(', ')])
  }
  if (rules.vary) headers.push(['vary', 'Origin'])
  return { status, headers }
}

function sample(name: string): string {
  const known: Record<string, string> = {
    'content-type': 'application/json',
    'cache-control': 'no-store',
    etag: '"5f2a"',
    'x-request-id': '7d1c2e9a',
    'set-cookie': 'session=…; Secure; HttpOnly',
    'x-ratelimit-remaining': '58',
    link: '<…?page=2>; rel="next"',
  }
  return known[name] ?? '…'
}
