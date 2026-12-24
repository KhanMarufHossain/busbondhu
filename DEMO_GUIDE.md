# BusBondhu — Quick Demo Guide

**BusBondhu helps people explore bus journeys around Dhaka**, including route
options, transfers, approximate fares, and the final walk to a destination.

## Quick frontend-only demo

From the frontend folder, run:

```bash
VITE_DEMO_MODE=true npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`) and create
a demo account. Try **Mirpur 10 → NSU** to show both direct and transfer
options, or **Mirpur 10 → Motijheel** for a sample direct journey. This mode
uses illustrative sample data and stores the demo account only in this browser;
it does not connect to the API or save server data.

## Live API setup

For real registration and route data, start the API with a configured database,
migrations, and sample route data. Set `VITE_BUS_BONDHU_API_URL` if the API is
not at `http://127.0.0.1:8000`, configure the API's `CORS_ORIGINS` to allow the
frontend URL, then run `npm run dev`.

## A simple presentation flow

1. **Introduce the app** — “BusBondhu makes it easier to plan a Dhaka bus trip.”
2. **Choose a journey** — select an origin and destination. Try **Mirpur 10 →
   Farmgate**, one of the example searches, or choose a destination on the map.
   Stop names can be searched in English, Bangla, or Banglish.
3. **Compare options** — show all, direct, or transfer journeys. Sort by a
   balanced route, fewest transfers, or lowest fare.
4. **Open a journey** — point out the route map, journey steps, transfer and
   last-mile details, and the fare-confidence label.
5. **Show accessibility and participation** — use the language toggle to switch
   between English and Bangla. Contributor accounts can submit data proposals
   and vote on community suggestions.

## Keep in mind

Fare and route information may be sample or reported data, not a guarantee.
Login and journey search need a working, configured API and database. Community
tools require a contributor account; the moderation dashboard requires an
administrator account.
