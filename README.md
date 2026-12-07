# Zevaki — Frontend

Client-side web application (SPA) for running urban geo-quizzes and interactive routes for Zevaki. Participants explore events on an interactive map, visit route locations, open question cards (via the map or QR codes), answer tasks with geolocation verification, receive rewards, and compete on the leaderboard. An admin panel is provided for organizers and administrators to manage events, cards, QR codes, and accounts.

## Main Features

* **Event and route browsing:** list of active and completed events, completion progress, and an interactive map of locations based on Leaflet + OpenStreetMap.
* **Geolocation-based quiz gameplay:** opening question cards (`/quiz/:cardId`), checking the player's current position through the browser Geolocation API before submitting an answer.
* **Guest mode and synchronization:** completing cards without registration, with answers and coordinates saved in `localStorage` (`zevaki_guest_answers`) and subsequently synchronized in a batch (`submitCardBatch`) after authentication.
* **Authentication and profile:** registration and login using email/password, sign-in through Google Identity Services, viewing received rewards (badges) and the user's position on the leaderboard.
* **Admin panel (`/admin`):** creating and editing events, placing question cards on the map, configuring answer options, generating and downloading QR codes, and managing organizer and administrator accounts (depending on the role).

## Technology Stack

* **Core:** React 19 (`^19.3.1`), TypeScript (`~6.0.3`), Vite (`^8.4.0`)
* **Routing:** React Router (`react-router-dom` `^7.18.7`) with lazy page loading
* **API integration and caching:** TanStack React Query (`@tanstack/react-query` `^5.108.4`), Axios (`^1.21.1`)
* **API code generation:** Orval (`^8.51.0`) — generation of TypeScript types and React Query hooks from the backend's OpenAPI specification
* **Maps:** Leaflet (`^1.9.4`) + OpenStreetMap tiles (with support for a custom tile server)
* **Form validation:** Zod (`^4.6.7`)
* **Notifications:** Sonner (`^2.0.8`) — global display of API errors from `QueryCache` and `MutationCache`
* **Linting:** ESLint (`^10.15.0`), `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`
* **Production serving:** Docker (`node:22-alpine` → `nginx:alpine`) + Nginx (`nginx.conf`)

## Directory Structure

```text
hzs9.0-domaci-frontend/
├── public/                     # Static files (favicon.svg, icons.svg)
├── src/
│   ├── api/
│   │   ├── client.ts           # Axios instance (baseURL from VITE_API_URL, Bearer token in the header)
│   │   ├── errors.ts           # Extracting error messages and checking for geolocation errors (403)
│   │   └── generated.ts        # Auto-generated types and React Query hooks (Orval; do not edit manually)
│   ├── assets/                 # Graphic assets (hero.png, svg)
│   ├── components/
│   │   ├── admin/              # Admin panel components:
│   │   │   ├── AccountList.tsx        # List of admin/organizer accounts
│   │   │   ├── AdminLayout.tsx        # Admin panel layout and navigation
│   │   │   ├── AdminPageHeading.tsx   # Admin page heading
│   │   │   ├── CardEditor.tsx         # Question card creation/editing form
│   │   │   ├── CardLocationPicker.tsx # Selecting card coordinates on the map
│   │   │   ├── CardQr.tsx             # Displaying/downloading a card's QR code
│   │   │   ├── ConfirmDelete.tsx      # Deletion confirmation
│   │   │   ├── EventEditor.tsx        # Event creation/editing form
│   │   │   ├── ImageField.tsx         # Uploading and encoding images in base64
│   │   │   └── admin.css              # Admin panel styles
│   │   ├── AuthForm.tsx        # Login and registration form
│   │   ├── EventBadge.tsx      # Reward/badge card
│   │   ├── EventList.tsx       # Event list with progress
│   │   ├── EventMap.tsx        # Interactive event map with question pins
│   │   ├── FormError.tsx       # Displaying field validation errors
│   │   ├── GoogleButton.tsx    # Sign-in button using Google Identity Services
│   │   ├── Icon.tsx            # SVG icon wrapper
│   │   ├── Layout.tsx          # General application layout and navigation
│   │   ├── PageMessage.tsx     # Page loading states and placeholders
│   │   └── ProfileLeaderboard.tsx # Leaderboard on the profile page
│   ├── constants/
│   │   └── routes.ts           # Declaration of all React Router routes and path helper functions
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── AdminAccounts.tsx  # Account management (for admin)
│   │   │   ├── AdminCard.tsx      # Creating/editing a question card
│   │   │   ├── AdminEvent.tsx     # Managing an event and its list of cards
│   │   │   ├── AdminEvents.tsx    # List of all events in the admin panel
│   │   │   └── NewEvent.tsx       # Creating a new event
│   │   ├── Event.tsx           # Event page: map, progress, claiming the prize
│   │   ├── Home.tsx            # Home page with the list of events
│   │   ├── Profile.tsx         # Profile, authentication, guest answer synchronization, rewards, leaderboard
│   │   └── Question.tsx        # Question page (/quiz/:cardId) with geolocation verification
│   ├── utils/
│   │   ├── eventQueries.ts     # Invalidating and working with the event query cache
│   │   ├── formSchemas.ts      # Zod form validation schemas (login, registration, events, cards, files)
│   │   ├── guestAnswers.ts     # Storing guest answers in localStorage
│   │   ├── image.ts            # Image-related utility functions
│   │   ├── openStreetMap.ts    # Initializing the Leaflet map and tile layer
│   │   ├── playerLocation.ts   # Getting the player's coordinates through the Geolocation API
│   │   ├── syncGuestAnswers.ts # Batch submission of saved guest answers to the backend
│   │   ├── token.ts            # Working with access_token in localStorage
│   │   └── useFormValidation.ts # Zod-based form validation hook
│   ├── App.tsx                 # Connecting RouterProvider
│   ├── index.css               # Global styles
│   └── main.tsx                # Entry point, QueryClientProvider, and Toaster
├── .env.example                # Environment variables template
├── Dockerfile                  # Multi-stage build of the frontend and Nginx image
├── eslint.config.js            # ESLint configuration
├── index.html                  # Application HTML template
├── nginx.conf                  # Nginx configuration (proxying /api/ and SPA fallback)
├── orval.config.ts             # API client generation configuration from OpenAPI
├── package.json                # Dependencies and npm scripts
├── tsconfig.json               # Base TypeScript config
├── tsconfig.app.json           # TypeScript config for application source files
├── tsconfig.node.json          # TypeScript config for Node configs (vite.config.ts, etc.)
└── vite.config.ts              # Vite configuration (proxy /api -> [http://127.0.0.1:8000](http://127.0.0.1:8000))
```

## Installing Dependencies

Requirements: Node.js 20+ (the Dockerfile uses Node.js 22) and npm.

```bash
npm ci
```

Or use a regular installation, updating the lock file if necessary:

```bash
npm install
```

## Environment Variables (`.env`)

Create a `.env` file based on `.env.example`:

* **Linux / macOS / Git Bash:**

  ```bash
  cp .env.example .env
  ```

* **Windows PowerShell:**

  ```powershell
  Copy-Item .env.example .env
  ```

Available variables (all are prefixed with `VITE_` and embedded by Vite during the build):

| Variable | Required | Description | Default value |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | Optional | Backend base URL. Leave empty to use the current origin: in development mode, Vite automatically proxies `/api` to `http://127.0.0.1:8000`, while in a Docker build, Nginx proxies `/api/` to `http://backend:8000`. When set to `/api`, `src/api/client.ts` uses a relative path without duplicating the prefix. | `""` (empty) |
| `VITE_GOOGLE_CLIENT_ID` | Optional | Google OAuth 2.0 Web Client ID for signing in with Google. Must match `GOOGLE_CLIENT_ID` on the backend. If not specified, the Google Sign-In button is hidden. | `""` (empty) |
| `VITE_MAP_TILE_URL` | Optional | Tile URL template for Leaflet (`{z}/{x}/{y}`). Allows connecting a custom tile server instead of public OpenStreetMap. | `https://tile.openstreetmap.org/{z}/{x}/{y}.png` |

## Commands for Running, Checking, and Building

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start the local Vite development server. Requests to `/api` are proxied to `http://127.0.0.1:8000` (see `vite.config.ts`). |
| `npm run build` | Type checking (`tsc -b`) and production bundle build in the `dist/` directory. |
| `npm run preview` | Local server for previewing the built bundle from `dist/`. |
| `npm run lint` | Static analysis of TypeScript/React code using ESLint. |
| `npm run gen:api` | Generate `src/api/generated.ts` using Orval from the OpenAPI schema of the running backend (`http://localhost:8000/openapi.json`). |

## Updating the API Client When the Backend Changes

1. Start the backend on port 8000 (it must respond at `http://localhost:8000/openapi.json`).
2. Run:

   ```bash
   npm run gen:api
   ```

3. Check that the types are correct by running:

   ```bash
   npm run build
   ```

The `src/api/generated.ts` file is generated automatically — do not edit it manually.

## Building and Running with Docker

The `Dockerfile` uses a multi-stage build (`node:22-alpine` → `nginx:alpine`). The `VITE_*` variables are passed at the build stage through `--build-arg`:

```bash
docker build \
  --build-arg VITE_API_URL="" \
  --build-arg VITE_GOOGLE_CLIENT_ID="your-google-client-id" \
  -t zevaki-frontend .

docker run -p 80:80 zevaki-frontend
```

> **Geolocation note:** the browser Geolocation API (`navigator.geolocation`) works only in a secure context (HTTPS or `localhost`/`127.0.0.1`). When the application is opened using an external IP without HTTPS, the browser will block location detection.
