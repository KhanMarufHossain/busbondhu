# BusBondhu frontend

React and Vite progressive web app for Dhaka bus journey search.

## Run locally

1. Install Node.js 22+ and install packages with `npm ci`.
2. Start the API and PostgreSQL database using the backend and database setup instructions.
3. Configure the API's `CORS_ORIGINS` to allow the Vite origin.
4. Start the app with `npm run dev`; the default API URL is `http://127.0.0.1:8000`.

Passengers can browse stops and search journeys without an account. Sign in is
required to submit reports or use contributor tools. Administrators use the
separate `/admin-portal.html` site; the `/admin` route redirects there.

For a local production preview, build with `VITE_BUS_BONDHU_API_URL=/api npm run
build` and then run `npm run preview`. The preview server proxies `/api` to the
local backend. For a deployed frontend and API on different origins, set
`VITE_BUS_BONDHU_API_URL` to the public API URL and allow the frontend origin in
`CORS_ORIGINS`.

### Presentation demo without a database

For a frontend-only walkthrough, run `VITE_DEMO_MODE=true npm run dev`. It
provides a local-only demo account and clearly labeled illustrative route data;
it does not register users or save contributions on the server. Do not deploy
this mode as the live application.

The app includes transfer-aware journey results, map-picked destinations,
authenticated contributions and moderation screens, Bangla/English language
selection, public route exports, and a production service worker for cached
app assets and previously loaded public route data.

The bundled Dhaka dataset is a limited pilot and has not been comprehensively
field-verified. Fare confidence shows the stored source label; it is not a
guarantee that a fare or route is current. Confirm details locally before
travelling.

## Checks

- `npm run lint`
- `npm run build`
