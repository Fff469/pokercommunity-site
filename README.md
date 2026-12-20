# pokercommunity.by — own copy (from Tilda, 16.12.2026)

Static copy of the Tilda site «Наши Люди» (Tilda project 21655156). The look matches the original.
There are no Tilda scripts, no analytics, no «Made on Tilda» badge, and no requests to tildacdn.

## What's where

```
index.html            /         «О нас»: «Турниры» button, main image, community text
posts/index.html      /posts/   «Турниры»: «О нас» button, main image, 5 tournament posters, contacts
assets/css/fonts.css  TildaSans font (local files in assets/fonts/)
assets/css/grid.css   Tilda grid (t-container / t-col / t-prefix), pretty-printed
assets/css/blocks.css Tilda block styles (t1331 button row, t107 image, t004 text, t-btnflex)
assets/css/site.css   our own styles (nav button colours, dark #22242a background) — edit here
assets/fonts/         TildaSans VF + static weights (woff2/woff)
assets/img/           about-hero.jpg, tournaments-hero.jpg, tournament-1..5.jpg (Tilda originals)
```

The original Tilda HTML/CSS (for reference) is in `~/sites/_raw/pokercommunity-tilda-original/`.

## How to edit

- Text: edit the «Text block» section in `index.html` / `posts/index.html`. Use `<br>` for a line break.
- New tournament poster: put the jpg in `assets/img/` and copy one `<!-- Tournament poster N -->` block in `posts/index.html`.
- Colours and buttons: `assets/css/site.css`. Leave grid.css and blocks.css as they are unless you have a reason to change them.
- Links: the nav buttons use `/posts/` and `/`. Tilda served `/posts` without a slash. Nginx/caddy redirects that (see cutover), and python http.server sends a 301.

## Preview locally

```
python3 -m http.server 8795 --bind 127.0.0.1 --directory ~/sites/pokercommunity
```

## External dependencies / not working without Tilda

- Forms: none. Neither page has a Tilda form, so nothing used to be sent to Tilda leads/e-mail/CRM.
- Tilda statistics (tilda-stat) were removed, so there are no visit stats now. If needed, add Yandex.Metrika or another counter later.
- Favicon: Tilda's default logo was used. It was removed, so there is no favicon. Add `favicon.ico` to the root if wanted.
- Image lazy-load and resizing by Tilda CDN: replaced by the native `loading="lazy"` and the original files.
- og:image points to `https://pokercommunity.by/assets/img/...`, so it only works after the domain is moved to our server.
- Contacts are text only (no links), same as the original: @poker_unitycom, poker_community21, @WSMOG.
