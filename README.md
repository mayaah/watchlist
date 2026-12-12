# Watchlist

A shared watchlist of movies and TV shows for Sam and Maya. Search TMDB to add
a title (the poster, runtime, genres and trailer fill in automatically), mark
who has seen it, filter for something under two hours, or let shuffle pick an
unwatched title. Sort by date added, runtime, release year or title. Watched titles are kept in a diary, month by month.

**Stack:** React 19 · TypeScript (strict) · Vite · React Router 7 ·
Tailwind CSS 4 · Headless UI · Firebase Realtime Database · TMDB API ·
Vitest + Testing Library · hosted on Netlify.

## Getting started

Requires Node 22.12 or newer (`.nvmrc` pins 26, which Netlify also uses).

```sh
npm install
cp .env.example .env.local   # then add your TMDB key, see below
npm run dev                  # http://localhost:3000
```

### Environment variables

| Variable | What it is |
|---|---|
| `VITE_TMDB_API_KEY` | A TMDB **v3** API key, from <https://www.themoviedb.org/settings/api>. |

Put it in `.env.local` (git-ignored). Vite reads env files only at startup, so
restart `npm run dev` after changing it.

Anything starting with `VITE_` is built into the JavaScript the browser
downloads, so it is **public**. That's fine for a free TMDB key; never put a
real secret in a `VITE_` variable.

The Firebase config lives in `src/firebase.ts`. Firebase web config is meant to
be public; access is controlled by the database rules.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` (or `npm start`) | Dev server with hot reload on port 3000. |
| `npm run build` | Type-checks, then builds the site into `dist/`. |
| `npm run preview` | Serves the `dist/` build locally, to check a production build. |
| `npm run typecheck` | TypeScript only (`tsc`). |
| `npm run lint` | ESLint (TypeScript, React hooks and Vite fast-refresh rules). |
| `npm test` | Runs the tests once (Vitest + jsdom). |
| `npm run test:watch` | Re-runs tests as files change. |

Before pushing: `npm run typecheck && npm run lint && npm test && npm run build`.

## Deploying (Netlify)

Netlify is connected to the GitHub repo:

- **Pushing to `main` deploys the live site.**
- **Every pull request gets a deploy preview**: a private URL with that
  branch's build, linked from the PR. Try changes there before merging.

Build settings live in [`netlify.toml`](netlify.toml) and override the Netlify
UI: build command, the `dist` publish folder, the Node version, and a redirect
so links like `/movie/…` work when opened directly.

`VITE_TMDB_API_KEY` must also be set in Netlify (Site configuration →
Environment variables, same value for all deploy contexts). After changing an
env var there, trigger a new deploy; existing builds don't pick it up.

Don't set `NODE_ENV=production` in Netlify: it would skip the dev dependencies
(TypeScript, Vite, Tailwind) the build needs.

## Project structure

```
src/
  main.tsx, App.tsx      entry point and routes
  types.ts, config.ts    the Movie type; TMDB settings from env vars
  firebase.ts            Firebase app + database
  services/
    movies.ts            all database reads/writes; normalizes stored records
    tmdb.ts              all TMDB calls (search, details, genres, languages), cached
  hooks/                 live database subscriptions, TMDB genre/language names,
                         and the Films/TV choice (kept in the URL as ?type=tv)
  utils/                 pure helpers: filters, sorting, dates, formatting, YouTube links
  components/
    ToWatch, Watched     the two lists, built from list/ (header, chips, rows)
    FilmPage             one title (film/ has the trailer and Sam/Maya pills)
    AddFilm, EditFilm    Add and Edit, both around form/FilmForm
    form/                the form, TMDB search, genre and language pickers
    ui/                  Input, Textarea and shared field/dropdown styles
  index.css              Tailwind setup and theme (fonts; light and dark colors)
```

Tests sit next to the code they test (`*.test.ts(x)`). They never touch the
real database or TMDB: both are mocked.

### Data

Each title is stored under `movies/<key>` in the Realtime Database:

| Field | Type | Notes |
|---|---|---|
| `type` | `"movie"` \| `"tv"` | |
| `title` | string | required |
| `year`, `description`, `language`, `notes` | string | optional; `language` is an ISO 639-1 code like `en` |
| `genres` | number[] | TMDB genre IDs (movie and TV genres are different lists) |
| `runtime` | number | minutes; for TV, a typical episode |
| `fullPosterUrl`, `trailerUrl` | string | optional |
| `samHasSeen`, `mayaHasSeen` | boolean | |
| `watchedDate` | number | milliseconds since 1970; set by **Mark as watched** |

The date a title was added isn't a field: it's decoded from the Firebase push
key (`utils/addedDate.ts`).

`services/movies.ts` (`toMovie`) tolerates older records, e.g. runtimes saved
as text.
