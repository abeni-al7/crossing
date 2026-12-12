---
name: Crossing
description: A CORS setup read as an air traffic control strip bay, with a slate header band and board, buff request strips and pale blue preflight strips in coloured holders, where hold amber marks the requests the browser blocked and conflict red marks the ones another site gets through.
colors:
  shell: "#2c3639"
  shell-2: "#3e4a4e"
  shell-tint: "#e2e8e8"
  on-shell: "#eef1f0"
  on-shell-2: "#b9c3c3"
  board: "#2c3639"
  strip: "#f3ead2"
  strip-rule: "#c9bb94"
  pre: "#dbe7ee"
  holder: "#56666b"
  red: "#c0362c"
  red-ink: "#a12a21"
  red-tint: "#f8e1de"
  amber: "#e8a33d"
  amber-ink: "#8a5200"
  amber-tint: "#fbebcf"
  ground: "#dfe1df"
  sheet: "#fbfbf9"
  sheet-2: "#f0f1ee"
  paper: "#fdfcf7"
  rule: "#c3c7c4"
  rule-2: "#dfe1de"
  ink: "#1b1f20"
  ink-2: "#454b4c"
  ink-3: "#5b605f"
  pencil: "#5b605f"
typography:
  sign:
    fontFamily: "'Sofia Sans Condensed', 'Sofia Sans', system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 4vw, 3.5rem)"
    fontWeight: 600
    lineHeight: 1
  display:
    fontFamily: "'Sofia Sans', system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 1.1rem + 1vw, 2.125rem)"
    fontWeight: 700
    lineHeight: 1.15
  wordmark:
    fontFamily: "'Sofia Sans', system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.5
  headline:
    fontFamily: "'Sofia Sans', system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.3
  result:
    fontFamily: "'Sofia Sans Condensed', 'Sofia Sans', system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 600
    lineHeight: 1.5
  callsign:
    fontFamily: "'Sofia Sans Condensed', 'Sofia Sans', system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.25
  body:
    fontFamily: "'Sofia Sans', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  body-sm:
    fontFamily: "'Sofia Sans', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  button:
    fontFamily: "'Sofia Sans', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: 1
  label:
    fontFamily: "'Sofia Sans', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  field:
    fontFamily: "'Sofia Sans Condensed', 'Sofia Sans', system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.5
  data:
    fontFamily: "'Red Hat Mono', ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.6
  data-small:
    fontFamily: "'Red Hat Mono', ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  none: "0"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
components:
  header-band:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.on-shell}"
    padding: "8px 24px"
    height: "56px"
  button-bar:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.on-shell}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
  button-bar-hover:
    backgroundColor: "{colors.shell-2}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
  button-ink-hover:
    backgroundColor: "{colors.shell}"
  line-button:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.data-small}"
    rounded: "{rounded.none}"
    padding: "0 8px"
    height: "44px"
  menu:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "4px 0"
    width: "380px"
  menu-item-hover:
    backgroundColor: "{colors.shell-tint}"
    textColor: "{colors.ink}"
    padding: "12px 16px"
  input-code:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    rounded: "{rounded.none}"
    padding: "12px"
    height: "520px"
  input-text:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "44px"
  panel:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "16px 24px 24px"
  panel-title:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink}"
    typography: "{typography.headline}"
    padding: "12px 24px"
  tab:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink-2}"
    height: "44px"
  tab-selected:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
  verdict-band:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "24px"
  bay:
    backgroundColor: "{colors.board}"
    rounded: "{rounded.none}"
    padding: "12px"
  strip:
    backgroundColor: "{colors.strip}"
    textColor: "{colors.ink}"
    typography: "{typography.callsign}"
    rounded: "{rounded.none}"
    padding: "8px 12px"
    height: "64px"
  clearance-box:
    backgroundColor: "{colors.strip}"
    textColor: "{colors.ink}"
    typography: "{typography.field}"
    padding: "4px 6px"
    height: "48px"
    width: "84px"
  clearance-box-unable:
    backgroundColor: "{colors.amber-tint}"
    textColor: "{colors.amber-ink}"
  clearance-box-unable-conflict:
    backgroundColor: "{colors.red-tint}"
    textColor: "{colors.red-ink}"
  leaf-strip-preflight:
    backgroundColor: "{colors.pre}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
  leaf-strip-request:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
  console:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    padding: "8px 12px"
  conflict-note:
    backgroundColor: "{colors.red-tint}"
    textColor: "{colors.red-ink}"
    padding: "8px 12px"
  grade-exposed:
    backgroundColor: "{colors.red}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "0 8px"
  grade-broken:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.none}"
    padding: "0 8px"
  grade-note:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.none}"
    padding: "0 8px"
---

# Design System: Crossing

## Overview

**Creative North Star: "The Strip Bay"**

Crossing treats a cross-origin request as a flight that needs clearance to land on another origin, and the browser as the controller who holds it, asks the destination first when it must, checks each answer, and either clears it or marks it unable. The page is a controller's position. A slate header band runs across the top; below it lies a pale grey ground with white sheet panels in 1px rules. The working instrument is the strip bay: a slate board holding one buff strip per request in a vertical rack, each strip seated in a coloured holder edge, numbered, named with its callsign, routed "origin to URL" in mono, and ruled into six clearance boxes (Preflight, Origin, Credentials, Method, Headers, Readable) that are marked as the browser works through them. Opening a strip slides out its steps as a pale blue preflight strip and a buff request strip.

The world is board, strip and ink. Sentences are Sofia Sans; the printed fields of a strip (callsign, box labels, result word, the verdict's one big sign word and its counts) are Sofia Sans Condensed; everything copied from HTTP or the browser (headers, origins, URLs, methods, console messages, line numbers) is Red Hat Mono. The page is dense and operational and recomputes as the engineer types. It refuses the category default for CORS: a console-log list of red error lines. Nothing in Crossing is green; a cleared request is plain ink with a check stroke.

Colour is a two-owner vocabulary. Hold amber belongs to requests the browser blocked: the holder of a held strip, its strike, the unable box, the console frame. Conflict red belongs to exposure, a request from another site cleared through a flaw in the setup. Everything else is ink on paper, sheet and slate, and every coloured state also says its word.

**Key Characteristics:**
- Slate header band and slate strip board; pale grey ground; white sheet panels with 1px rules; square corners everywhere.
- The strip bay: buff strips in 6px holder edges, a sequence number in a ruled stub, a callsign, a mono route and a strict grid of six clearance boxes.
- Two owned colours (amber for held, red for another site getting in), each always beside a word.
- Three faces with fixed roles: Sofia Sans for sentences, Sofia Sans Condensed for strip fields and the sign, Red Hat Mono for anything copied from the wire.
- Rank carried by weight, the 2px ink frame of the verdict and the slate board, not by shadow.
- No shadows, no gradients, no rounded corners, no green.

## Colors

Ink on paper, sheet and slate, with hold amber and conflict red each owning one meaning.

### Primary
- **Board Slate** (shell): the header band, the browser theme colour and favicon ground, the global focus outline, and the hover fill of ink buttons.
- **Slate, Lit** (shell-2): hover fill of the outlined buttons on the band.
- **Band Lettering** (on-shell): the wordmark and its strip glyph, bar-button text, and the focus outline on the band.
- **Band Lettering, Dim** (on-shell-2): the tagline and the 1px outline of bar buttons.
- **Slate Tint** (shell-tint): text selection and the Examples menu item hover and focus.
- **Strip Board** (board): the rack behind the strips. It is the same slate as the band by design; the band and the board are one material.

### Secondary
- **Conflict Red** (red): exposure only. The holder edge of a strip cleared through a flaw, the filled "Other sites get in" grade tag, and the frame of the conflict note in an opened strip.
- **Conflict Red Ink** (red-ink): red as text and frame: the "Exposed" sign word, the "Cleared" result and "through a flaw" on a conflict strip, the exposure count in the verdict, the conflict note text, and the console frame of a conflict strip.
- **Conflict Red Tint** (red-tint): the fill of the conflict note and of an unable box on a conflict strip.

### Tertiary
- **Hold Amber** (amber): blocked only. The holder edge of a held strip and the 2px strike through its callsign.
- **Hold Amber Ink** (amber-ink): amber as text and frame: the "Held" sign word, the "Unable" or "Refused" result, the blocked count in the verdict, an unable box's mark and note, the "Unable" step kind, the console frame and its "Browser console" label, and the outline and text of the "Good requests fail" grade tag.
- **Hold Amber Tint** (amber-tint): the fill of an unable clearance box.

### Neutral
- **Request Strip Buff** (strip): every strip face in the bay and its clearance boxes.
- **Strip Rule** (strip-rule): the ruling inside a strip: the sequence stub's divider, the box grid, the rule under an opened face, leaf dividers, the leaf-strip frames and the dashed stub of a request that was not sent.
- **Preflight Blue** (pre): the opened preflight leaf strip; nowhere else.
- **Holder Slate** (holder): the holder edge of a clear strip and of both leaf strips.
- **Ground** (ground): page background and scrollbar track.
- **Sheet** (sheet): every panel, input, the Examples menu, line buttons, and text on ink buttons.
- **Sheet, Shaded** (sheet-2): panel title strips, unselected tabs, the problems and error boxes, and a finding lit from an Explain citation.
- **Strip Paper** (paper): the opened request leaf strip, the browser console box, and text on the red grade tag.
- **Rule** (rule): panel borders, title-strip rules, the verdict's inner divider, tab dividers, the Explain answer's top rule, the "Worth knowing" tag outline.
- **Faint Rule** (rule-2): separators between verdict counts and between findings.
- **Ink** (ink): body text, ink buttons, the 2px verdict frame, the menu, problems and error frames, input focus borders, the selected tab's top rule, the strip's focus outline, the method in a route, the checkbox accent.
- **Ink, Second** (ink-2): intros, hints, the footer, routes, box labels, step details, header names, finding explanations, unselected tab text, verdict count labels.
- **Ink, Third** (ink-3): panel counts, finding numbers (F1), and the 1px border of inputs and line buttons.
- **Pencil** (pencil): graphite marks inside a strip: the sequence number, "not needed" and "not reached" boxes, the stub of a request that was not sent. Same value as Ink, Third; the name keeps the strip's pencil separate from the page's ink.

### Named Rules
**The Hold Amber Rule.** Amber means the browser blocked the request: a held holder, the strike, an unable box, the console frame, the "Held" sign, the blocked count and the "Good requests fail" tag. It is never a warning tint, a hover or a highlight.

**The Conflict Red Rule.** Red means another site can read what it should not: a conflict holder, "Cleared through a flaw", the conflict note, the "Exposed" sign, the exposure count and the "Other sites get in" tag. A blocked request is never red.

**The Word Beside It Rule.** No colour tells a state alone. Every box carries a glyph, a note and a hidden word (cleared, unable, not needed, not reached, partly); every strip says its result; every finding carries its grade in words; every verdict count has its label.

**The No Green Rule.** Cleared is ink with a check stroke. Nothing in Crossing is green.

## Typography

**Body Font:** Sofia Sans (with system-ui, sans-serif), weights 400 and 700 loaded.
**Field Font:** Sofia Sans Condensed (falling back to Sofia Sans), weight 600 loaded.
**Label/Mono Font:** Red Hat Mono (with ui-monospace, monospace), weights 400 and 700 loaded.

**Character:** A soft, even humanist sans for every sentence Crossing writes; its condensed cut at semibold for the printed fields of a strip, so a callsign and a box label read as typed onto the strip; and a geometric mono for everything taken from the wire. Mono sits a step below the text around it. Numerals are tabular throughout.

### Hierarchy
- **Sign** (Condensed 600, clamp(2.5rem, 4vw, 3.5rem), 1): the verdict's one word, "Exposed", "Held" or "Clear", above the verdict sentence. Red ink when exposed, amber ink when held, ink when clear.
- **Display** (700, clamp(1.5rem, 1.1rem + 1vw, 2.125rem), 1.15, balanced): the verdict sentence only.
- **Wordmark** (700, 1.375rem): "Crossing" beside its strip glyph; the empty-state heading uses the same size.
- **Headline** (700, 1.1875rem, 1.3): panel titles, with a count after them in third ink at 400.
- **Result** (Condensed 600, 1.1875rem): the result word at the right of a strip ("Cleared", "Unable", "Refused", "Same origin", "Opaque") and the verdict counts.
- **Callsign** (Condensed 600, 1.0625rem, 1.25): the request's name on a strip, one line with an ellipsis.
- **Body** (400, 1rem, 1.5): running text; intros capped at 75ch, the verdict line at 48ch, footer at 90ch.
- **Body Small** (400, 0.9375rem): hints, the example story, the problems list, citation summaries, footer.
- **Button** (700, 0.9375rem, 1): every button; tabs use 1rem.
- **Label** (400, 0.875rem): Examples menu descriptions. Leaf-strip titles use Condensed 600 at this size.
- **Field** (Condensed 600, 0.75rem): clearance box labels; step kinds ("Sent", "Answer", "Unable") and the "Browser console" label use the same cut at 0.8125rem.
- **Data** (mono 400, 0.8125rem, 1.6): the setup textarea, console messages, step titles that quote the wire (700), inline code.
- **Data Small** (mono 400, 0.75rem): the route (method in 700), sequence numbers, header lists, line buttons, finding numbers.

### Named Rules
**The Off The Wire Rule.** Anything copied from HTTP or the browser (a header, origin, URL, method, console message or line number) is Red Hat Mono; every sentence Crossing writes is Sofia Sans.

**The Printed Field Rule.** Sofia Sans Condensed is for the fields of a strip and the verdict sign: callsign, box labels, step kinds, leaf titles, result words and counts. It is only ever set at 600, the one weight loaded; it never sets a sentence.

## Layout

A sticky slate header band (min 56px, 8px by 24px padding, 24px gaps) holds the wordmark, the tagline and three outlined actions on the right: Examples (with a menu), Share and Explain, each with a 16px stroke icon. Below it the work area is a 4 to 8 grid capped at 1600px with 24px gutters and padding. Left: the Setup panel with a 520px mono textarea, its hint and problems by line, then the example story, then the Share and Explain tabs. Right: the verdict band, the Requests panel holding the strip bay, then the findings ("In the setup"). Panels in a column stack 24px apart.

The verdict band splits 5 to 6: the sign word, sentence and line on the left; on the right three counts (count first in condensed, label after) in rows split by faint rules. The bay sits inside its panel with 0 24px 24px margins: a slate board with 12px padding, strips stacked 8px apart. A closed strip face is a grid of a 32px sequence stub, the callsign over the route, the six clearance boxes (84px each) and the result (min 96px), at least 64px tall. The bay is a size container: when it is narrower than 1100px (which includes a 1440px desktop) the boxes drop to a second row under the callsign, stretched across six equal columns. An opened strip's steps indent to line up with the callsign (32px plus two 12px gaps) and stack 12px apart.

At 900px and below the work area becomes one column with the reading first (verdict, bay, findings), then the setup, the example story and the tabs. At 760px and below the header wraps with the three actions sharing one row, page padding drops to 12px and panel sides to 16px, the verdict stacks its counts under the sentence, the bay margins drop to 16px with 8px padding, the clearance boxes take the full strip width in a 3 by 2 grid, the route wraps instead of truncating, the opened steps lose their indent, and the textarea is 220px.

Spacing steps are 4, 8, 12, 16, 24 and 32px (s-1 to s-6). Panel bodies use 16px top and 24px sides and bottom; title strips 12px by 24px; findings 12px rows; the empty state 32px. Inside a strip the field grid is tighter: 2px between a label and its mark, 4px by 6px box padding.

### Named Rules
**The One Rack Rule.** Every request gets the same strip: same holder, same stub, same six boxes in the same order (the order the browser checks), so the rack reads down at a glance and an amber or red holder stands out of the column.

**The Hinged Leaf Rule.** Detail opens inside the strip, never on another page or in a dialog: the browser's message first, then the preflight leaf, then the request leaf (or a dashed stub saying it was not sent).

## Elevation & Depth

Flat. Depth is told by material and rule: pale ground, white sheet, buff strips on a slate board, pale blue and paper leaves inside an opened strip, and the 2px ink frame of the verdict band. The single box-shadow in the system is an inset 3px ink rule on top of the selected tab, a rule rather than elevation. The Examples menu is a sheet with a 1px ink border and no shadow. No surface carries a gradient.

### Named Rules
**The On The Board Rule.** Nothing floats. A strip is promoted by its holder colour, a panel by its frame, never by shadow or lift.

## Shapes

Square everywhere: panels, inputs, buttons, tabs, grade tags, the menu, strips, boxes and leaves. Borders are 1px rules on panels, inputs and strip grids; 1px ink on the menu and the problems and error boxes; 2px ink around the verdict band. Holders are 6px solid left edges on strips and leaf strips. A held callsign is struck with a 2px amber line, the way a controller strikes a strip. A request that never went out is a 1px dashed strip-rule box. Glyphs are 14px strokes on a 16px grid at 2px: a check (cleared), a cross (unable), a dash (not needed or not reached), and a check over a baseline rule (partly readable). The wordmark glyph and favicon draw a strip: an outlined body, a solid holder at its left, a check stroke.

### Named Rules
**The Strip Holder Rule.** State on a strip lives in the 6px left holder and the result word, never in the strip's buff fill; only an unable box takes a tint.

## Components

### Buttons
Square, bold, plain.
- **Shape:** square (0), 44px min height, 0 16px padding, 1px border, 8px gap to a 16px stroke icon.
- **Bar:** on the slate band, transparent with a dim-lettering outline; hover fills with lit slate; focus outline switches to band lettering. On phones the three share one row equally.
- **Ink:** the primary action in a panel (Make a link, Copy link, Explain this setup). Ink fill, sheet text; hover turns slate.
- **Line:** "line 5" in a finding or a problem: a 44px sheet button in small mono with a third-ink border that turns ink on hover; it selects that line in the setup.
- **Link:** "choose one" in a hint is an underlined inline text button (3px offset). Citations (F1) in an Explain answer are bold mono underlined buttons; a citation to a finding that does not exist is struck through in second ink.
- **Disabled:** 55% opacity, not-allowed cursor.
- **Motion:** background and border colour change over 160ms on the shared ease; nothing moves.

### Tabs
Share and Explain sit as two full-width 44px tabs split by a 1px rule. Unselected tabs are shaded sheet in second ink; the selected tab is sheet with ink text and a 3px inset ink rule on its top edge.

### Cards / Containers (panels)
- **Corner Style:** square.
- **Background:** sheet on the ground.
- **Border:** 1px rule; 2px ink on the verdict band.
- **Title strip:** headline type on sheet-2 with a 1px rule beneath; a count follows in third ink at regular weight.
- **Internal Padding:** 16px top, 24px sides and bottom (16px sides on phones).

### Inputs / Fields
- **Setup textarea:** sheet, 1px third-ink border, 12px padding, data type, vertical resize, no wrap, 520px tall (220px on phones); a file can be dropped on the whole panel.
- **Text and mono inputs:** 44px tall, 1px third-ink border, 0 12px padding; the shared link is a read-only mono input that selects on focus.
- **Checkbox:** 18px, ink accent.
- **Focus:** border turns ink, no outline ring.
- **Problems / errors:** a list or line in a 1px ink box on sheet-2, each problem led by its line button. Errors are ink and bold, never red or amber.

### Navigation
The header band is the only navigation: the wordmark home link with its strip glyph, the tagline (hidden on phones), and the three bar buttons. Examples opens a menu up to 380px wide, a sheet with a 1px ink border; each item is a bold title over a second-ink one-line story, slate-tinted on hover and focus.

### Verdict Band
The overhead sign. A 2px ink frame around one big condensed word ("Exposed" in red ink, "Held" in amber ink, "Clear" in ink), the verdict sentence in display type, and a one-line consequence in second ink. On the right, three counts: requests cleared, requests blocked, ways other sites get in. A non-zero blocked count is amber ink, a non-zero exposure count red ink. The sign word is hidden from screen readers; the heading carries the meaning.

### The Strip Bay (signature)
A panel titled "Requests" with its count and a one-line intro, holding the slate board. Each strip is a full-width button (aria-expanded) on buff with a 6px holder: slate when clear, amber when held, red when cleared through a flaw. Left to right: the two-digit sequence number in pencil mono inside a ruled stub; the callsign in condensed (amber-struck when held, underlined on hover) over the route in small mono with the method bold; the six clearance boxes on a strict strip-rule grid, each a condensed label over a glyph and a short note ("sent", "cookies", "2 custom", "2 hidden"), pencil when not needed or not reached, amber tint and bold amber ink when unable (red tint and red ink on a conflict strip); and the result word in condensed, with "through a flaw" in small bold red ink under a conflict "Cleared". Focus draws a 2px ink outline inset 4px.

Opening a strip rules off the face and slides out its steps (opacity and 6px rise over 180ms on the shared ease): the browser console box (paper, 1px amber-ink frame, condensed amber label, the message in mono), a conflict note in red on red tint when the request should not get through, the preflight leaf strip on preflight blue, and the request leaf strip on paper, each with a slate holder, a condensed title and ruled steps: a condensed step kind ("Sent", "Answer", "Cleared", "Unable" in amber ink), the step title (mono when it quotes the wire), a detail line, and the headers as a small mono list. A passing request ends with what JavaScript can read and what stays hidden.

### Findings
A panel titled "In the setup" with its count. Each finding is a row split by faint rules: a mono number (F1), a grade tag, a line button, then the title in bold, the reason in second ink, a concrete example origin in mono, and "Fix." with the change. Grade tags are 0 8px, 0.8125rem bold, square: "Other sites get in" filled conflict red with paper text, "Good requests fail" outlined and lettered in amber ink, "Worth knowing" outlined in rule with second ink. A finding cited from the Explain answer is lit with sheet-2.

## Do's and Don'ts

### Do:
- **Do** give every request one strip with the same 6px holder, 32px numbered stub, callsign, mono route and the six clearance boxes in the browser's order.
- **Do** keep amber for blocked and red for another site getting in, and put the word ("Unable", "Held", "through a flaw", "Other sites get in") beside every use.
- **Do** set anything copied from HTTP or the browser in Red Hat Mono, a step below the surrounding text.
- **Do** set strip fields and the verdict sign in Sofia Sans Condensed at 600 only.
- **Do** open detail inside the strip as leaf strips: pale blue for the preflight, paper for the request.
- **Do** keep every corner square, every rule 1px (2px for the verdict frame and the held strike) and every holder 6px.
- **Do** keep controls at a 44px minimum height and the inputs' third-ink border.

### Don't:
- **Don't** use green, or any colour, for cleared: cleared is ink with a check stroke.
- **Don't** use amber or red for errors, warnings, hovers, focus or emphasis; problems and errors are ink in an ink-framed box.
- **Don't** add shadows, gradients or rounded corners; the one inset 3px rule on the selected tab is a rule.
- **Don't** render the reading as a console-style list of red error lines.
- **Don't** tint a whole strip to show its state; state lives in the holder, the strike, the unable box and the result word.
- **Don't** open strip detail in a dialog or another page.
