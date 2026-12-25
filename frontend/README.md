# Spindle: frontend for the Spotify clone

A React single page app for the Express API in the parent folder. It covers browsing, playback,
likes, follows, playlists, profiles and an admin area. "Spindle" is a working name: change
`APP_NAME` in `src/constants/config.ts`, the title in `index.html` and `public/favicon.svg`.

## Requirements

- Node.js 22.12 or newer (Vite, Vitest and MSW need it)
- The backend running, by default on `http://localhost:5000`

## Run it

```bash
# In the parent folder: the backend
npm install
npm start

# In this folder: the frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173. To reach the admin area, set `isAdmin: true` on your user in MongoDB,
because the API has no way to create an admin. Admins also get an **Upload song** button on the Songs
page. The backend refuses uploads from everyone else.

## Environment variables

| Variable                     | Default                 | Purpose                                                                                                                                     |
| ---------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL`          | `/api`                  | What the browser calls                                                                                                                      |
| `API_PROXY_TARGET`           | `http://localhost:5000` | Where the dev and preview servers forward `/api`                                                                                            |
| `VITE_BACKEND_FIXES_APPLIED` | `false`                 | Turns on playlist delete and unfollow playlist. Read [the API notes](docs/API_INTEGRATION.md#switched-off-until-the-backend-is-fixed) first |

## Commands

| Command            | What it does                          |
| ------------------ | ------------------------------------- |
| `npm run dev`      | Start the dev server                  |
| `npm run build`    | Type check and build into `dist/`     |
| `npm run preview`  | Serve the build locally               |
| `npm run lint`     | Run ESLint                            |
| `npm run format`   | Format with Prettier                  |
| `npm test`         | Run unit and component tests          |
| `npm run test:e2e` | Run browser tests against the backend |

## Testing

`npm test` needs nothing else running: the API is mocked with MSW using shapes copied from real
responses.

`npm run test:e2e` drives the real backend, so **point the backend at a test database first**. The
tests create users, playlists, likes and follows, and leave them behind. The database needs at least
three songs and one artist. Run `npx playwright install chromium` once. The admin test also uploads to Cloudinary
and only runs when `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD` are set.

## Deploying

The backend sends no CORS headers, so the browser must reach it through the same address as the app.
Serve `dist/`, forward `/api/*` to the backend, and send every other path to `index.html`. With
nginx:

```nginx
location /api/ { proxy_pass http://localhost:5000; client_max_body_size 110m; }
location / { try_files $uri /index.html; }
```

## Stack

React 19, TypeScript, Vite, React Router, Redux Toolkit with RTK Query, Material UI, React Hook Form
with Zod, Day.js, Vitest, React Testing Library and Playwright. TypeScript stays on 6.0 because
typescript-eslint does not support 7 yet.

## Structure

```
src/
  app/          store, router, providers
  api/          RTK Query base and error handling
  features/     auth, songs, artists, albums, playlists, player, library, profile, search, home, admin
  components/   reusable UI that knows nothing about the API
  layouts/      root, main, auth and admin layouts
  hooks/ utils/ constants/ types/ theme/ styles/
  test/         test setup, fixtures and mock API
e2e/            Playwright tests
docs/           API reference
```

Each feature keeps its endpoints in `api/`, its logic in `hooks/` and its UI in `components/` and
`pages/`. Components never call `fetch`.

## Decisions worth knowing

- **Server data lives only in RTK Query.** Redux slices hold the token, the player and the current
  toast. The logged-in user comes from the cached profile query.
- **The player sits in the root layout**, so changing pages never interrupts it. Playback time stays
  out of Redux because it changes several times a second.
- **The player loads each song through `GET /api/song/:id`**, which is what makes the backend count
  a play. Song pages read from the list instead, so viewing one does not inflate its count.
- **Songs are looked up from one full list.** Playlists return bare song ids, so the app fetches all
  songs once and caches them. This suits a small catalogue. With thousands of songs, have the
  backend populate `songs` on playlists.

### Token storage

The backend accepts only a Bearer token, so the token is kept in `localStorage`. Any script running
on the page could read it, which means a cross-site scripting bug would expose it. HttpOnly cookies
would be safer but need backend support. There is no refresh endpoint: tokens last 10 days, then
the app asks people to log in again.

## Backend limitations

See [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md) for the endpoint reference and every
difference between the backend's intended and actual behaviour.
