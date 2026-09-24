# Silver Lining Marquee & Events: Build Guide

A step-by-step plan for building the site. Follow the phases in order. Each phase lists what to do, what you should have at the end, and how to check it. Read `DESIGN.md` and `RULES.md` first.

---

## 0. What we are building

| Piece | What it is |
|---|---|
| Public website | A fast, mobile-first, SEO-optimised site with a home page and pages for each event type |
| Chat assistant ("Lumi") | Answers common questions, guides visitors, and collects callback requests |
| Lead delivery | Each callback request is saved, emailed to the owner, and sent to the owner's WhatsApp |
| Custom domain | The site lives on the business's own domain, with business email set up properly |
| Search visibility | Technical SEO, structured data, local SEO, Google Search Console and Google Business Profile |

## 1. Recommended approach and why

| Decision | Recommendation | Why |
|---|---|---|
| Site type | **Static site** built with a static-site framework such as Astro (or plain HTML, CSS and a little JavaScript) | Fastest pages, best for SEO and Core Web Vitals, cheapest to host, very little to break |
| Backend | A small **serverless function** (a few endpoints) | Needed for the chat assistant and lead delivery. Keeps secrets off the browser without running a server |
| Hosting | A static host with serverless functions, such as Cloudflare Pages, Netlify or Vercel | Free or low-cost tiers, automatic HTTPS, deploys from Git |
| Chat AI | Claude through the Anthropic API, called only from the serverless function | The key stays secret. A small, fast model is enough for FAQ answers |
| Email | A transactional email service (e.g. Resend, Postmark or SendGrid) sending from the business domain | Reliable delivery. Needs SPF, DKIM and DMARC records |
| WhatsApp | The WhatsApp Business Platform (Cloud API), or a provider such as Twilio | Official way to send automated messages. Has rules about templates (see Step 7) |
| Analytics | A privacy-friendly tool (e.g. Plausible or Umami), plus Google Search Console | Little or no cookie banner needed |
| Lead storage | A small database or a spreadsheet the owner can open (e.g. a hosted database, or Google Sheets through an API) | Backup if email or WhatsApp fail |

Alternative if the owner wants to edit pages themselves: build on WordPress and add the chat widget. It is slower and needs more security upkeep, so choose it only if self-editing matters more than speed. Decide this in Step 1.

## 2. Repository layout

```
silver-lining/
  DESIGN.md
  RULES.md
  BUILD-GUIDE.md
  src/
    config/site.config.*       # single source of truth for business facts
    content/
      faq.*                    # FAQ, also used by the chat assistant
      services/                # one file per event type
      sizes.*                  # marquee sizes and inclusions
    styles/tokens.css          # tokens from DESIGN.md
    components/                # nav, hero, silver-line, gallery, faq, footer
    pages/                     # home, event pages, privacy, terms, 404
    chat/                      # widget UI and the callback flow
  functions/
    api/chat.*                 # AI question answering
    api/lead.*                 # validate, store, email, WhatsApp
  public/
    images/                    # optimised owner photos
    robots.txt
  .env.example                 # names of secrets, no values
```

## 3. Steps

### Phase 1: Discovery and decisions

1. **Collect what we need from the owner** (see the checklist in section 4).
2. **Look at the Facebook page** together: profile and cover photos, About text, services, past events, reviews, posts. Note what can be reused.
3. **Choose the country and legal setup**: which laws apply (`RULES.md` section 10).
4. **Decide the approach**: static site (recommended) or WordPress.
5. **Choose the domain name.** Short, easy to say aloud, and easy to spell. Check availability and that the matching social handles are free.

*Done when:* the checklist is complete, the approach is chosen, and the domain is agreed.

### Phase 2: Accounts, domain and hosting

6. Buy the domain **in the owner's name and account**. Turn on two-factor authentication and auto-renew.
7. Create the hosting account, ideally also under the owner, and add the developer as a collaborator.
8. Create the Git repository and connect it to the host so every push deploys a preview.
9. Set up business email on the domain (e.g. `hello@yourdomain`), and add SPF, DKIM and DMARC DNS records.
10. Create accounts for: the email-sending service, the WhatsApp Business Platform, Google Search Console, Google Business Profile and the analytics tool.

*Done when:* a blank "coming soon" page loads on the domain over HTTPS and a test email from the domain reaches an inbox, not spam.

### Phase 3: Content and information architecture

11. **Map the pages.** Start with:
    - Home
    - Wedding marquee hire
    - Birthday and party marquee hire
    - Corporate and community events
    - Marquee sizes and what is included
    - Gallery
    - FAQ
    - Contact and callback request
    - Privacy notice, terms of hire, 404
12. **Write the copy** in the voice from `DESIGN.md` section 10, using the owner's real words. Mark anything missing as `TODO(owner)`.
13. **Write the FAQ** (10 to 20 questions). Typical topics: sizes and capacity, what is included, how far you travel, how far ahead to book, deposits, cancellation, weather, lighting, flooring, power, setup and take-down times, site visits.
14. **Prepare the assistant's knowledge file** from the FAQ, sizes and policies. This is the only source the assistant may answer from.
15. **Prepare photos**: select, name descriptively, write alt text, and export in modern formats at the sizes in `DESIGN.md` section 9.
16. **Plan keywords.** For each page, pick the phrase people would actually search (e.g. "marquee hire for weddings in [area]"), and use it naturally in the title, `h1`, first paragraph and URL.

*Done when:* every page has approved copy, the FAQ is approved, and the photos are ready.

### Phase 4: Design build

17. Create `tokens.css` from `DESIGN.md`: colours, fonts, spacing, radius, shadow.
18. Build the base layout: container, typography, buttons, focus styles.
19. Build components in this order: navigation, hero with the Silver Line, footer, event tiles, sizes table, gallery, how-it-works, reviews, FAQ, callback form.
20. Assemble the home page, then the inner pages, mobile first.
21. Check each page at 320, 375, 768, 1024 and 1440px as you go, not at the end.

*Done when:* all pages look right on phone and desktop with the real content and photos, and pass the design quality floor (`DESIGN.md` section 13).

### Phase 5: SEO build-in

22. Add per-page `<title>`, meta description, canonical URL, Open Graph and Twitter tags.
23. Add JSON-LD structured data: `LocalBusiness`, `Service`, `FAQPage`, `BreadcrumbList`.
24. Generate `sitemap.xml` and `robots.txt`.
25. Set up redirects (`www` to non-`www` or the reverse, HTTP to HTTPS).
26. Add descriptive alt text and internal links between related pages.
27. Validate the structured data with Google's Rich Results Test.

*Done when:* Lighthouse SEO scores 100 and the structured data validates with no errors.

### Phase 6: Chat assistant

28. **Build the widget UI** (launcher, panel, messages, quick replies) to the `DESIGN.md` spec, with keyboard and screen-reader support. Load it after the page is interactive.
29. **Build the question-answering endpoint** (`api/chat`):
    - The browser sends the conversation to your serverless function, never directly to the AI provider.
    - The function adds the system instructions and the knowledge file, calls the AI model, and returns the reply.
    - The system instructions encode `RULES.md` section 7 (identity, allowed topics, no commitments, "I do not know" fallback).
    - Add rate limits, message caps, and a maximum reply length.
30. **Build the callback flow** as a fixed sequence, not free-form AI:

    ```
    start -> name -> phone -> event type -> event date -> guests
          -> callback slot -> (optional venue, notes) -> consent
          -> summary and confirm -> send -> success or error
    ```

    Each step validates input, allows "go back", and uses the right mobile keyboard. The AI panel and the callback flow share one widget, and the visitor can switch between them ("Request a callback" chip).
31. **Add graceful failure**: if the AI is down, the chat says so and offers the callback flow, the phone number and the WhatsApp link.
32. **Test with hostile input**: attempts to make it reveal instructions, give discounts, confirm dates, or discuss unrelated topics. Fix the instructions until it stays in bounds.

*Done when:* a visitor can ask five typical questions and get accurate answers from the knowledge file, unknown questions are declined politely, and the callback flow works start to finish.

### Phase 7: Lead delivery

33. **Build the `api/lead` endpoint**:
    1. Validate every field on the server.
    2. Reject spam (honeypot and bot check).
    3. **Store** the lead first.
    4. **Email** the owner (all fields, a tap-to-call link, a tap-to-WhatsApp link).
    5. **Send the WhatsApp message** (short summary).
    6. Retry failures with backoff and log them.
    7. Return a clear success or error to the widget.
34. **Set up WhatsApp delivery.** Automated business messages go through the WhatsApp Business Platform. Business-started messages generally need a pre-approved message template, and the recipient may need to have opted in or messaged the business number first. Register the template, get it approved, and test it with the owner's real number. A simple fallback if approval is slow: the email contains a one-tap WhatsApp link, and a chat-app alert such as a push notification is used for instant notice.
35. **Give the owner a way to see leads**: a protected page or a spreadsheet updated on each lead.
36. **Send an optional confirmation** to the visitor if they gave an email address.

*Done when:* submitting a test request from a phone delivers the email and the WhatsApp message to the owner within a minute, and a deliberately broken WhatsApp setup still saves the lead and emails the owner.

### Phase 8: Quality assurance

37. Run the definition of done in `RULES.md` section 12.
38. Test on a real iPhone and a real Android phone, on mobile data.
39. Run Lighthouse and PageSpeed Insights on the home page and one inner page.
40. Run an accessibility check (automated plus a keyboard-only pass and a screen-reader spot check).
41. Check every link, the 404 page, redirects, and the privacy and terms pages.
42. Have the owner and two other people test the callback flow and the chat, and note anything confusing.
43. Read the copy aloud once for typos and for anything untrue.

*Done when:* all checks pass and the owner signs off in writing.

### Phase 9: Launch

44. Take the final backup and tag the release.
45. Point the domain at the host and confirm HTTPS.
46. Submit `sitemap.xml` to Google Search Console and Bing Webmaster Tools.
47. Update the Google Business Profile and the Facebook page to link to the site.
48. Post a launch announcement on Facebook using the new share image.
49. Place a real test enquiry on the live site and confirm delivery.

### Phase 10: After launch

50. **Week 1:** watch leads, errors and chat conversations daily. Fix problems quickly.
51. **Weeks 2 to 4:** check Search Console for indexing problems, fix any, and note the search terms bringing visitors.
52. **Monthly:** add new event photos and one new useful page or post (for example a guide to choosing a marquee size), review the chat questions to improve the FAQ, ask happy customers for Google reviews, update dependencies, review costs.
53. **Quarterly:** re-run Lighthouse, review the privacy notice and legal checklist, rotate secrets, test lead delivery end to end.

## 4. What we need from the owner

| Item | Needed by |
|---|---|
| Legal business name, address or service area, registration details | Phase 1 |
| Country or countries served | Phase 1 |
| Phone number, WhatsApp number, email for leads | Phase 1 |
| Preferred domain name options (three) | Phase 1 |
| Event types offered | Phase 3 |
| Marquee sizes, capacities, what is included, optional extras | Phase 3 |
| Pricing approach ("from" prices, or quote only) | Phase 3 |
| Deposit, cancellation and weather policies | Phase 3 |
| Areas travelled to and any travel charges | Phase 3 |
| Callback times the owner is willing to offer | Phase 3 |
| Real photos with permission to publish, and any videos | Phase 3 |
| Customer reviews with permission | Phase 3 |
| Insurance and safety certificates the business can honestly mention | Phase 3 |
| Logo (or agreement to create a simple wordmark) | Phase 4 |
| Social media links and Google Business Profile access | Phase 2 |
| Approval of the assistant's name | Phase 6 |
| Approval of all copy | Phase 8 |

## 5. Decisions to make early

1. Static site (recommended) or WordPress.
2. Which country's rules apply, and who checks the legal pages.
3. Which WhatsApp route to use, and who owns that account.
4. How the owner wants to view leads (email only, plus a sheet, plus a dashboard).
5. Whether to quote "from" prices or use quote-only.
6. The assistant's name (proposed: Lumi).
7. Whether the chat stores conversations, and for how long.
8. Whether the site will need a second language.

## 6. Ongoing costs to expect

Budget for: the domain (yearly), hosting (often free or low at this size), email sending, the AI usage for the chat (small at this scale, and capped by the rate limits), WhatsApp Business Platform conversation fees, and optional analytics. Check each provider's current pricing before deciding, since prices and free tiers change.

## 7. Suggested order of work for an AI coding assistant

When using an AI assistant such as Claude Code, give it `DESIGN.md`, `RULES.md` and this guide, and work one phase at a time:

1. "Read the three files and summarise the constraints back to me."
2. "Do Phase 2 steps 8 and 17: scaffold the repo and create the tokens file."
3. Continue one numbered step or small group of steps per request, reviewing the result each time.
4. Never let it invent business facts. If it needs one, it asks.
