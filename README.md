# Streamora

Streamora is a movie discovery and streaming-platform demo built with React, Vite, and Express. It was created as a portfolio project to showcase responsive frontend development, third-party API integration, protected-route UX, and a test-mode payment flow with server-side verification.

> **Portfolio demo only:** Streamora is not a production streaming service and does not provide licensed or full movie playback.

## Live Demo

- **Live App:** https://streamora-theta.vercel.app
- **Backend API:** https://streamora-32ji.onrender.com
- **Repository:** https://github.com/sameey-coder/streamora

<!-- Replace the live demo placeholders with the actual deployed URLs before sharing with employers or clients. -->

## Overview

Streamora simulates a modern streaming-style experience using real movie metadata from TMDB. Visitors can browse movies, search titles, filter by genre, and view movie details. Authenticated demo users can save favourites, track watch history, view profile/subscription status, and complete a Flutterwave **test-mode** checkout flow. The backend verifies payment status before activating a demo subscription.

The project also includes a demo admin area for basic content/user management and aggregate subscription/payment visibility.

## Key Features

- **Responsive streaming-style UI:** Dark-themed layout optimized for desktop and mobile.
- **TMDB movie discovery:** Home rows (popular/trending/top rated), browse catalog, title search, and genre filtering.
- **Movie details pages:** Dedicated movie pages with poster/backdrop, overview, ratings, and related content.
- **Demo authentication:** Local register/login/logout flow with session-based demo access.
- **Protected route handling:** Favourites, Watch History, Profile, and payment-related pages require sign-in.
- **Return-path redirect:** Logged-out users are sent to Login and returned to their intended page after signing in.
- **Favourites (per demo user):** Add/remove favourite movies, stored locally in browser storage.
- **Watch history (per demo user):** Clicking **Play** on a movie details page records a demo watch-history entry (no real video streaming).
- **Subscription plans:** Public plans page with Standard and Premium options.
- **Plan-to-checkout flow:** Logged-out plan selection redirects to Login, then continues to payment after sign-in.
- **Flutterwave test checkout:** Backend creates a hosted Flutterwave checkout session.
- **Server-side payment verification:** Backend verifies transactions before activating a demo subscription.
- **Payment status handling:** Success/cancel pages reflect verified backend payment/subscription state.
- **Admin dashboard (demo):** Overview metrics, content/user management controls, and demo subscription/payment summaries.
- **SPA routing support:** Vercel rewrite configured for React Router deep links and page refreshes.

## Tech Stack

**Frontend**
- React 19
- React Router 7
- Vite 8
- Tailwind CSS 4
- oxlint

**Backend**
- Node.js
- Express 4
- Axios
- dotenv
- CORS
- UUID

**External Services**
- TMDB API (movie metadata and images)
- Flutterwave (test-mode checkout and payment verification)

## Project Structure

```text
.
├── src/                # React frontend (pages, components, routes, context, hooks)
├── server/             # Express backend (payments/subscriptions/demo API)
├── public/             # Static assets
├── vercel.json         # Vercel SPA rewrite for React Router
├── .env.example        # Environment variable template (placeholders only)
└── README.md
```

## Getting Started (Local Development)

### Prerequisites

- Node.js (LTS recommended)
- npm
- A TMDB API key
- Flutterwave **test** API keys (public + secret) for the payment demo

### 1. Clone the repository

```bash
git clone https://github.com/sameey-coder/streamora.git
cd streamora
```

### 2. Install dependencies

Install frontend dependencies:

```bash
npm install
```

Install backend dependencies:

```bash
npm --prefix server install
```

### 3. Configure environment variables

Create a root `.env` file from the template:

```bash
# Windows PowerShell
Copy-Item .env.example .env

# macOS/Linux
cp .env.example .env
```

Fill in your own values using the placeholders below. **Do not commit real credentials.**

### 4. Run the app

Run frontend and backend in separate terminals.

**Terminal 1 (frontend):**

```bash
npm run dev
```

**Terminal 2 (backend):**

```bash
npm run dev:server
```

Or run both from the project root:

```bash
npm run dev:all
```

- Frontend: `http://localhost:5173` (Vite default)
- Backend: `http://localhost:5000` (default)

## Environment Variables

The frontend uses Vite `VITE_*` variables. The backend loads the root `.env` file.

| Variable | Used By | Purpose | Example Placeholder |
|---|---|---|---|
| `VITE_TMDB_API_KEY` | Frontend | TMDB API key for movie data requests | `your_tmdb_api_key_here` |
| `VITE_API_BASE_URL` | Frontend | Base URL for the Express backend | `http://localhost:5000` |
| `FLW_PUBLIC_KEY` | Backend | Flutterwave **test** public key | `FLWPUBK_TEST_xxxxxxxxxxxxx` |
| `FLW_SECRET_KEY` | Backend | Flutterwave **test** secret key (server-only) | `FLWSECK_TEST_xxxxxxxxxxxxx` |
| `FRONTEND_URL` | Backend | Frontend URL for CORS and payment redirects | `http://localhost:5173` |
| `PORT` | Backend | Backend port (Render can provide this automatically) | `5000` |
| `ADMIN_RESET_TOKEN` | Backend | Demo-only token for test-data reset endpoint | `your_strong_random_token_here` |

### Environment Variable Safety

- Never expose `FLW_SECRET_KEY` in frontend code or any `VITE_*` variable.
- Never commit `.env` files.
- Use Flutterwave test keys only.

## TMDB Integration

Streamora uses the [TMDB API](https://www.themoviedb.org/documentation/api) to power movie-related content in the app, including:

- Popular, trending, and top-rated movie lists
- Browse/search results
- Genre-based filtering
- Movie detail data (title, overview, rating, release info, etc.)
- Poster/backdrop image references

TMDB is used for **movie information and metadata** only. This project does not use TMDB to provide full movie streaming.

> This product uses the TMDB API but is not endorsed or certified by TMDB.

## Flutterwave Integration (Test Mode)

The subscription/payment flow is implemented as a demo using Flutterwave **test mode**:

1. A user selects a plan on the Subscription Plans page.
2. The frontend sends a payment initiation request to the Express backend.
3. The backend creates a Flutterwave hosted checkout session and returns the checkout URL.
4. The user completes/cancels the test checkout on Flutterwave.
5. Flutterwave redirects back to the app (`/payment/success` or `/payment/cancel`).
6. The backend verifies the transaction with Flutterwave before activating a demo subscription.

Only verified successful test payments activate a plan. Cancelled, failed, or unverified payments do not activate subscriptions.

## Deployment Notes

This project is set up for a split deployment:

- **Frontend:** Vercel (Vite build; `vercel.json` handles SPA route rewrites)
- **Backend:** Render (Express API)

When deploying, set the same environment variable names in your hosting dashboards (no secrets in source control). Ensure `VITE_API_BASE_URL` points to the deployed backend URL and `FRONTEND_URL` points to the deployed frontend URL.

## Demo Limitations & Security Notes

- **Demo authentication only:** Authentication is implemented for portfolio demonstration and is not production-grade security.
- **No real movie streaming:** The app does not stream licensed/full movies. The Play action is demo behavior (watch-history tracking).
- **TMDB metadata only:** TMDB provides movie information and image metadata, not playable movie content.
- **Test payments only:** Flutterwave is configured for test-mode demo payments. No real charges should be processed.
- **Not a production service:** This is a portfolio project, not a commercial streaming/subscription platform.
- **Local/demo persistence:** Demo data (including backend JSON records and browser-stored demo state) is not production persistence and may reset in deployed demo environments.
- **Public demo API caution:** The backend intentionally limits exposed admin/payment details because there is no real server-side admin authentication.

## Available Scripts

- `npm run dev` — Start frontend (Vite)
- `npm run build` — Build frontend
- `npm run lint` — Run lint checks (oxlint)
- `npm run preview` — Preview production build
- `npm run dev:server` — Start backend in watch mode
- `npm run dev:all` — Run frontend and backend together
- `npm start` — Start backend server

## Credits

- Movie data and imagery metadata provided by [TMDB](https://www.themoviedb.org/).
- Test payment flow powered by [Flutterwave](https://flutterwave.com/) (test mode).

## License

No license file is currently included in this repository.
