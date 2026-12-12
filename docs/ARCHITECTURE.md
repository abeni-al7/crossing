# Architecture

Crossing is a TypeScript library with two front ends: a static web app and a command-line tool. There is no server.

```
core/src
  config.ts    read the YAML setup with line numbers; server rules or raw responses; the request list
  server.ts    what the server answers a preflight or a request, from rules or from the pasted responses
  fetch.ts     the browser's side: safelisted methods and headers, the preflight, the CORS check, readable headers
  findings.ts  setup mistakes, with the line, the cost and the fix
  report.ts    run every request, collect findings, pick the verdict, text output
  share.ts     pack the setup into a URL fragment and unpack it, with limits
  examples.ts  four made-up setups
  cli.ts       crossing check
web/src
  App.tsx                 state: the setup text, the open strip, the share/explain tab
  components/Bay.tsx      the strip bay: one strip per request, clearance boxes, opened leaves
  components/Findings.tsx, Verdict.tsx, Setup.tsx, Panels.tsx
  lib/view.ts             clearance boxes and the conflict mark from an outcome
  lib/explain.ts          the Gemini prompt and its citation check
```

## How a request is checked

`run` in fetch.ts follows the Fetch standard in the order a browser does:

1. Methods `CONNECT`, `TRACE` and `TRACK` throw before anything is sent.
2. Headers a page may not set (`Cookie`, `Host`, `Origin`, anything starting with `Sec-` or `Proxy-`) are dropped and noted.
3. Same-origin requests skip CORS entirely.
4. In `no-cors` mode only simple requests are allowed, and the response is opaque.
5. Otherwise the request needs a preflight when its method is not GET, HEAD or POST, or when any header is not safelisted. `Content-Type` is safelisted only for the three form types, and each safelisted value must be at most 128 bytes.
6. The preflight must return 2xx, then pass the CORS check (one `Access-Control-Allow-Origin` value equal to the origin, or `*` without credentials; `Access-Control-Allow-Credentials: true` when credentials are included), then list the method and every non-safelisted header. `*` counts only without credentials and never covers `Authorization`.
7. The real request gets the same CORS check. JavaScript can then read the safelisted response headers and those in `Access-Control-Expose-Headers`, never `Set-Cookie`.

The browser's console message is built at the step that fails, in Chrome's wording.

## The server

With rules, `server.ts` behaves like typical CORS middleware. It checks the origin against the list (exact entries, `*`, or `/regex/` entries tested as written). It answers with the CORS headers only when the origin is allowed and, for a preflight, only when the configured preflight status is 2xx. That models an OPTIONS route that never reaches the CORS code. With pasted responses, the same two responses are used for every request.

## Limits

- The setup is capped at 200 KB and 40 requests.
- Shared links over 8,000 characters are refused with a message. When a link is opened, the unpacked data is capped at 400 KB and must have the expected shape.
- Explain sends request results and findings only. The answer's `F` citations are checked against the list.

## Security

The site serves a strict Content Security Policy (`vercel.json`): scripts, styles and fonts from the site only, and network requests only to the site and Google's Gemini endpoint. Regular expressions from the setup run in the user's own tab against a handful of short origins, so a slow pattern can only slow that tab.
