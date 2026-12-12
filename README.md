# Watchlist

A shared watchlist of movies and TV shows for Sam and Maya. Search TMDB to add
a title (the poster, runtime, genres and trailer fill in automatically), mark
who has seen it, filter for something under two hours or on a streaming service
you have, or let shuffle pick an unwatched title. Sort by date added, runtime,
release year or title. Watched titles are kept in a diary, month by month, with
a star rating from each of you.

Anyone with the link can browse. Only Sam and Maya can change things, after
signing in with Google.

**Stack:** React 19 · TypeScript (strict) · Vite · React Router 7 ·
Tailwind CSS 4 · Headless UI · Firebase Realtime Database and Google sign-in · TMDB API ·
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
be public; access is controlled by the database rules (see below).

The dev server uses the **real database**: what you change there shows up on
the live site.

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

## Members and access

| Who | Can do |
|---|---|
| Visitors (signed out, or any other Google account) | Browse everything, change nothing. |
| Members (Sam and Maya) | Everything, except change each other's rating. |

`members/<uid>` in the database says which Google account is who: the value is
`"sam"` or `"maya"`. The app can't change it. To set up an account:

1. Sign in on the site with it once. It will say the account isn't a member.
2. Copy its User UID from Firebase console → Authentication → Users.
3. In Realtime Database → Data, add the UID under `members` with the value
   `sam` or `maya`.

The two names are also built into the app (`Person` in `src/types.ts`) and the
rules, so a third member needs code changes too.

### Database rules

The rules are what protects the data; hiding buttons in the app is only for
looks. [`database.rules.json`](database.rules.json) is the record of them, but
**merging a change to it doesn't change the live rules**. Paste the file into
Firebase console → Realtime Database → Rules and press **Publish**. The Rules
Playground there tries out reads and writes without saving anything.

### Where sign-in works

Google sign-in only works on addresses listed in Firebase console →
Authentication → Settings → Authorized domains: `localhost` and the live site.
To sign in on a deploy preview, add its address there first (without
`https://`), and remove it after merging.

## Deploying (Netlify)

Netlify is connected to the GitHub repo:

- **Pushing to `main` deploys the live site.**
- **Every pull request gets a deploy preview**: its own URL with that branch's
  build, linked from the PR. Try changes there before merging. Previews use the
  real database too.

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
  firebase.ts            Firebase app, sign-in and database
  services/
    movies.ts            reads and writes titles; normalizes stored records
    settings.ts          our streaming services
    auth.ts              Google sign-in, and which member is signed in
    tmdb.ts              all TMDB calls (search, details, where to watch), cached
  hooks/                 live database subscriptions, who's signed in, TMDB names,
                         and the sort order and All/Films/TV choice (remembered per device)
  utils/                 pure helpers: filters, sorting, dates, duplicates,
                         streaming offers and services, YouTube links
  components/
    ToWatch, Watched     the two lists, built from list/ (header, chips, rows)
    FilmPage             one title (film/ has ratings, trailer, where to watch)
    AddFilm, EditFilm    Add and Edit, both around form/FilmForm
    form/                the form, TMDB search, genre and language pickers
    OurServices          picking our streaming services
    member/              sign-in prompt, account menu, members-only pages
    ui/                  bottom sheet, inputs, service logos, shared styles
  index.css              Tailwind setup and theme (fonts; light and dark colors)
  test/                  stand-ins used by the tests
database.rules.json      record of the live database rules
```

Tests sit next to the code they test (`*.test.ts(x)`). They never touch the
real database, Google sign-in or TMDB: all are mocked.

### Data

Each title is stored under `movies/<key>` in the Realtime Database:

| Field | Type | Notes |
|---|---|---|
| `type` | `"movie"` \| `"tv"` | |
| `title` | string | required |
| `tmdbId` | number | set when filled in from search; missing on older titles |
| `year`, `description`, `language`, `notes` | string | optional; `language` is an ISO 639-1 code like `en` |
| `genres` | number[] | TMDB genre IDs (movie and TV genres are different lists) |
| `runtime` | number | minutes; for TV, a typical episode |
| `fullPosterUrl`, `trailerUrl` | string | optional |
| `addedBy` | `"sam"` \| `"maya"` | missing on titles from before sign-in |
| `samHasSeen`, `mayaHasSeen` | boolean | |
| `ratings/sam`, `ratings/maya` | number | 0.5 to 5, in halves; only that person can change it |
| `watchingSince` | number | milliseconds since 1970; set by **Start watching**, cleared by **Stop**, kept once watched |
| `watchedDate` | number | milliseconds since 1970; set by **Mark as watched**; noon of the day if the date was changed |

A title is **watched** if it has a `watchedDate`, otherwise **being watched** if it
has a `watchingSince`, otherwise **to watch**. There's no separate status field.

The date a title was added isn't a field: it's decoded from the Firebase push
key (`utils/addedDate.ts`).

Outside `movies`:

| Path | Notes |
|---|---|
| `members/<uid>` | `"sam"` or `"maya"`; edited only in the Firebase console |
| `settings/services/<id>` | `true` for each streaming service we have, by TMDB provider ID |

`services/movies.ts` (`toMovie`) tolerates older records, e.g. runtimes saved
as text.

### Where to watch

The streaming data is for the **UK** and comes from TMDB, which gets it from
JustWatch. **JustWatch must be credited wherever it's shown**
(`ui/JustWatchCredit`). It's looked up live and never saved. Titles without a
`tmdbId` are matched by exact title and year; if there's no match, the card is
hidden.

The services you can pick are listed in `utils/services.ts`. To add one, find
its ID in TMDB's
[provider list](https://developer.themoviedb.org/reference/watch-providers-movie-list)
(region `GB`).
