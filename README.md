# Crossing

See what the browser does with your CORS setup.

Describe how your server answers cross-origin requests, either as the rules your CORS middleware is configured with or as responses pasted from `curl -i`, and list the requests your front end makes. Crossing runs each request through the browser's own steps from the Fetch standard:

- whether a preflight is sent, and which method or header made it necessary;
- what the OPTIONS request carries and what the server answers;
- which check fails (status, origin, credentials, method, each header), with the message Chrome prints in the console;
- what JavaScript can read from the response, and which headers stay hidden;
- how long the preflight is cached in Chrome and in Firefox.

It also reads the setup for the mistakes that matter:
- echoing any origin while allowing credentials, so any site can read a signed-in user's data;
- allowing the `null` origin, which any site can produce from a sandboxed iframe;
- origin patterns without anchors or escaped dots, shown with a look-alike domain they accept;
- responses that change by origin without `Vary: Origin`, which lets a shared cache hand one site's answer to another;
- `*` with credentials, `Access-Control-Allow-Headers: *` with `Authorization`, origins written with a trailing slash, an OPTIONS route that returns 404 or 405, and max ages browsers ignore.

The page is drawn as an air traffic controller's strip bay. Each request is a strip with one clearance box per check. A blocked request is held in amber with "Unable" struck through. A request that got through only because of a flaw in the setup carries the red conflict mark.

**Live:** https://crossing-cors.vercel.app (open an example, or write your own; nothing is sent to your server)

![Crossing on a dashboard API](docs/media/crossing-demo.gif)

## Examples

| Setup | What Crossing finds |
| --- | --- |
| A dashboard API | Saving settings sends JSON with cookies, so a preflight goes out. It fails because the server never sends `Access-Control-Allow-Credentials: true`. Loading public stats works, but JavaScript cannot read `X-Request-Id`. The origin pattern `/https:\/\/.*example.com/` was meant for subdomains and also accepts `https://evil-example.com`. |
| Echo every origin | Every request works, including one from any other site with the visitor's cookies. That is the problem. |
| A public API that added logins | `*` stops working once a request carries cookies. The partner origin is written with a trailing slash and never matches. `Access-Control-Allow-Headers: *` does not cover `Authorization`. |
| Pasted responses | Headers copied from curl for a server you cannot change. The admin call works until a tracing library adds `X-Trace-Id`, which the preflight does not allow. |

## Use it

In the browser, write the setup or open an example. Open a strip to see each step. Findings link to the line in the setup. Share makes a link with the setup compressed into the part after `#`, which browsers never send to a server. Explain asks Gemini with your own key and sends the results and findings, never the setup file.

In CI:

```sh
npx crossing check cors.yaml                    # fails when another site can read
npx crossing check cors.yaml --fail-on blocked  # also fails when a listed request is blocked
```

The setup format is described at the top of [core/src/config.ts](core/src/config.ts).

## What it does not do

- It does not send requests to your server. A rules setup describes what the server should do; to check what it really does, paste its responses.
- Redirects, cookies' own `SameSite` and third-party cookie rules, and private or local network access checks are out of scope. Browsers are still changing the last two.
- Messages are worded as Chrome prints them. Firefox's wording differs; the checks are the same.

## Run it locally

```sh
npm install
npm run dev -w web        # http://localhost:5250
npm test -w core && npm test -w web
```

## Docs

- [Spec](docs/SPEC.md)
- [Architecture](docs/ARCHITECTURE.md)
- Decisions: [1. Simulate the browser, not a proxy](docs/adr/0001-simulate-not-proxy.md), [2. Two ways to describe the server](docs/adr/0002-rules-or-responses.md), [3. Prove a loose pattern with a look-alike](docs/adr/0003-prove-with-a-look-alike.md)
