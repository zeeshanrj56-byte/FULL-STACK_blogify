# Blogify — MERN blog

A full-stack publishing platform built with MongoDB, Express, React, and Node.js. Blogify demonstrates authenticated publishing, editorial discovery, secure content ownership, local image handling, and reader conversations in one responsive application.

For the detailed architecture, page and data flows, API reference, security rules, image handling, and deployment notes, see [PROJECT_GUIDE.md](./PROJECT_GUIDE.md).

## Run locally

1. Install Node.js 22+ and start MongoDB locally, or create a MongoDB Atlas database.
2. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` and a long random `JWT_SECRET`. To enable Google sign-in, set `FIREBASE_PROJECT_ID` and copy `client/.env.example` to `client/.env` with the Firebase Web app configuration.
3. From this folder run `npm install`, `npm install --prefix server`, and `npm install --prefix client`.
4. Run `npm run dev`. `http://localhost:5173` opens sign-in; protected pages include Home (`/home`), Discover (`/discover`), story pages, and Write (`/write`). The API runs at `http://localhost:5000`.

The API can also be deployed independently. Set `CLIENT_URL` to the deployed frontend origin, configure `MONGODB_URI` and `JWT_SECRET`, then run `npm start` in `server`. Set `VITE_API_URL` in the client build environment to the deployed API base ending in `/api`.

## What's included

- Responsive editorial home page with categories, search, reading times, and article cards
- Separate `/discover` page for story search and category browsing
- Article detail pages with author/date metadata and comments
- JWT-backed registration and login with hashed passwords and strong password rules for new accounts
- Firebase Google sign-in with server-verified ID tokens
- Authenticated article publishing and author-only edit/delete controls
- Direct local cover-image uploads (JPEG, PNG, WebP, or GIF; up to 5 MB)
- Express validation, ownership checks, centralized error responses, and Mongo indexes

## Architecture

The client and API are separate applications in one repository. The React client calls a versioned JSON API; Express validates requests, applies authentication and ownership rules, and uses Mongoose for database access.

```mermaid
flowchart LR
  UI[React + Vite client] -->|JSON and bearer token| API[Express API]
  API -->|Mongoose| DB[(MongoDB)]
  UI -->|Google credential| Firebase[Firebase Authentication]
  Firebase -->|ID token| API
  API -->|validated image files| Uploads[Local uploads folder]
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
├── models/           # Mongoose user, post, and comment schemas
├── routes/           # Authentication and story API endpoints
├── firebaseAdmin.js  # Google credential verification
└── index.js          # Express app and database startup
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
