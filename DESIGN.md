# Silver Lining Marquee & Events: Design System

This file is the visual source of truth. Anyone building a page (person or AI assistant) follows it. If something here conflicts with `RULES.md`, `RULES.md` wins.

---

## 1. Brief

| | |
|---|---|
| **Subject** | Marquee and event hire: marquees, and the furnishing and finishing that go with them |
| **Audience** | People planning weddings, engagements, birthdays, christenings, community and corporate events. Mostly on phones, often in the evening, often sharing the link with family on WhatsApp |
| **Primary job** | Get a visitor to request a callback in under a minute |
| **Secondary jobs** | Be found on Google, build trust fast, show real events, answer common questions without a phone call |
| **Feeling** | Calm, bright, reliable. Somewhere you would trust with the biggest day of your year |

## 2. Concept: "the silver lining"

A silver lining is the bright edge of a cloud with the sun behind it. Marquees are white canvas and warm festoon lights at dusk. The design combines the two: a cool, quiet, canvas-white page with deep dusk-blue sections, and one glowing silver edge that runs along the boundary between them.

**The one memorable element is the Silver Line** (section 8). Everything else stays quiet.

## 3. Colour tokens

Define these as CSS custom properties on `:root`. Never use a raw hex in a component.

| Token | Hex | Role |
|---|---|---|
| `--dusk` | `#1B2B3C` | Dark sections, hero background, footer, chat header |
| `--ink` | `#17212B` | Body text on light backgrounds |
| `--canvas` | `#F5F7FA` | Main page background (the marquee canvas) |
| `--mist` | `#DCE3EB` | Borders, dividers, subtle panels |
| `--silver` | `#AEB9C6` | The lining. Decorative only, never used for text |
| `--festoon` | `#F0B04B` | Primary buttons, bulb glow, highlights on dark |
| `--error` | `#B3261E` | Form errors |
| `--success` | `#1F7A4D` | Confirmations |

Colour rules:
- Text on `--dusk` is `--canvas`. Text on `--canvas` is `--ink`. Text on a `--festoon` button is `--ink`.
- `--festoon` is never used as text on a light background (poor contrast). On `--dusk` it is fine.
- One theme only. Depth comes from alternating `--canvas` and `--dusk` sections, not from a dark mode toggle.
- Minimum contrast: 4.5:1 for body text, 3:1 for large text and UI outlines.
- Focus ring: 3px `--dusk` on light sections, 3px `--festoon` on dark sections, 2px offset. Never remove it.

## 4. Typography

Load from Google Fonts with `font-display: swap` and a real fallback stack.

| Role | Family | Weights | Fallback |
|---|---|---|---|
| Headings and display | **Newsreader** (variable, optical size) | 400, 500 | `Georgia, "Times New Roman", serif` |
| Body and UI | **Figtree** | 400, 500, 600 | `system-ui, -apple-system, "Segoe UI", sans-serif` |

Scale (fluid, mobile first):

| Use | Size | Line height |
|---|---|---|
| Display / H1 | `clamp(2.5rem, 6vw + 1rem, 4.75rem)` | 1.05 |
| H2 | `clamp(1.875rem, 3vw + 1rem, 3rem)` | 1.1 |
| H3 | `clamp(1.25rem, 1vw + 1rem, 1.625rem)` | 1.2 |
| Body | `1.0625rem` (17px) | 1.6 |
| Small / captions | `0.875rem` | 1.5 |

Rules:
- Body line length stays under 65 characters (`max-width: 65ch`).
- Sentence case everywhere. No all-caps labels, no letter-spaced eyebrow text above headings.
- Do not colour or italicise a single word in a headline for emphasis.
- Headings use Newsreader at weight 400 to 500. Do not bold headings.
- Prices, dates and phone numbers use Figtree with tabular numbers (`font-variant-numeric: tabular-nums`).

## 5. Layout

Mobile first. Design at 375px, then scale up.

| | |
|---|---|
| Breakpoints | 600px, 900px, 1200px |
| Container | `max-width: 1180px`, side padding 20px (mobile), 40px (desktop) |
| Spacing scale | 4, 8, 12, 16, 24, 32, 48, 72, 112px |
| Section spacing | 72px mobile, 112px desktop |
| Alignment | Left-aligned text throughout. Centre only the closing call-to-action |
| Radius | Two values only: `8px` for controls and images, `20px` for the chat panel |
| Elevation | One shadow, used only on the chat panel and its launcher |

### Page order (home)

1. Hero
2. Events we cover
3. Marquee sizes and what is included
4. Recent events (gallery)
5. How hiring works
6. Reviews
7. Questions people ask (FAQ)
8. Request a callback
9. Footer

### Wireframes

Mobile hero:

```
+---------------------------+
| Silver Lining     [Menu]  |
|                           |
|  Marquees for the days    |
|  you plan for years.      |
|                           |
|  [Request a callback]     |
|  See marquee sizes        |
|                           |
|  ( real photo, dusk )     |
~~~~ the Silver Line ~~~~~~~~
|  canvas section begins    |
+---------------------------+
                      (Lumi)
```

Desktop hero:

```
+--------------------------------------------------------+
| Silver Lining          Events  Sizes  Gallery  FAQ  [Call back] |
|                                                        |
|  Marquees for the days       +--------------------+    |
|  you plan for years.         |                    |    |
|                              |   real photo,      |    |
|  Short supporting line.      |   marquee at dusk  |    |
|  [Request a callback]        |                    |    |
|  See marquee sizes           +--------------------+    |
~~~~~~~~~~~~~~~ the Silver Line ~~~~~~~~~~~~~~~~~~~~~~~~~~~
|  canvas section                                        |
+--------------------------------------------------------+
```

The headline above is a placeholder. Final copy comes from the owner's real wording.

## 6. Components

**Navigation**: Wordmark left. Desktop shows links plus a "Request a callback" button. Mobile collapses to a menu button that opens a full-screen sheet with large tap targets. The nav is sticky, with `padding-top: env(safe-area-inset-top)`.

**Buttons**:
- Primary: `--festoon` fill, `--ink` text, 8px radius, minimum height 48px.
- Secondary: 2px `--ink` outline (or `--canvas` outline on dark), transparent fill.
- Labels say what happens: "Request a callback", "See marquee sizes", "Send request". Never "Submit" or "Learn more".
- No arrows or symbols appended to labels.

**Event types**: Image-led tiles at *different* aspect ratios (weddings large, others smaller) so the grid has hierarchy. Do not make a wall of identical cards.

**Marquee sizes**: A table or definition list (size, guest capacity for seated and standing, what is included). This content is genuinely tabular, so use a table. It scrolls horizontally inside its own container on small screens.

**How hiring works**: A numbered sequence is correct here because it is a real process (enquire, callback, site visit, quote, confirm, set-up). This is the only place numbers are used as markers.

**Reviews**: Real quotes only, with the reviewer's first name and event type. Link to the Facebook or Google reviews page.

**FAQ**: Native `<details>` / `<summary>` elements. Content is also used by the chat assistant and the FAQ structured data.

**Callback form**: Shown at the bottom of the page and in the chat. Same fields, same validation. See `RULES.md` section 7.

**Footer**: `--dusk`. Contact details, service area, social links, privacy and terms links.

## 7. The chat assistant: "Lumi" (proposed name)

A small glowing festoon bulb. It is the site's only mascot, and it shows the brand colour in a friendly way.

| Element | Spec |
|---|---|
| Launcher | 56px round bulb, `--festoon` glow, bottom-right, 16px from edges, above the safe-area inset. Label "Ask Lumi" appears on desktop, icon only on mobile |
| Idle state | A very slow glow pulse (4s). Stops entirely under `prefers-reduced-motion` |
| Panel, mobile | Full-height sheet that slides up, 100dvh, with a clear close button |
| Panel, desktop | 380px wide, 560px tall max, 20px radius, the one allowed shadow |
| Header | `--dusk` with the bulb and "Lumi, the Silver Lining assistant" plus a line saying it is an AI |
| Messages | Assistant messages on `--mist`, visitor messages on `--dusk` with `--canvas` text |
| Quick replies | Rounded chips: "Marquee sizes", "Check a date", "Request a callback", "Ask a question" |
| Callback flow | One question at a time, with the right keyboard (numeric for phone and guests, date picker for date) and slot chips for the time. Progress is implied by a "Step 2 of 6" line |
| Confirmation | A clear summary card the visitor can check, then "Send request", then a success message stating exactly what happens next |
| Errors | Say what went wrong and how to fix it. Never blame the visitor. Offer a phone or WhatsApp link as a fallback |

The name "Lumi" is a proposal. The owner can rename it; change it in one place (`site.config`).

## 8. The Silver Line (signature element)

- An SVG path with a soft, scalloped cloud edge, running along the bottom of the hero and the top of the footer.
- Stroke: 2px `--silver`, with a soft glow (`filter: drop-shadow`) and a slight gradient toward `--canvas` at the ends.
- Motion: the line draws itself once on first load in about 1.2 seconds. It never animates again. It is static under `prefers-reduced-motion`.
- On mobile it stays at full width and simplifies to fewer scallops.
- It is decorative (`aria-hidden="true"`).

## 9. Imagery

- Use **only the owner's real photos** of real events and real stock. If a photo is missing, use a flat `--mist` placeholder with the correct aspect ratio. Do not use stock photos of other companies' marquees.
- Favour blue-hour and evening shots with lights on, plus clean daytime shots showing scale.
- Every image has descriptive alt text (what is shown, not "marquee image").
- Deliver AVIF or WebP with a JPEG fallback, sized responsively (`srcset`), lazy-loaded below the fold. The hero image is preloaded.
- Set explicit `width` and `height` to prevent layout shift.

## 10. Voice and copy

- Warm, plain, specific. Talk to one person planning one event.
- Say what the thing is and what it costs or includes, not how special it is.
- Avoid: "unforgettable", "dream", "bespoke", "world-class", "seamless".
- Keep the same word for the same action everywhere: the button says "Request a callback", the confirmation says "Callback requested".
- Avoid meta strings joined with dots ("Weddings · Parties · Corporate") and labels built as "WORD: fragment".

## 11. Motion

- One orchestrated moment: the Silver Line draw on load.
- Everything else moves only in response to the visitor: menu open, FAQ expand, chat open, button press.
- No scroll-triggered fade-ins on every section. No hover-lift on every card.
- All motion respects `prefers-reduced-motion: reduce`.

## 12. Deliberately avoided

Choices we rejected because they are the default look of generated sites:
- Cream background with a terracotta accent.
- Near-black background with an acid-green accent.
- Newspaper-style hairline rules and zero radius.
- Identical rounded cards with the same grey shadow.
- Tracked-out all-caps eyebrow labels above every heading.

## 13. Design quality floor

Before any page is called done: it works at 320px and at 1440px, keyboard navigation reaches everything with a visible focus ring, contrast passes, reduced motion is respected, and no horizontal scroll appears on the page body.
