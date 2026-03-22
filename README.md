# Phrae Fuel Finder

Phrae Fuel Finder is a production-minded, mobile-first MVP for real-time fuel station tracking in Phrae, Thailand. This repo ships a dependency-light full-stack web app with a Node.js backend, JSON APIs, and a responsive frontend optimized for low-bandwidth users.

## MVP features

- Nearby fuel station discovery for Phrae.
- Fuel type visibility for Diesel, Gasohol 91/95, E20, and E85.
- Real-time style status indicators: Available, Low stock, Out of stock.
- Confidence scoring with 3-signal validation rules.
- Owner-priority inventory updates.
- Prediction badge for “likely to run out soon”.
- Search, fuel filtering, and sorting by distance / availability / last update.
- One-tap user reporting with GPS capture.
- Notification subscription endpoint for future push delivery.
- Google Maps deep-link navigation.

## System architecture diagram

```mermaid
flowchart TD
  U[Mobile browser / PWA shell] --> FE[Mobile-first HTML/CSS/JS frontend]
  FE --> API[Node.js HTTP API]
  API --> AGG[Aggregation engine\nconfidence + prediction + validation]
  AGG --> MEM[(MVP in-memory store)]
  API --> NOTIF[Notification subscription service]
  OWN[Station owner dashboard] --> FE
  REP[Community reporters] --> FE
  MEM -. upgrade .-> DB[(PostgreSQL / Firestore)]
  API -. realtime upgrade .-> RT[WebSocket / SSE / Firebase]
  NOTIF -. delivery upgrade .-> LINE[LINE / FCM / SMS]
```

## Database schema

### Relational production schema

```sql
create table users (
  id uuid primary key,
  name text not null,
  role text check (role in ('user', 'owner')) not null,
  reputation_score integer default 1,
  created_at timestamptz default now()
);

create table stations (
  id uuid primary key,
  name text not null,
  brand text not null,
  district text not null,
  address text not null,
  lat numeric(9, 6) not null,
  lng numeric(9, 6) not null,
  owner_id uuid references users(id),
  featured boolean default false,
  last_updated timestamptz default now()
);

create table station_fuel_status (
  station_id uuid references stations(id),
  fuel_type text not null,
  status text not null,
  confidence_score integer not null,
  owner_verified boolean default false,
  validated boolean default false,
  last_updated timestamptz default now(),
  primary key (station_id, fuel_type)
);

create table reports (
  id uuid primary key,
  user_id uuid references users(id),
  station_id uuid references stations(id),
  fuel_type text not null,
  status text not null,
  confidence_score integer not null,
  gps_lat numeric(9, 6) not null,
  gps_lng numeric(9, 6) not null,
  created_at timestamptz default now()
);

create table notification_subscriptions (
  id uuid primary key,
  user_id uuid references users(id),
  station_id uuid references stations(id),
  fuel_type text not null,
  created_at timestamptz default now()
);
```

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/stations` | List stations with `fuelType`, `sort`, `lat`, `lng`, `q` filters |
| `GET` | `/api/stations/:id` | Get a station with recent reports |
| `POST` | `/api/reports` | Submit a user fuel report with GPS + reputation weight |
| `POST` | `/api/owner/update` | Submit owner inventory updates with priority weighting |
| `POST` | `/api/notifications/subscribe` | Save a notification subscription |

## Frontend UI components

- **Hero dashboard**: clear app value proposition and trust signals.
- **Province map**: lightweight station pin visualization.
- **Filter/search controls**: fuel type, sort order, free-text search.
- **Station cards**: status summary, confidence, deep links, featured pins.
- **Station detail page**: fuel breakdown, recent reports, smart prediction module, one-tap reporting.
- **Owner dashboard**: live status update controls per fuel type.

## Step-by-step implementation plan (backend first)

1. **Design domain models**
   - Model users, stations, station fuel status, reports, and subscriptions.
   - Keep contracts database-friendly for PostgreSQL / Firestore migration.
2. **Build aggregation logic**
   - Merge owner status and user reports.
   - Apply owner priority weighting.
   - Mark high confidence when there are at least 3 matching signals.
   - Detect short-term shortage risk from recent trends.
3. **Expose API endpoints**
   - Create station listing and detail reads.
   - Create user reporting and owner update writes.
   - Add a notification subscription endpoint.
4. **Build mobile-first UI**
   - Fast first paint with static HTML/CSS/JS.
   - Lightweight visual map for low bandwidth.
   - Detail page and owner operations page.
5. **Add production services next**
   - Replace in-memory store with PostgreSQL / Firestore.
   - Add auth with Firebase Auth, LINE Login, or phone OTP.
   - Add WebSockets/SSE for realtime station updates.
   - Add background jobs for notifications and analytics.

## Deployment guide

### Local run

```bash
npm start
```

App URLs:
- `/` → main app
- `/stations?id=station-1` → station details
- `/dashboard` → owner dashboard

### Production deployment

1. Deploy the Node server behind Nginx, Caddy, Fly.io, Render, Railway, or a container platform.
2. Put Cloudflare or a CDN in front for asset caching.
3. Swap the in-memory store for PostgreSQL or Firestore.
4. Add Redis for throttling, cooldowns, and hot station caching.
5. Add background workers for notifications, fraud checks, and analytics pipelines.

## Future scaling plan

- Partition stations by province so the same API model scales across Thailand.
- Add station import pipelines from government/open data and partner operators.
- Move confidence aggregation into asynchronous jobs for heavy traffic.
- Add push delivery through LINE Messaging API, FCM, and SMS.
- Add PWA offline caching for weak connectivity zones.
- Add premium analytics dashboards for station operators and local administrators.

## LINE Mini App conversion

- Convert the frontend routes into LIFF pages.
- Replace demo identity with LINE Login.
- Use LINE profile IDs for reputation and anti-spam linking.
- Use LINE Messaging API for “fuel available nearby” alerts.
- Share deep links into specific stations inside local LINE groups.

## Viral local growth strategy

- Partner with Phrae community LINE/Facebook groups.
- Reward trusted reporters with streaks, badges, and district leaderboards.
- Let users share a station card deep link after every validated report.
- Feature the fastest-updating station owners to encourage operational participation.
- Run refill-alert campaigns during holiday travel peaks.
