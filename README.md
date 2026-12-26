# mu-seeker

A mobile-first web app for exploring Zen Buddhism by looking, sitting and asking. Built with [Astro](https://astro.build): every page is plain HTML, and loads only the scripts it needs.

## Run it

Needs Node 22.23.4 or newer.

```sh
npm install
npm run dev        # work on it, with live reload
npm run build      # make the finished site in dist/
npm run preview    # look at the finished site
```

The site is at <https://geksiong.github.io/mu-seeker/>. Every push to `main` is tested and then published there by `.github/workflows/publish.yml`.

`dist/` can also go on any other static host. For a subfolder, such as GitHub Pages: `BASE=/mu-seeker npm run build`. Offline use and installing on a phone need HTTPS.

## Where things are

| To change | Look in |
| --- | --- |
| An article | `src/content/library/<name>.md` |
| Koans, sits, chants, everyday practices, the first month, the short path through the library, lineage, comparisons and other short text | `src/data/*.yaml` |
| The shape that content must have | `src/content.config.ts` |
| A page | `src/pages/` (the file path is the address) |
| Parts shared by pages | `src/components/`, `src/layouts/Base.astro` |
| Bells, brushed circle, storage | `src/scripts/bells.ts`, `enso.ts`, `store.ts` |
| An experiment | `src/scripts/experiments/<id>.ts`, its text in `src/data/experiments.yaml` |
| The timing of a sit or a chant | `src/scripts/sit/schedule.ts`, `chant.ts`, `rounds.ts` |
| Search | `src/lib/search.ts` (how it matches, and other spellings of names), `src/pages/search.json.ts` (what is searched) |
| Looks | `src/styles/`: `base`, `shell` and `controls` everywhere, the rest per page |
| Offline support | `src/integrations/` |

## Add an article

Create a file in `src/content/library/`. Its name becomes its address.

```md
---
title: The Blue Cliff Record
summary: One line for the shelf.
group: texts        # start, texts, ideas, practice, schools, arts, beside or history
order: 27           # place on the shelf
next: [koans, linji]
read:
  - title: A book or translation
    note: Why it is worth reading.
    url: https://example.org   # leave out for a book without a link
---

Ordinary Markdown. End a quoted line with `\` to set verse.
Link to other pages like this: [Koans](/library/koans/).
```

Links to other sites get their icon by themselves.

## Check it

```sh
npm test           # timing, content links and logic
npm run test:e2e   # the built site in Chrome: every page, every experiment, whole sits, offline
npm run check      # types
```

## Credits

Fonts: Shippori Mincho and Zen Kaku Gothic New, under the SIL Open Font License (`public/licenses/`). Neither has letters such as ō and ū, so `tools/add-marks.py` builds them from the fonts' own shapes. The first version, a single page without a build step, is in `archive/v1`.
