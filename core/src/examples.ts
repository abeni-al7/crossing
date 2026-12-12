// Example setups with made-up names. Each one is a common way CORS goes wrong.

export interface Example {
  id: string
  title: string
  story: string
  text: string
}

const dashboard = `# A dashboard API behind a cookie session.
server:
  origins:
    - https://app.example.com
    - /https:\\/\\/.*example.com/
  credentials: false
  methods: [GET, POST, PUT, DELETE]
  allow_headers: [content-type, authorization]
  expose_headers: []
  max_age: 86400
  vary: false
  response_headers: [content-type, x-request-id, etag]

requests:
  - name: Save settings
    from: https://app.example.com
    fetch: PUT https://api.example.com/settings
    headers:
      Content-Type: application/json
    credentials: include

  - name: Load public stats
    from: https://app.example.com
    fetch: GET https://api.example.com/stats
    credentials: omit

  - name: A look-alike domain reads the stats
    from: https://evil-example.com
    fetch: GET https://api.example.com/stats
    credentials: omit
`

const reflect = `# The "make the CORS error go away" setup: echo every origin, allow cookies.
server:
  reflect: true
  credentials: true
  methods: [GET, POST, PATCH, DELETE]
  allow_headers: reflect
  vary: true
  response_headers: [content-type, set-cookie]

requests:
  - name: The real front end
    from: https://shop.example.com
    fetch: GET https://api.example.com/me
    credentials: include

  - name: Any other site, with the visitor's cookies
    from: https://attacker.example
    fetch: GET https://api.example.com/me
    credentials: include

  - name: A sandboxed iframe
    from: "null"
    fetch: GET https://api.example.com/me/orders
    credentials: include
`

const wildcard = `# A public API that later added a cookie login.
server:
  origins: ["*", https://partners.example.com/]
  credentials: true
  methods: [GET, POST]
  allow_headers: "*"
  max_age: 600
  vary: true
  preflight_status: 204
  response_headers: [content-type, x-ratelimit-remaining, link]
  expose_headers: [x-ratelimit-remaining]

requests:
  - name: Anonymous search
    from: https://www.example.org
    fetch: GET https://api.example.com/search?q=lamps
    credentials: omit

  - name: Signed-in search with a token
    from: https://www.example.org
    fetch: GET https://api.example.com/search?q=lamps
    headers:
      Authorization: Bearer ey…
    credentials: omit

  - name: A partner posts an order with cookies
    from: https://partners.example.com
    fetch: POST https://api.example.com/orders
    headers:
      Content-Type: application/json
    credentials: include
`

const raw = `# Responses pasted from curl -i, for a server whose code you cannot see.
server:
  preflight: |
    HTTP/2 204
    access-control-allow-origin: https://admin.example.com
    access-control-allow-methods: GET, POST, DELETE
    access-control-allow-headers: content-type, x-csrf-token
    access-control-allow-credentials: true
    access-control-max-age: 7200
    vary: Origin
  response: |
    HTTP/2 200
    content-type: application/json
    access-control-allow-origin: https://admin.example.com
    access-control-allow-credentials: true
    access-control-expose-headers: x-total-count
    x-total-count: 412
    vary: Origin

requests:
  - name: Delete a user from the admin panel
    from: https://admin.example.com
    fetch: DELETE https://api.example.com/users/42
    headers:
      X-CSRF-Token: 9f1c…
    credentials: include

  - name: The same call with a trace header added
    from: https://admin.example.com
    fetch: DELETE https://api.example.com/users/42
    headers:
      X-CSRF-Token: 9f1c…
      X-Trace-Id: 1b2c
    credentials: include
`

export const EXAMPLES: Example[] = [
  { id: 'dashboard', title: 'A dashboard API', story: 'Cookies are not allowed, so saving fails; a pattern meant for subdomains also lets a look-alike domain in.', text: dashboard },
  { id: 'reflect', title: 'Echo every origin', story: 'The usual fix for a CORS error: every request now works, including ones from any other site, with the visitor’s cookies.', text: reflect },
  { id: 'wildcard', title: 'A public API that added logins', story: '* worked until a request needed cookies. A trailing slash and a wildcard header list fail quietly too.', text: wildcard },
  { id: 'raw', title: 'Pasted responses', story: 'Headers copied from curl for a server you cannot change: one extra header from a tracing library breaks the call.', text: raw },
]
