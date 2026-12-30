# Benjamin Prybutok — Insurance Advisor

Ben's personal website, in his brand colors: navy `#142845`, slate `#294967`, gold `#D1AE6E` and cream `#F7F5F0`. The home page is deliberately short and personal: Ben's photo, his quote and four links that take visitors to the right page in one click. Everything else lives on its own page with a shareable URL.

Static website (HTML/CSS/JS, no build step), hosted on Netlify. Primary focus: **life insurance** and **group health benefits**. Quote requests are emailed to `Bpryb718@outlook.com`.

## Pages

| URL | File | What's on it |
|---|---|---|
| `/` | `index.html` | Living Insurance hero ("It's not about dying. It's about living."), the mission, and "What matters most to you?" links |
| `/coverage` | `coverage.html` | Life, group health, long-term care and business protection; the three ways to plan for long-term care; coverage FAQs |
| `/living-benefits` | `living-benefits.html` | How living benefits work, plus FAQs |
| `/about` | `about.html` | Meet Ben: bio, credentials, MDRT and the MDRT Code of Ethics |
| `/quote` | `quote.html` | "Discover Your Options": four discovery questions, a neutral summary, then an optional contact form |
| `/calculators` | `calculators.html` | Links to both calculators |
| `/life-insurance-calculator` | `life-insurance-calculator.html` | Ben's life insurance needs worksheet |
| `/retirement-calculator` | `retirement-calculator.html` | Retirement income gap calculator |
| `/thank-you` | `thank-you.html` | Shown after a request is sent |
| `/privacy` | `privacy.html` | Privacy notice (linked from the consent box) |

Clean URLs are set up in `_redirects` (Netlify). The `.html` addresses keep working too. Old one-page links such as `/#calculator` or `/#quote` are forwarded to the new pages by a short script at the top of `index.html`.

The header and footer are repeated in each page file (there is no build step). If you change one, change them all.

## Other files

| File | Purpose |
|---|---|
| `styles.css` | Styling for every page |
| `script.js` | Phone number setting and quote form submission |
| `calculators.js` | Both calculators: live totals, Print / Save PDF worksheets, and "Get a quote" links that carry the result to `/quote`. Nothing entered is stored or sent. |
| `chatbot.js` | Chat assistant: answers common questions, runs a quick coverage estimate and sends visitors to the right page or the quote form. Edit `TOPICS` to change its answers. |
| `_redirects` | Netlify clean URLs and old-link forwarding |
| `assets/img/` | Ben's headshot and optional photos (see below) |
| `assets/mdrt/` | Put the official MDRT logos here |

## How the discovery form works

Visitors answer four questions (no contact details or health questions) and see a summary of their answers. Contact details are optional. Coming from a calculator or the assistant (`/quote?interest=...&estimate=...`) or the "Talk to Ben" link (`/quote#contact`) skips straight to the summary and contact step.

Submissions go through [FormSubmit](https://formsubmit.co) (free, no server needed) and arrive at **Bpryb718@outlook.com** as a table with the four answers, name, state, email, phone, preferred contact method, consent, and any calculator interest or estimate. Nothing is sent unless the visitor checks the consent box.

**One-time activation:** the first time someone submits the form on the live site, FormSubmit sends a confirmation email to Bpryb718@outlook.com. Click **Activate** in that email — leads won't be delivered until you do. Check the junk folder.

Optional: after activating, FormSubmit gives you a random alias (e.g. `https://formsubmit.co/abc123...`). Swap it into `script.js` (`leadEmail`) and the `action` in `quote.html` so the real email address isn't visible in the page source.

## Still to do before launch

- [x] **Phone number** — the office line (856) 678-4430 (voice only) is set in `script.js` and shows in the footer, the chat assistant and the printed worksheets. Ben's signature also lists a cell (856-701-9195, no texts), a text-only line (856-372-1909) and a fax (1-856-581-8939), which aren't on the site.
- [x] **Headshot** — added as `assets/img/headshot.jpg` (480×600, cropped from the photo Ben supplied). The source photo is small, so swap in a larger original (~800×1000px or more) when one is available for a sharper image.
- [ ] **MDRT logos** — download the official Life Member and Qualifying Member logos from the MDRT member portal (mdrt.org → Membership → Logos/Brand resources) and save as:
  - `assets/mdrt/mdrt-life-member.png`
  - `assets/mdrt/mdrt-qualifying-member.png`

  Follow MDRT's logo usage guidelines (correct year, no alterations).
- [x] **Coverage photos** — `assets/img/product-life.jpg`, `product-group.jpg`, `product-ltc.jpg` and `product-business.jpg` are free photos from Unsplash (Unsplash License: free for commercial use, no attribution required), cropped to 960×600. Sources: life `photo-1609220136736-443140cffec6`, group `photo-1522202176988-66273c2fd55f`, long-term care `photo-1576765608535-5f04d1e3f289`, business `photo-1600880292203-757bb62b4baf` (each at https://images.unsplash.com/<id>). Replace with your own photos any time using the same file names.
- [ ] **License info** — add state license numbers if desired.
- [ ] **Living Insurance brand** (from the working binder) — trademark, domain and trade-name clearance for "Living Insurance"; owner and compliance approval of the new homepage copy, navigation labels, consent wording (`quote.html`) and privacy notice (`privacy.html`).
- [ ] **Not built yet, waiting on approval** — Longevity Center, Longevity Quotient assessment, John Hancock Vitality page (the "up to 25%" savings claim needs current carrier-approved wording), and the PAY funding-strategy content. Server-side lead handling (validation, rate limiting, CRM routing) would need a backend; the site currently emails leads via FormSubmit.
- [ ] **Compliance review** — replace the bracketed placeholders in the footer disclosures (agency, broker-dealer, states licensed) and have compliance approve the site, especially the retirement income gap calculator and the mention of guaranteed retirement income on the Meet Ben page.

## Hosting (Netlify)

The site is deployed on Netlify (benfin.netlify.app) from the `main` branch. Pushing to `main` publishes changes. Pages use root-relative links (`/coverage`, `/styles.css`), so the site must be served from the root of a domain.

## Preview locally

```bash
npx serve .
```

Then open the address it prints. `serve` understands clean URLs like `/coverage`; a plain `python3 -m http.server` only works if you add `.html` to each address.
