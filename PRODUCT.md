# Product

<!-- impeccable:product-schema 1 -->

> Inferred from the owner's brief ("use the default choices"; the owner is away and asked for the work to continue without them); no interview was run. Facts marked (inferred) are open to correction.

## Platform

web

## Stack

delegated: a TypeScript core package (setup reader with line numbers, a server model from rules or pasted curl responses, the Fetch standard's preflight and CORS checks, findings) that runs in the browser, in a Node CLI and in tests. React + Vite frontend, static, no backend: a shared link carries the setup compressed in the URL fragment. Gemini is called from the browser with the user's own key.

## Users

Front-end and back-end engineers looking at a CORS error they cannot reproduce; reviewers of a change to CORS middleware; security reviewers checking an API's cross-origin exposure. They know HTTP; they do not hold the Fetch standard's checks in their head, and the fix they reach for under pressure (echo every origin) opens a hole. (inferred)

## Product Purpose

Crossing runs each request a front end makes through the browser's CORS steps against the server's setup. It shows whether a preflight goes out and why, which check fails with the exact console message, what JavaScript can read, and how long the preflight is cached. It lists the setup mistakes that let other sites read data (reflected origins with credentials, null, loose patterns with a concrete look-alike domain, missing Vary) and those that make good requests fail. Success: the engineer knows which header to change, and that the change does not let anyone else in.

## Positioning

The console says what failed. Crossing shows every step that led there, and whether the "fix" opens the API to other sites.

## Operating Context

A browser tab beside the server code or a terminal with `curl -i`. The setup is written as a short YAML file; a shared link goes into a ticket. In CI the same check runs as `crossing check cors.yaml`.

## Capabilities and Constraints

- The Fetch standard as Chrome and Firefox ship it; private network rules out of scope.
- The setup never leaves the tab unless shared (URL fragment) or explained (steps and findings only).
- No requests are sent to the user's server.
- Examples are made-up domains.
- AI is optional and uses the user's own Gemini key.

## Evidence on Hand

No users or testimonials. Behaviour is fixed by tests: form content types stay simple; JSON and custom headers preflight; credentials need Allow-Credentials true; * fails with credentials; * never covers Authorization; a non-2xx preflight fails first; preflight caching is capped at 2 hours in Chrome; only safelisted and exposed headers are readable; a loose origin pattern is shown with a look-alike that it accepts.

## Product Principles

1. Show the step, not only the error.
2. Every fix is checked for what it lets in.
3. Use the browser's own words.
4. Nothing leaves the tab unless the user asks.

## Accessibility & Inclusion

WCAG 2.2 AA. Pass, blocked and exposed are told by words, never colour alone. Reduced motion respected. Keyboard reachable throughout.
