# ninajustin.com — prototype

Static, clickable prototype for client review. Plain HTML, CSS and vanilla JS. No build step needed to view it.

## Preview locally

```bash
cd site
npx serve .
# open http://localhost:3000
```

Internal links are extensionless (`about`, not `about.html`), the same clean URLs GitHub Pages serves. `npx serve` resolves them; `python3 -m http.server` does not. Use a local server, not `file://`. Page transitions, YouTube embeds and the saved cookie choice only work over http.

## Publish on GitHub Pages

Push the contents of `site/` (including `.nojekyll`) to the repo and enable Pages. All links are relative, so the site works under `https://<user>.github.io/<repo>/`.

## Editing the header or footer

The header and footer are repeated in every page between `<!-- [header.php] -->` / `<!-- [footer.php] -->` markers.
Edit `partials/header.html` or `partials/footer.html`, then run:

```bash
python3 ../scripts/sync_partials.py   # stamps the partials into every page
python3 ../scripts/check.py           # links, ≥3 images per detail page, ≤30-word teasers, identical partials
```

## Pages → future WordPress templates

| Prototype page | WP template | Notes |
|---|---|---|
| `index.html` | `front-page.php` | Hero, doors, feature blocks, ad banner, latest ideas |
| `the-human-advantage.html`, `strategic-advisory.html`, `speaking.html` | `page-{slug}.php` | Detail template. `theme-advisory` / `theme-speaking` body classes |
| `books-writing.html` | `page-books-writing.php` | Index of `book` CPT + writing |
| `the-home-within.html` | `single-book.php` | Editorial feature + external retailer links |
| `about.html`, `biography.html` | `page-about.php`, `page.php` | |
| `ideas.html` | `archive-idea.php` | CPT `idea` with taxonomy `idea_type` = article / interview / podcast / video |
| `ideas/*-sample.html` | `single-idea.php` | One layout, switches on type (player, embed, article) |
| `contact.html` | `page-contact.php` | Form → Contact Form 7 / Gravity Forms. `?type=` prefills enquiry type |
| `legal-notice.html`, `privacy-policy.html`, `cookie-policy.html` | `page.php` | |
| `partials/header.html`, `partials/footer.html` | `header.php`, `footer.php` | Cookie banner → consent plugin (e.g. Complianz / CookieYes) |
| `.card`, enquiry block | `template-parts/card.php`, `template-parts/enquiry.php` | |

## Brand

- Brand palette only: blue `#106FF5`, black `#241F21`, white `#FFFFFF`, as printed in NAJ Brand Guidelines ver1.26 (client decision, Dec 2026; the supplied logo PNGs are `#0045FF`, so the site uses the SVG logos instead). Greys and soft blues are tints of these three, defined in `:root` in `assets/css/main.css`.
- Type per NAJ Brand Guidelines ver1.26: **Playfair Display Medium** (primary, all serif at 500) + **Gotham Book** (secondary; Montserrat stands in until licensed files arrive). Drop licensed `Gotham-Medium.woff2` into `assets/fonts/` and uncomment the `@font-face` at the top of `main.css`.
- For production, self-host fonts instead of loading Google Fonts (EU/GDPR).

## Filled from public sources (Instagram @nina.aziz.justin, YouTube, ninajustin.com)

- Email nina@ninajustin.com · Instagram link · based in Amsterdam
- TEDx talk *The Resilience Equation* (TEDxCoolhaven Women, 18:14, Dec 2024), embedded on Speaking and the video page
- Amazon book link mybook.to/thehomewithin
- Reader stories on the book page, from Nina's Instagram posts (Oct 2026)
- Guest podcast: *The Human Advantage in an AI World* on The Becoming Years with Alina Wilson
- Female Factor interview title: *Empowering through adversity: how Nina inspires future leaders*

## Content still needed from the client

Marked on the site with dashed “To supply” tags:

- Podcast title, episodes, audio/embeds, platform links. Link for the guest episode on *The Becoming Years* and any other guest appearances
- Articles and interviews for Ideas & Perspectives
- Readers' OK to be named (Regina Larko, Sarah Rose Lapham, Natalia Mouawad), plus press reviews if any. Non-Amazon retailer links for *The Home Within*. Publisher and formats
- Booking contact, business address (map), LinkedIn and YouTube links
- Business name, registration and VAT numbers. Legal Notice, Privacy and Cookie Policy text
- Approval of draft copy on Advisory, Speaking, the book page and sample ideas
- Downloadable bio / press photos
- `1-3-THW-Books.zip` arrived empty
