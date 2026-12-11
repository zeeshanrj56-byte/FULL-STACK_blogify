# Blogify — MERN blog

A full-stack publishing platform built with MongoDB, Express, React, and Node.js. Blogify demonstrates authenticated publishing, editorial discovery, secure content ownership, local image handling, and reader conversations in one responsive application.

For the detailed architecture, page and data flows, API reference, security rules, image handling, and deployment notes, see [PROJECT_GUIDE.md](./PROJECT_GUIDE.md).

## Run locally

1. Install Node.js 22+ and start MongoDB locally, or create a MongoDB Atlas database.
2. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` and a long random `JWT_SECRET`. To enable Google sign-in, set `FIREBASE_PROJECT_ID` and copy `client/.env.example` to `client/.env` with the Firebase Web app configuration.
3. From this folder run `npm install`, `npm install --prefix server`, and `npm install --prefix client`.
4. Run `npm run dev`. `http://localhost:5173` opens sign-in; protected pages include Home (`/home`), Discover (`/discover`), story pages, and Write (`/write`). The API runs at `http://localhost:5000`.

The API can also be deployed independently. Set `CLIENT_URL` to the deployed frontend origin, configure `MONGODB_URI` and `JWT_SECRET`, then run `npm start` in `server`. Set `VITE_API_URL` in the client build environment to the deployed API base ending in `/api`.

### Deploying the full application on Vercel

The root `vercel.json` defines two Vercel Services that build from this monorepo. Vercel Services are currently in Beta.

- `client` is a Vite service rooted at `client/` and serves the website on `/` and other page paths.
- `server` is an Express service rooted at `server/`, with `src/app.js` as its serverless entry point. `/api/*` and `/uploads/*` are routed to it.
- There are no service bindings because the browser calls the public `/api` routes directly; the server does not make requests to the client service.

When importing this repository into Vercel, use the repository root as the project root so it can read `vercel.json`. Add these server environment variables in Vercel:

| Key | Value |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | A long, unique random secret |
| `FIREBASE_PROJECT_ID` | Firebase project ID for Google sign-in |
| `FIREBASE_CLIENT_EMAIL` | Firebase service account email for Google sign-in |
| `FIREBASE_PRIVATE_KEY` | Firebase service account private key; preserve newlines or use `\\n` sequences |

Add the `VITE_FIREBASE_*` variables listed in `client/.env.example` for Google sign-in. Vite variables are embedded at build time, so set them before deploying. No `VITE_API_URL` is needed on Vercel: the client uses same-origin `/api` requests. Local development still defaults to `http://localhost:5000/api`.

The API stores uploaded image bytes in MongoDB so they persist across serverless invocations. Local cover-image uploads are limited to 3 MB to stay within Vercel's standard function payload limits. Existing images that were saved only in the ignored `server/uploads/` folder must be uploaded again after deployment.

For local development, continue using `npm run dev`. To run all Vercel services locally with Vercel routing, install the Vercel CLI and run `vercel dev` from the repository root.
## What's included

- Responsive editorial home page with categories, search, reading times, and article cards
- Separate `/discover` page for story search and category browsing
- Article detail pages with author/date metadata and comments
- JWT-backed registration and login with hashed passwords and strong password rules for new accounts
- Firebase Google sign-in with server-verified ID tokens
- Authenticated article publishing and author-only edit/delete controls
- Direct cover-image uploads stored in MongoDB (JPEG, PNG, WebP, or GIF; up to 3 MB)
- Express validation, ownership checks, centralized error responses, and Mongo indexes

## Architecture

The client and API are separate applications in one repository. The React client calls a versioned JSON API; Express validates requests, applies authentication and ownership rules, and uses Mongoose for database access.

```mermaid
flowchart LR
  UI[React + Vite client] -->|JSON and bearer token| API[Express API]
  API -->|Mongoose| DB[(MongoDB)]
  UI -->|Google credential| Firebase[Firebase Authentication]
  Firebase -->|ID token| API
  API -->|image bytes| Uploads[(MongoDB uploads)]
```

Email/password and Google login both produce the same Blogify JWT session. Protected API routes verify that token, while post and comment mutations also check ownership. Image uploads are validated by the API and served from its uploads route.

## Source structure

```text
client/src/
├── components/       # Shared navigation, footer, and story cards
├── context/          # Authentication state and session restore
├── data/             # Shared story categories
├── pages/            # Home, discover, story, auth, and writing pages
├── App.jsx           # Route composition and protected-route guard
├── api.js            # API client and image URL helper
├── firebase.js       # Firebase web authentication setup
└── *.css             # Base, page, interaction, and glass surface styles

server/src/
├── middleware/       # JWT authentication and request guards
├── models/           # Mongoose user, post, comment, and upload schemas
├── routes/           # Authentication and story API endpoints
├── firebaseAdmin.js  # Google credential verification
├── app.js            # Exported Express app for Vercel
└── index.js          # Local Express listener and database startup
```

The visual system uses restrained translucent surfaces, responsive editorial cards, keyboard-visible focus styles, and reduced-motion support. Each route screen is isolated so its layout can evolve independently; shared UI stays in reusable components.

## API overview

- `GET /api/posts` — paginated posts (auth required); supports `q`, `category`, `page`, and `limit`
- `GET /api/posts/:slug` — post detail (auth required)
- `POST /api/posts` — publish (auth required)
- `POST /api/posts/upload` — upload a local cover image (auth required)
- `PATCH /api/posts/:id` and `DELETE /api/posts/:id` — author-owned management
- `POST /api/posts/:id/comments` — add a comment (auth required)
- `DELETE /api/posts/:id/comments/:commentId` — delete your own comment or a comment on your article (auth required)
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/google`, `GET /api/auth/me`
- `GET /api/health` — API and database status






