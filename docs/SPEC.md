# Crossing: spec

## Problem

CORS errors are the most searched front-end error and the most guessed-at fix. The browser's message says what failed in one line, and the usual answer online is to set `Access-Control-Allow-Origin: *` or reflect whatever origin arrives. The first breaks as soon as cookies are involved; the second lets any site read a logged-in user's data. Teams find out in production, from a console they cannot see, because whether a preflight is sent and which header it checks depends on the method, the headers the front end adds, the credentials mode and the exact origin.

## What it does

Crossing takes the server's CORS behaviour and a set of requests from front ends, and runs the browser's algorithm (the Fetch standard's CORS check and CORS-preflight fetch) for each request:

1. Is the request "simple", or does it need a preflight? Which method or header made it need one?
2. If preflighted: what the OPTIONS request carries, what the server answers, and which check passes or fails (origin, credentials, method, each request header), with the message Chrome prints.
3. The actual request: does the response pass the CORS check, can JavaScript read the body, and which response headers it can read (the safelisted ones plus `Access-Control-Expose-Headers`).
4. How long the preflight is cached (`Access-Control-Max-Age`, capped by the browser).

The server side can be given two ways:
- **Rules**, the way most frameworks configure CORS: allowed origins (exact, `*`, or a regular expression), whether the origin is reflected, methods, allowed headers, credentials, exposed headers, max age, and whether OPTIONS reaches the handler.
- **Raw headers**, pasted from `curl -i` for the preflight and the actual response.

It then lists findings, each with its reason and a fix:
- reflecting any origin while allowing credentials (any site can read users' data);
- `null` allowed (sandboxed iframes and `file:` pages send it);
- an origin regex that is not anchored or does not escape dots (`evil-example.com`, `example.com.evil.net`);
- `*` together with credentials (the browser rejects it, so it never works);
- a response that varies by origin without `Vary: Origin` (a shared cache serves one site's answer to another);
- `Access-Control-Allow-Headers: *` with credentials (treated literally, so it allows nothing);
- an allowed origin written with a trailing slash or path, which never matches because browsers send origins without one;
- `Access-Control-Max-Age` beyond what browsers keep (Chrome 2 hours, Firefox 24 hours).

## Users

Front-end and back-end engineers debugging a CORS error; reviewers of a change to CORS middleware; security reviewers checking an API's cross-origin exposure.

## Scope

- Browser behaviour per the Fetch standard as Chrome and Firefox ship it. Differences noted where they exist (the max-age cap). Private and local network access rules are out of scope; browsers are still changing them.
- Runs entirely in the browser; a link carries the setup in the URL fragment; a CLI checks a rules file in CI.
- Not a proxy and does not send requests to the user's server.
- Gemini explain with the user's key, sending the steps and findings only.

## Success

On the example "dashboard API" a reviewer sees within a minute that the `fetch` with `credentials: 'include'` and a JSON content type sends a preflight, that the preflight fails because `Access-Control-Allow-Credentials` is missing (with the exact console message), that a plain GET from the same page passes but JavaScript cannot read `X-Request-Id`, and that the origin regex `https://.*example.com` lets `https://evil-example.com` read data.
