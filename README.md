# BusBondhu

English-first Dhaka bus journey discovery frontend (CSE299 prototype).

Frontend only — local demo data, no backend. Sign-in and account creation are browser-local prototype features.

## Run

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run preview` — preview production build
- `npm run lint` — Oxlint

## Demo path

1. Open `/`
2. Search **Mirpur 10** → **NSU** (or use the demo chip; aliases like `mirpur dosh` work)
3. Compare direct / one-transfer sample journeys
4. Open a journey for timeline, last-mile notice, map, and report form

All routes, geometry, distances and fares are illustrative demo fixtures.

## Demo access

The seeded account is **Maruf Hossain**. Its prototype password is stored in `src/user.js`.
You can also create additional accounts from the sign-in screen; they are saved in this browser.
This client-side demo is not real authentication: account data is stored locally and must not
be used for real credentials or deployed as a security boundary.
