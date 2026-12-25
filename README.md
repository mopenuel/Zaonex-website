# Zaonex Agritrade — website

Static marketing site for Zaonex Agritrade Company Limited (Tanzanian agricultural exports).
No frameworks: plain HTML, CSS and JavaScript, with a tiny Python build step for shared layout.

## Project structure

```
index.html, about.html, …   Generated pages (deploy these). Do not edit by hand.
404.html, robots.txt, sitemap.xml, site.webmanifest

src/                         ← edit content here
  site.json                  Company name, phone, WhatsApp, emails, address, hours
  partials/                  Shared pieces: head, header, foot (footer), cta
  pages/                     One file per page

assets/
  css/main.css               All styles (tokens → base → components → pages → animations)
  js/main.js                 Navigation, scroll reveals, counters, slider, filters, lightbox, hero animations
  js/contact.js              Quote form (contact page only)
  icons/src/*.svg            Individual icons (source)
  icons/sprite.svg           Generated icon sprite used by the pages
  images/brand/              Logos (colour, light-for-dark-backgrounds, favicon mark)
  images/products|regions|gallery/   Optimised WebP photos
  images/decor/              Wheat stalk, leaves, field pattern used by animations

design/source-images/        Original full-resolution photos (not used by the site)
tools/build.py               Builds the pages from src/
tools/build-icons.py         Rebuilds the icon sprite from assets/icons/src/
```

## Editing

1. Change text in `src/pages/*.html`, shared parts in `src/partials/`, or contact details in `src/site.json`.
2. Run `python3 tools/build.py` to regenerate the root `.html` files.
3. Added or changed an icon in `assets/icons/src/`? Run `python3 tools/build-icons.py`.

Template syntax: `{{phone}}` inserts a value from `site.json` (or the page's front matter),
`{{> cta}}` inserts a partial, `{{icon leaf}}` inserts an icon.

## Previewing

Serve the folder over HTTP (icons are loaded from a sprite, which browsers block on `file://`):

```
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Images

Photos are WebP, resized to the largest size actually displayed. To add one, export it at
~1400px wide (and ~760px for cards), quality ~75, into the matching `assets/images/` folder.
