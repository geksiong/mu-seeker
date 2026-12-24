# Seeker

A mobile-first web app for exploring Zen: experiments on the self, guided meditation, a lineage map, and comparisons with other traditions. Plain HTML, CSS and JavaScript, with no build step, no dependencies and no outside requests.

## Run

Open `index.html`, or serve the folder:

    python3 -m http.server 8000

Installing it on a phone and using it offline needs HTTPS (any static host will do).

## Where things are

- `js/content.js`: all teaching content (koans, sits, lineage, comparisons). Edit the words here.
- `js/library/`: the articles, in a small markdown-like format described at the top of `texts.js`
- `js/library.js`: Library pages
- `js/inquire.js`: the five experiments
- `js/sit.js`: meditation screen and timing
- `js/explore.js`: Trace, Compare and "What is Zen?"
- `js/core.js`: brushed circle, bells, saved state
- `js/app.js`: home, journal, routing

When you add a file, list it in `sw.js` so that it works offline.

Journal entries and settings live in the browser's localStorage and are never sent anywhere. Fonts are under the SIL Open Font License (see `fonts/`).
