// Mistakes in the server's CORS setup, each with what it costs and the fix.
// "exposed": another site can read data it should not. "broken": requests that should work fail. "note": worth knowing.

import { CHROME_MAX_AGE, FIREFOX_MAX_AGE, duration } from './fetch.ts'
import { origin, type Http, type Request, type Server, type Setup } from './config.ts'
import { regexOf } from './server.ts'

export type Level = 'exposed' | 'broken' | 'note'

export interface Finding {
  id: string
  level: Level
  title: string
  why: string
  fix: string
  line: number
  /** A concrete origin that shows the problem, when there is one. */
  proof?: string
}

export function findings(setup: Setup): Finding[] {
  const s = setup.server
  if (!s) return []
  const out = s.kind === 'rules' ? fromRules(setup) : fromRaw(s.preflight, s.response, setup)
  const rank = { exposed: 0, broken: 1, note: 2 }
  return out.sort((a, b) => rank[a.level] - rank[b.level] || a.line - b.line)
}

function fromRules(setup: Setup): Finding[] {
  const r = setup.server
  if (!r || r.kind !== 'rules') return []
  const out: Finding[] = []
  const at = (k: string, i?: number) => setup.line(i === undefined ? ['server', k] : ['server', k, i]) || setup.line(['server'])

  if (r.reflect && r.credentials)
    out.push({ id: 'reflect-credentials', level: 'exposed', title: 'Any site can read signed-in users’ data', why: 'The server echoes whatever Origin arrives and allows credentials, so a page on any site can call the API with the visitor’s cookies and read the answer.', fix: 'Check the Origin against a list of your own origins and echo it only when it matches.', line: at('reflect'), proof: 'https://attacker.example' })
  else if (r.reflect)
    out.push({ id: 'reflect', level: 'note', title: 'Every origin is allowed', why: 'Echoing any Origin without credentials is the same as *. Fine for public data, not for anything behind a login or an IP allowlist.', fix: 'Use * for public endpoints, or a list of origins.', line: at('reflect') })

  r.origins.forEach((e, i) => {
    const line = at('origins', i)
    if (e === 'null')
      out.push({ id: `null-${i}`, level: r.credentials ? 'exposed' : 'broken', title: 'The origin "null" is allowed', why: 'Sandboxed iframes, data: URLs and local files all send Origin: null, so any site can produce it by framing a sandboxed page.', fix: 'Remove null from the list. Serve the page that needs it from a real origin.', line, proof: 'null' })
    else if (e === '*' && r.credentials)
      out.push({ id: 'star-credentials', level: 'broken', title: '* cannot be used with credentials', why: 'Browsers refuse Access-Control-Allow-Origin: * on any request made with credentials, so every fetch with credentials: "include" fails.', fix: 'List the origins that send cookies; keep * only on endpoints that never need them.', line })
    else if (regexOf(e)) {
      const hit = attack(e, setup.requests)
      if (hit)
        out.push({ id: `regex-${i}`, level: 'exposed', title: `The pattern ${e} also matches ${hit}`, why: hit.startsWith('http://') ? 'It accepts plain http, so anyone on the same network can inject a page with that origin.' : 'A dot that is not escaped matches any character, and a pattern without ^ and $ matches inside longer names. Anyone can register a domain like that.', fix: 'Anchor the pattern with ^ and $, escape every dot (\\.), and spell out the scheme: /^https:\\/\\/([a-z0-9-]+\\.)?example\\.com$/.', line, proof: hit })
    } else if (e !== '*' && origin(e) !== e)
      out.push({ id: `shape-${i}`, level: 'broken', title: `${e} never matches`, why: `Browsers send origins as scheme, host and port only, with no path or trailing slash: ${origin(e) || 'that entry is not an origin at all'}.`, fix: `Write it as ${origin(e) || 'https://host'}.`, line })
  })

  const varies = r.reflect || r.origins.some((e) => e !== '*')
  if (varies && !r.vary)
    out.push({ id: 'vary', level: 'exposed', title: 'Responses change by origin without Vary: Origin', why: 'A CDN or browser cache can store the answer given to one site and serve it to another: a different site then gets your origin in Access-Control-Allow-Origin, or your own site gets a response without CORS headers.', fix: 'Send Vary: Origin on every response the CORS code touches, including ones that refuse the origin.', line: at('vary') })

  if (r.allowHeaders === '*' && setup.requests.some((q) => q.headers.some(([k]) => k === 'authorization')))
    out.push({ id: 'headers-auth', level: 'broken', title: 'Access-Control-Allow-Headers: * never covers Authorization', why: 'Browsers leave Authorization out of the wildcard on purpose, so requests that send a token are refused even without cookies.', fix: 'Name it: authorization, alongside the other headers the API reads.', line: at('allow_headers') })
  if (r.allowHeaders === '*' && r.credentials)
    out.push({ id: 'headers-star', level: 'broken', title: 'Access-Control-Allow-Headers: * fails for requests with credentials', why: 'When a request carries credentials the browser reads * as a header literally named "*", so every custom header on those requests is refused.', fix: 'List the headers by name, for example content-type, authorization.', line: at('allow_headers') })
  else if (r.allowHeaders === 'reflect')
    out.push({ id: 'headers-reflect', level: 'note', title: 'Every requested header is allowed', why: 'Echoing Access-Control-Request-Headers lets any allowed origin send any header. It rarely matters, but it also hides which headers the API really expects.', fix: 'List the headers the API reads.', line: at('allow_headers') })

  if (r.methods.length && !r.methods.includes('*')) {
    const used = [...new Set(setup.requests.map((q) => q.method))].filter((m) => !['GET', 'HEAD', 'POST'].includes(m) && !r.methods.includes(m))
    if (used.length) out.push({ id: 'methods', level: 'broken', title: `${used.join(', ')} ${used.length === 1 ? 'is' : 'are'} not in the allowed methods`, why: 'The front end sends it, and the preflight refuses it.', fix: `Add ${used.join(', ')} to the methods.`, line: at('methods') })
  }

  if (r.preflightStatus < 200 || r.preflightStatus > 299)
    out.push({ id: 'preflight-status', level: 'broken', title: `OPTIONS answers ${r.preflightStatus}`, why: 'Every preflight has to get a 2xx before the real request is sent. Routers often return 404 or 405 for OPTIONS when the CORS code is mounted after them.', fix: 'Mount the CORS handler before routing, or answer OPTIONS with 204.', line: at('preflight_status') })

  if (r.maxAge !== null && r.maxAge > CHROME_MAX_AGE)
    out.push({ id: 'max-age', level: 'note', title: `Max age ${duration(r.maxAge)} is capped`, why: `Chrome keeps a preflight for at most ${duration(CHROME_MAX_AGE)} and Firefox for ${duration(FIREFOX_MAX_AGE)}, whatever the server asks.`, fix: `Use ${CHROME_MAX_AGE} or less so the setting means what it says.`, line: at('max_age') })

  if (r.responseHeaders.length) {
    const hidden = r.responseHeaders.filter((h) => !['cache-control', 'content-language', 'content-length', 'content-type', 'expires', 'last-modified', 'pragma', 'set-cookie'].includes(h) && !r.exposeHeaders.includes(h) && !(r.exposeHeaders.includes('*') && !r.credentials))
    if (hidden.length) out.push({ id: 'expose', level: 'note', title: `JavaScript cannot read ${hidden.join(', ')}`, why: 'Cross-origin pages only see a short list of response headers unless the server exposes more.', fix: `Add ${hidden.join(', ')} to Access-Control-Expose-Headers if the front end needs ${hidden.length === 1 ? 'it' : 'them'}.`, line: at('expose_headers') })
  }
  return out
}

function fromRaw(pre: Http | null, res: Http | null, setup: Setup): Finding[] {
  const out: Finding[] = []
  const line = setup.line(['server'])
  for (const [h, which] of [[pre, 'preflight'], [res, 'response']] as const) {
    if (!h) continue
    const get = (n: string) => h.headers.find(([k]) => k === n)?.[1] ?? null
    const acao = get('access-control-allow-origin')
    if (acao === '*' && get('access-control-allow-credentials') === 'true')
      out.push({ id: `star-cred-${which}`, level: 'broken', title: `The ${which} pairs * with credentials`, why: 'Browsers refuse * on credentialed requests, so this only works without cookies.', fix: 'Echo the checked origin instead of *.', line })
    if (acao === 'null') out.push({ id: `null-${which}`, level: 'exposed', title: `The ${which} allows the origin "null"`, why: 'Any site can send Origin: null from a sandboxed iframe.', fix: 'Do not allow null.', line, proof: 'null' })
    if (acao && acao !== '*' && !/\borigin\b/i.test(get('vary') ?? ''))
      out.push({ id: `vary-${which}`, level: 'exposed', title: `The ${which} names an origin without Vary: Origin`, why: 'A shared cache can serve this answer to a different site.', fix: 'Add Vary: Origin.', line })
  }
  return out
}

/** Find an origin someone else could own that the pattern accepts. */
function attack(entry: string, requests: Request[]): string {
  const re = regexOf(entry)
  if (!re) return ''
  const hosts = new Set<string>()
  for (const q of requests) if (re.test(q.from)) hosts.add(new URL(q.from).host)
  const guess = origin(entry.slice(1, entry.lastIndexOf('/')).replace(/^\^/, '').replace(/\$$/, '').replace(/\\\//g, '/').replace(/\\\./g, '.').replace(/\(\?:?|\)\??/g, '').replace(/\.\*|\.\+|\[[^\]]*\][+*]?/g, 'app'))
  if (guess) hosts.add(new URL(guess).host)
  for (const h of hosts) {
    const site = h.split('.').slice(-2).join('.')
    const mine = (o: string) => {
      const host = new URL(o).hostname
      return host === site || host.endsWith('.' + site)
    }
    const candidates = [`https://evil-${site}`, `https://${h}.evil.net`, `https://${site}.evil.net`, `https://${h.replace('.', 'x')}`, `https://${h.replace(/\.(?=[^.]+$)/, 'x')}`, `http://${h}`]
    for (const c of candidates) if (re.test(c) && (!mine(c) || c.startsWith('http://'))) return c
  }
  return ''
}
