import { describe, expect, it } from 'vitest'
import { EXAMPLES, check, fromFragment, parseHttp, readSetup, run, toFragment, type Request, type Rules } from '../src/index.ts'

const ex = (id: string) => check(EXAMPLES.find((e) => e.id === id)!.text)
const outcome = (id: string, name: string) => ex(id).outcomes.find((o) => o.request.name === name)!

const rules = (over: Partial<Rules> = {}): Rules => ({
  kind: 'rules',
  origins: ['https://app.test'],
  reflect: false,
  credentials: false,
  methods: ['GET', 'POST', 'PUT'],
  allowHeaders: ['content-type'],
  exposeHeaders: [],
  maxAge: null,
  vary: true,
  preflightStatus: 204,
  responseHeaders: ['content-type'],
  ...over,
})
const req = (over: Partial<Request> = {}): Request => ({ name: 'r', from: 'https://app.test', method: 'GET', url: 'https://api.test/x', headers: [], credentials: 'same-origin', mode: 'cors', line: 1, ...over })

describe('when a preflight is sent', () => {
  it('skips it for simple requests, including form content types', () => {
    expect(run(rules(), req()).preflight).toBe(false)
    expect(run(rules(), req({ method: 'POST', headers: [['content-type', 'text/plain;charset=utf-8']] })).preflight).toBe(false)
  })

  it('sends it for JSON, custom headers and other methods, and names why', () => {
    const o = run(rules(), req({ method: 'PUT', headers: [['content-type', 'application/json'], ['x-trace', '1']] }))
    expect(o.preflight).toBe(true)
    expect(o.why).toEqual(['PUT', 'content-type', 'x-trace'])
    expect(o.steps[0]!.headers).toContainEqual(['access-control-request-headers', 'content-type,x-trace'])
  })

  it('drops headers pages may not set, without making the request preflighted', () => {
    const o = run(rules(), req({ headers: [['cookie', 'a=1'], ['user-agent', 'x']] }))
    expect(o.steps[0]!.title).toContain('drops cookie')
    expect(o.why).toEqual(['user-agent'])
  })
})

describe('the CORS check', () => {
  it('needs Allow-Credentials: true for credentialed requests', () => {
    const o = run(rules(), req({ credentials: 'include' }))
    expect(o.result).toBe('blocked')
    expect(o.message).toContain("is '' which must be 'true' when the request's credentials mode is 'include'")
    expect(o.message).toContain("set the request's mode to 'no-cors'")
  })

  it('refuses * with credentials, and a * method or header list too', () => {
    const star = rules({ origins: ['*'], credentials: true, methods: ['*'], allowHeaders: '*' })
    expect(run(star, req({ credentials: 'include' })).message).toContain("must not be the wildcard '*'")
    const anon = run(star, req({ method: 'PATCH', headers: [['x-a', '1']], credentials: 'omit' }))
    expect(anon.result).toBe('pass')
  })

  it('never lets * cover Authorization', () => {
    const o = run(rules({ origins: ['*'], allowHeaders: '*' }), req({ headers: [['authorization', 'Bearer x']], credentials: 'omit' }))
    expect(o.message).toContain('Request header field authorization is not allowed')
  })

  it('fails a preflight that is not 2xx before checking anything else', () => {
    const o = run(rules({ preflightStatus: 405 }), req({ method: 'PUT' }))
    expect(o.message).toContain('It does not have HTTP ok status.')
  })

  it('caps the preflight cache per browser', () => {
    expect(run(rules({ maxAge: 86400 }), req({ method: 'PUT' })).cache).toEqual({ chrome: 7200, firefox: 86400 })
    expect(run(rules(), req({ method: 'PUT' })).cache).toEqual({ chrome: 5, firefox: 5 })
  })

  it('shows only safelisted and exposed headers to JavaScript', () => {
    const o = run(rules({ responseHeaders: ['content-type', 'x-request-id', 'set-cookie'], exposeHeaders: ['x-request-id'] }), req())
    expect(o.readable).toEqual(['content-type', 'x-request-id'])
    expect(o.hidden).toEqual(['set-cookie'])
  })

  it('does nothing for same-origin requests', () => {
    expect(run(rules({ origins: [] }), req({ url: 'https://app.test/api' })).result).toBe('same-origin')
  })
})

describe('the examples', () => {
  it('dashboard: saving fails on credentials, and a look-alike domain gets in', () => {
    expect(outcome('dashboard', 'Save settings').message).toContain("Access-Control-Allow-Credentials' header in the response is ''")
    expect(outcome('dashboard', 'Load public stats').hidden).toEqual(['x-request-id', 'etag'])
    const f = ex('dashboard').findings.find((x) => x.id === 'regex-1')!
    expect(f.level).toBe('exposed')
    expect(f.proof).toBe('https://evil-example.com')
    expect(f.line).toBe(5)
  })

  it('reflect: every site reads with cookies, and the verdict says so', () => {
    const r = ex('reflect')
    expect(r.verdict).toBe('exposed')
    expect(r.outcomes.every((o) => o.result === 'pass')).toBe(true)
    expect(r.findings[0]!.id).toBe('reflect-credentials')
  })

  it('wildcard: the trailing slash, * with cookies and Authorization', () => {
    const ids = ex('wildcard').findings.map((f) => f.id)
    expect(ids).toEqual(expect.arrayContaining(['star-credentials', 'shape-1', 'headers-auth', 'headers-star']))
    expect(ex('wildcard').verdict).toBe('blocked')
  })

  it('raw: one extra header from a library breaks the call', () => {
    expect(outcome('raw', 'Delete a user from the admin panel').result).toBe('pass')
    expect(outcome('raw', 'The same call with a trace header added').message).toContain('x-trace-id is not allowed')
  })
})

describe('reading the setup', () => {
  it('reports bad requests with their line', () => {
    const s = readSetup('server:\n  origins: [https://a.test]\nrequests:\n  - fetch: GET nowhere\n    from: https://a.test\n')
    expect(s.problems).toEqual([{ line: 4, message: 'Request 1: the URL must start with http:// or https://.' }])
  })

  it('parses curl -i output, with or without a status line', () => {
    expect(parseHttp('HTTP/2 204\nVary: Origin\n')).toEqual({ status: 204, headers: [['vary', 'Origin']] })
    expect(parseHttp('Access-Control-Allow-Origin: *')!.status).toBe(200)
  })

  it('round-trips through a link', async () => {
    const text = EXAMPLES[0]!.text
    expect(await fromFragment('#' + (await toFragment({ text })))).toEqual({ text })
  })
})
