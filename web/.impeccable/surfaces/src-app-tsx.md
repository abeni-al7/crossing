---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Crossing web app

Scope: the single page at web/src/App.tsx. Mode: Operate. Audience: engineers debugging a CORS error, reviewers of CORS middleware changes, security reviewers. Job: see, for each request a front end makes, whether a preflight goes out, which check fails with the browser's message, what JavaScript can read, and which setup mistakes let other sites in. Content: the setup (YAML), the verdict, a strip per request with its clearance boxes and steps, findings with line and fix, share and explain. Constraints: the setup never leaves the tab unless shared (URL fragment) or explained (steps and findings only).

Owner away ("continue without stopping"); direction taken from the roll unattended, no decision page served.

## Direction contract

THESIS: A cross-origin request is a flight that needs clearance to land on another origin. The browser is the controller: it holds the request, asks the destination first when it must (the preflight), checks each answer, and either clears it or marks it unable. Crossing draws each request as a flight progress strip in a bay, with its callsign (the request's name), its route (origin to URL), and one clearance box per check that is stamped as it passes. Refuses the category default: a console-log list of red error lines.

OWN-WORLD: The strip bay. A dark slate board (#2c3639 family) holds buff request strips (#f3ead2) and pale blue preflight strips (#dbe7ee), each with a coloured holder edge. Black ink for printed fields, graphite grey (#5b605f) for pencil marks. Conflict red (#c0362c, text #a12a21) belongs only to exposure (another site can read). Hold amber (#9a5b00 text, #e8a33d holder) belongs only to blocked requests. Cleared is plain ink with a check stroke; no green. Sofia Sans for words (with Sofia Sans Condensed for strip fields), Red Hat Mono for headers, origins, URLs and messages copied from the browser. Square corners, 1px rules, strip holders as 6px left edges, no shadows, no gradients.

STORY: The engineer pastes the setup (or opens an example), reads the verdict, scans the bay for amber-held and struck strips, opens one to read its steps (the preflight it sent, the answer, the failing check, the console message), reads the findings in red and ink with the line and fix, then shares a link or asks for an explanation.

FIRST VIEWPORT: Slate header band: wordmark, Examples, Share, Explain. Left 5 of 12: the setup editor (mono), problems by line. Right 7: verdict, then the strip bay (signature), then findings.

FORM: Air traffic control flight progress strips, candidate 5 of 7, seed:da90dbe2b190e9a2. Signature move: the strip bay. One strip per request in a vertical rack, fixed height when closed: holder edge (amber when held, red when another site's request was cleared through a flaw, slate otherwise), callsign and method in condensed type, route as "origin to URL" in mono, then a row of clearance boxes (Preflight, Origin, Credentials, Method, Headers, Readable) each marked cleared, unable, or not needed, and the result word. Opening a strip slides out its steps as a pale blue preflight strip and a buff request strip below it. Raises: one rack read at a glance in fixed rows (from the split-flap board's rhythm); hinged layers that open one level deeper without leaving the page (from the acetate manual leaves, taken only as the opened strip); boxes built on a strict cell grid (from the Crouwel specimen); dense, small, boxed fields that still read (from the high-density site, taken only inside strips); the verdict band as a framed overhead sign with one big word (from the airport sign system, without its yellow); a sequence number on each strip (from the boarding pass). All six challengers declined.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
