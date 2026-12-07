# Trackside — Frontend

Client-side web application (SPA) for **Trackside**, a city geo-quiz and interactive route platform. Players explore events on an interactive map, visit route stops, open question cards (from the map or QR codes), answer questions with geolocation verification, claim rewards, and compete on the leaderboard. Organizers and admins get a dedicated dashboard to manage events, question cards, QR codes, and accounts.

---

## Features

- **Events & Interactive Routes**: browse active and finished events, track completion progress, and view stops on an interactive Leaflet + OpenStreetMap map.
- **Geolocation-Verified Quizzes**: open question cards (`/quiz/:cardId`) and verify player proximity via the browser Geolocation API before submitting an answer.
- **Guest Mode & Sync**: answer cards without signing in (answers and coordinates are stored in `localStorage` under `trackside_guest_answers`) and batch-sync them (`submitCardBatch`) once authenticated.
- **Authentication & Profile**: email/password registration and sign-in, Google Identity Services sign-in, earned reward badges, and leaderboard ranking.
- **Admin & Organizer Dashboard (`/admin`)**: create/edit events, place question card pins on the map, configure answer options, generate/download card QR codes, and manage organizer/admin accounts.

---

## Tech Stack

- **Core**: React 19 (`^19.3.1`), TypeScript (`~6.0.3`), Vite (`^8.4.0`)
- **Routing**: React Router (`react-router-dom ^7.18.7`) with lazy-loaded route modules
- **Server State & HTTP**: TanStack React Query (`@tanstack/react-query ^5.108.4`), Axios (`^1.21.1`)
- **API Codegen**: Orval (`^8.51.0`) — generates TypeScript types and React Query hooks from the backend OpenAPI schema
- **Maps**: Leaflet (`^1.9.4`) + OpenStreetMap tiles (configurable custom tile server)
- **Form Validation**: Zod (`^4.6.7`)
- **Notifications**: Sonner (`^2.0.8`) — global API error toasts via `QueryCache` and `MutationCache`
- **Linting**: ESLint (`^10.15.0`), `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`
- **Production Serving**: Docker (`node:22-alpine` → `nginx:alpine`) + Nginx (`nginx.conf`)

---

## Directory Structure

```text
hzs9.0-domaci-frontend/
├── public/                     # Static assets (favicon.svg, icons.svg)
├── src/
│   ├── api/
│   │   ├── client.ts           # Axios instance (baseURL from VITE_API_URL, Bearer token interceptor)
│   │   ├── errors.ts           # API error detail extraction & proximity error helper (403)
│   │   └── generated.ts        # Auto-generated types & React Query hooks (Orval; do not edit manually)
│   ├── assets/                 # Image and SVG assets (hero.png, react.svg, vite.svg)
│   ├── components/
│   │   ├── admin/              # Admin dashboard components:
│   │   │   ├── AccountList.tsx        # Admin/organizer accounts list
│   │   │   ├── AdminLayout.tsx        # Admin shell and navigation
│   │   │   ├── AdminPageHeading.tsx   # Admin section header
│   │   │   ├── CardEditor.tsx         # Question card create/edit form
│   │   │   ├── CardLocationPicker.tsx # Map pin picker for card coordinates
│   │   │   ├── CardQr.tsx             # Card QR code preview & download
│   │   │   ├── ConfirmDelete.tsx      # Delete confirmation control
│   │   │   ├── EventEditor.tsx        # Event create/edit form
│   │   │   ├── ImageField.tsx         # Image upload & base64 encoding field
│   │   │   └── admin.css              # Admin dashboard styles
│   │   ├── AuthForm.tsx        # Login & registration form
│   │   ├── EventBadge.tsx      # Earned event reward badge display
│   │   ├── EventList.tsx       # Events list with progress indicators
│   │   ├── EventMap.tsx        # Interactive Leaflet map with question pins
│   │   ├── FormError.tsx       # Field-level validation error message
│   │   ├── GoogleButton.tsx    # Google Identity Services sign-in button
│   │   ├── Icon.tsx            # SVG icon wrapper
│   │   ├── Layout.tsx          # Shared app layout and navigation
│   │   ├── PageMessage.tsx     # Loading / fallback page states
│   │   └── ProfileLeaderboard.tsx # Leaderboard widget in the profile page
│   ├── constants/
│   │   └── routes.ts           # Route definitions and path builders
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── AdminAccounts.tsx  # Manage admin & organizer accounts (admin only)
│   │   │   ├── AdminCard.tsx      # Create/edit question card page
│   │   │   ├── AdminEvent.tsx     # Manage event details and cards
│   │   │   ├── AdminEvents.tsx    # List all events in admin panel
│   │   │   └── NewEvent.tsx       # Create new event page
│   │   ├── Event.tsx           # Event detail page: map, progress, prize claim
│   │   ├── Home.tsx            # Landing/events list page
│   │   ├── Profile.tsx         # Profile, auth, guest answer sync, rewards, leaderboard
│   │   └── Question.tsx        # Question card page (/quiz/:cardId) with location check
│   ├── utils/
│   │   ├── eventQueries.ts     # React Query cache invalidation helpers for events
│   │   ├── formSchemas.ts      # Zod schemas (auth, events, cards, image files)
│   │   ├── guestAnswers.ts     # localStorage persistence for guest answers
│   │   ├── image.ts            # Image processing utilities
│   │   ├── openStreetMap.ts    # Leaflet map & tile layer initialization
│   │   ├── playerLocation.ts   # Browser Geolocation API wrapper
│   │   ├── syncGuestAnswers.ts # Batch sync of stored guest answers to backend
│   │   ├── token.ts            # Single source of truth for access_token in localStorage
│   │   └── useFormValidation.ts # Zod form validation hook
│   ├── App.tsx                 # RouterProvider setup
│   ├── index.css               # Global styles
│   └── main.tsx                # App entry point, QueryClientProvider & Toaster
├── .env.example                # Environment variable template
├── Dockerfile                  # Multi-stage Node + Nginx production build
├── eslint.config.js            # ESLint configuration
├── index.html                  # HTML entry template
├── nginx.conf                  # Nginx reverse proxy (/api/) & SPA fallback config
├── orval.config.ts             # Orval OpenAPI codegen configuration
├── package.json                # Dependencies and npm scripts
├── tsconfig.json               # Root TypeScript configuration
├── tsconfig.app.json           # App TypeScript configuration
├── tsconfig.node.json          # Node/tooling TypeScript configuration
└── vite.config.ts              # Vite config (/api proxy -> http://127.0.0.1:8000)
```

---

## First Run & Dependency Installation

Requirements: **Node.js 20+** (**Node.js 22** is used in `Dockerfile`) and **npm**.

```bash
npm i
cp .env.example .env
# start the backend on port 8000 or set VITE_API_URL in .env
npm run gen:api
npm run dev
```

For clean CI/reproducible installs from `package-lock.json`, you can also use:

```bash
npm ci
```

On Windows PowerShell, copy `.env.example` with:

```powershell
Copy-Item .env.example .env
```

---

## Environment Variables (`.env`)

Create `.env` from `.env.example`. All frontend variables use the `VITE_` prefix and are embedded by Vite at build time:

| Variable | Required | Description | Default |
|---|---|---|---|
| `VITE_API_URL` | Optional | Backend base URL. Leave blank to use the same origin: Vite's dev server proxies `/api` to `http://127.0.0.1:8000`, and Nginx in Docker proxies `/api/` to `http://backend:8000`. If set to `/api`, `src/api/client.ts` strips it to `""` to avoid duplicate prefixes. | `""` (blank) |
| `VITE_GOOGLE_CLIENT_ID` | Optional | Google OAuth 2.0 Web Client ID. Must match `GOOGLE_CLIENT_ID` on the backend. When unset, the Google Sign-In button is not rendered. | `""` (blank) |
| `VITE_MAP_TILE_URL` | Optional | Custom OpenStreetMap-compatible tile template (`{z}/{x}/{y}`) for Leaflet. | `https://tile.openstreetmap.org/{z}/{x}/{y}.png` |

---

## Run, Codegen & Build Commands

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite dev server (requests to `/api` are proxied to `http://127.0.0.1:8000`). |
| `npm run gen:api` | Generates `src/api/generated.ts` from the OpenAPI URL configured in `orval.config.ts` (`http://localhost:8000/openapi.json`). |
| `npm run build` | Runs TypeScript type-checking (`tsc -b`) and builds the production bundle into `dist/`. |
| `npm run preview` | Serves the production `dist/` bundle locally for preview. |
| `npm run lint` | Runs ESLint (`eslint .`) across the codebase. |

### If the Backend API Changes

Start the backend on port `8000` and run:

```bash
npm run gen:api
```

`src/api/generated.ts` is tracked in git — do not edit it manually. If TypeScript reports errors afterwards, the API contract has changed.

### Working with the API in Components

Avoid calling `fetch` or `axios` directly inside components. Use the generated React Query hooks from `src/api/generated.ts` (API `detail` errors are shown globally via `sonner` toasts in `src/main.tsx`):

```tsx
import { useListEvents } from '../api/generated'

const { data, isLoading } = useListEvents()
```

### Docker Build & Run

The `Dockerfile` performs a multi-stage build (`node:22-alpine` → `nginx:alpine`) and accepts `VITE_*` variables as build args:

```bash
docker build \
  --build-arg VITE_API_URL="" \
  --build-arg VITE_GOOGLE_CLIENT_ID="your-google-client-id" \
  -t trackside-frontend .

docker run -p 80:80 trackside-frontend
```

> **Geolocation note:** Browser `navigator.geolocation` requires a secure context (HTTPS or `localhost`/`127.0.0.1`). Accessing the app over plain HTTP on a non-localhost IP will block location access in the browser.
