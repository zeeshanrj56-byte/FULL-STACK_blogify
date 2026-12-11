# Blogify Project Guide

This guide describes the Blogify application as it is currently implemented: how the React client, Express API, MongoDB database, authentication, writing tools, and uploads fit together.

## 1. What the project does

Blogify is a members-only publishing and reading app. A visitor first sees the sign-in page. After creating an account or signing in, a member can browse and search stories, read articles, leave comments, and write stories. Authors can edit or delete their own stories. A story author can also remove comments on that story; readers can remove their own comments.

The main technologies are:

- **MongoDB Atlas or local MongoDB** stores users and stories.
- **Mongoose** defines the database schemas and handles queries.
- **Express on Node.js** exposes the JSON API and serves uploaded images.
- **React** renders the pages and manages interactive forms and state.
- **Vite** serves the client during development and creates its production build.
- **JWT and bcryptjs** provide signed-in sessions and password hashing.

Accounts can use email and password or Google sign-in through Firebase Authentication. Firebase verifies the Google login, then the API verifies the Firebase ID token and creates the app's normal Blogify session token.

## 2. How the pieces connect

```mermaid
flowchart LR
  Browser[React app in browser<br/>Vite :5173] -->|JSON API requests<br/>Bearer token when signed in| API[Express API<br/>Node.js :5000]
  Browser -->|stores JWT| Token[(browser localStorage)]
  Token -->|Bearer JWT on API requests| API
  API -->|Mongoose models and queries| DB[(MongoDB)]
  API -->|writes and serves image files| Files[server/uploads]
  Browser -->|loads /uploads/... images| API
```

The browser calls the API base URL configured in `client/src/api.js`. For local development, that defaults to `http://localhost:5000/api`. The API connects to MongoDB before it begins listening on port `5000`; if the database connection fails, the server exits with a connection diagnostic.

The React entry point wraps the app in `BrowserRouter` and `AuthProvider`. `AuthProvider` restores a saved session by calling `/api/auth/me`, then makes the current user and sign-in/sign-out functions available through `useAuth()`.

The client uses React function components and React Router links for navigation. `App.jsx` owns route composition and the protected-route guard; each screen is isolated under `pages/`. Reusable navigation, footer, story cards, and resilient editorial images live in `components/`, while shared categories live in `data/`. Styling is layered: `styles.css` contains the foundation, focused files contain page and interaction styles, `simple-ui.css` defines the compact theme, and `glass-ui.css` applies frosted surfaces and responsive page refinements. Reduced-motion preferences are respected. `lucide-react` supplies the interface icons.

## 3. Project layout

```text
.
├── client/
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx                 # React entry point and top-level providers
│       ├── App.jsx                  # Route composition and protected-route guard
│       ├── api.js                   # API requests, auth header, media URL helper
│       ├── context/AuthContext.jsx  # Session restore, sign-in and sign-out
│       ├── firebase.js              # Firebase Web app and Google provider
│       ├── components/
│       │   ├── Header.jsx           # Navigation and search form
│       │   ├── PostCard.jsx         # Reusable story preview card
│       │   ├── EditorialImage.jsx   # Image loading and accessible fallback
│       │   └── SiteFooter.jsx       # Shared site footer
│       ├── data/categories.js       # Shared story categories
│       ├── pages/                   # Auth, home, discover, story, and write routes
│       └── *.css                    # Foundation, pages, interactions, and glass UI
├── server/
│   ├── src/
│   │   ├── index.js                 # Express setup and MongoDB startup
│   │   ├── firebaseAdmin.js         # Firebase Admin token verification setup
│   │   ├── routes/
│   │   │   ├── auth.js              # Registration, login, current user
│   │   │   └── posts.js             # Story, search, upload, and comment endpoints
│   │   ├── middleware/auth.js       # JWT verification and user lookup
│   │   └── models/
│   │       ├── User.js              # User schema
│   │       └── Post.js              # Story and embedded comment schemas
│   ├── uploads/                     # Created automatically for uploaded covers
│   └── .env                         # Local secrets and configuration; do not commit
├── README.md                        # Quick setup and API summary
├── PLAN.md                          # Build plan and future work
└── PROJECT_GUIDE.md                 # This detailed guide
```

## 4. Install and run locally

### Requirements

- Node.js 22 or newer and npm.
- Either MongoDB running locally, or a reachable MongoDB Atlas cluster.
- A MongoDB database user with permission to access the selected database.

### Configure the server

From the project root, create the local environment file:

```powershell
Copy-Item server/.env.example server/.env
```

Set the values in `server/.env`:

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/inkwell
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
```

For Atlas, replace `MONGODB_URI` with the connection string from Atlas. Keep the username and password private, and URL-encode special characters in credentials embedded in the URI. `JWT_SECRET` must be a long, random value; the API refuses to start if it is missing. The `.env` file is local configuration and should not be shared publicly.

### Install packages and start both applications

```powershell
npm install
npm install --prefix server
npm install --prefix client
npm run dev
```

The root `dev` script starts the Express server and Vite client together. Open [http://localhost:5173](http://localhost:5173) for the app. The API listens at [http://localhost:5000](http://localhost:5000). On first use, create an account using **Create an account** on the sign-in page.

To run one side by itself:

```powershell
npm run dev:server
npm run dev:client
```

The server-only command requires a working MongoDB connection. The health endpoint is [http://localhost:5000/api/health](http://localhost:5000/api/health); it reports whether the process can see an open Mongoose database connection.

## 5. Pages and navigation

| URL | Purpose | Access |
| --- | --- | --- |
| `/` | Default sign-in page | Public |
| `/login` | Sign-in page alias | Public |
| `/register` | Create an account | Public |
| `/home` | Blogify landing page and Our Story section | Signed in |
| `/discover` | Search and browse stories by category | Signed in |
| `/story/:slug` | Read an article, comment, and use author actions | Signed in |
| `/write` | Create or edit a story | Signed in |
| `/write?edit=:id` | Load an existing story into the editor | Signed in; author only |

`ProtectedRoute` redirects signed-out users to `/`. If a signed-in user opens a sign-in or registration route, the auth page redirects them to `/home`. Unknown URLs also redirect to `/`.

The header shows Home, Discover, Our Story, Write, account name, and sign-out for signed-in users. The Our Story link points to the `#about` section on Home. Search is displayed in the header on Discover and passes the query to the story search request.

## 6. Account and session flow

### Register

1. The registration form collects name, email, and password.
2. The client shows password-rule feedback and prevents submission until the required format is met.
3. The API trims the name, normalizes email to lowercase, validates fields and checks for an existing email.
4. `bcryptjs` hashes the password using 12 salt rounds. Only the hash is stored in MongoDB.
5. The API returns a user summary and a JWT that expires after seven days.

New passwords must be 12–64 characters and include lowercase, uppercase, a number, and a symbol. The server also enforces bcrypt's 72-byte input limit.

### Sign in, restore, and sign out

1. Email/password login finds the normalized email and compares the password with its bcrypt hash. Google login opens Firebase Authentication's Google popup and gets a Firebase ID token.
2. The client sends that ID token to `POST /api/auth/google`. The API verifies it with Firebase Admin, requires a verified email, and finds or creates the matching Blogify user. It links a verified Google identity to an existing account with that email.
3. On successful email/password or Google login, the API returns the same seven-day Blogify JWT. The client stores it under `blogify-token` in browser `localStorage` and saves the user in React auth context.
4. On page reload, `AuthProvider` sends the token to `/api/auth/me`. If the token is missing, expired, invalid, or its account no longer exists, the client clears it and treats the visitor as signed out.
5. `api.js` adds `Authorization: Bearer <token>` to API requests when a token exists. Sign out removes this token and clears both the app session and Firebase client session.

The API's `requireAuth` middleware verifies the token with `JWT_SECRET`, loads the account, attaches it to `req.user`, and rejects requests without a valid session.

The User document stores a display name, unique lowercase email, optional password hash, and optional unique `firebaseUid`. This lets the same schema represent password accounts, Google-only accounts, and password accounts later linked to a verified Google identity.

## 7. Stories, search, and comments

### Story records

The `Post` model stores a title, unique slug, excerpt, full content, category, optional cover image path or HTTPS URL, author reference, embedded comments, and timestamps. A text index is declared for title, excerpt, and content. The current search route uses a case-insensitive regular expression across those text fields, filters by exact category when selected, and returns paginated results.

The client avoids sending a one-character search; it asks the reader to type at least two characters. The API also returns an empty result for a single-character query. Search length is capped at 100 characters, page size is capped at 24, and the default page size is 12.

Story creation and update validate title (5–120 characters), excerpt (20–240), body (50–30,000), and category. The API creates a slug from the title and appends a suffix when needed to keep the slug unique. Reading time is estimated at 220 words per minute, with a minimum of one minute.

The writing form offers Culture, Creativity, Mindful living, Travel, Ideas, Technology, Lifestyle, Personal Growth, and Environment. The API validates that a category is present and at most 40 characters, while the client supplies the available options.

### Ownership rules

- Any signed-in user can read stories and add a comment.
- Only the story's author can edit or delete that story.
- A comment author can delete their own comment.
- The story author can delete comments on their story.

These rules are checked in the API, not only by hiding buttons in React.

### Comments

Comments are subdocuments inside each post document. Each stores its author reference, body, and timestamps. A comment body must be 2–1,200 characters. On creation, the API saves the post, populates the comment author name, and returns the new comment to the client. On deletion, the API verifies the requester is either the comment author or the post author before removing the subdocument.

## 8. Local image upload flow

1. The Write page accepts JPEG, PNG, WebP, or GIF files, up to 5 MB.
2. The browser reads the file and sends its MIME type and base64 content to `POST /api/posts/upload` as JSON.
3. The API checks the MIME type, decoded size, and file signature bytes. This prevents relying only on a file extension or browser-supplied content type.
4. The API writes the file under `server/uploads` using a random UUID filename and returns a path such as `/uploads/<uuid>.jpg`.
5. The editor saves that path in the story. Express serves files from `/uploads`; `mediaUrl()` turns the relative path into an absolute API-origin URL in the client.

The upload directory is local disk storage. A production host must retain that directory across restarts or use persistent/object storage; an ephemeral deployment can lose uploaded covers when the instance is replaced. The JSON body limit is 8 MB to accommodate base64 overhead for allowed images.

## 9. API reference

All API paths are prefixed with `/api`. Endpoints marked **Auth** require `Authorization: Bearer <JWT>`.

### Authentication

| Method | Path | Access | Result |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Creates account; returns `{ token, user }` |
| `POST` | `/api/auth/login` | Public | Verifies credentials; returns `{ token, user }` |
| `POST` | `/api/auth/google` | Public | Verifies Firebase ID token and returns `{ token, user }` |
| `GET` | `/api/auth/me` | Auth | Returns the current user summary |

The auth router is rate-limited to 40 requests per 15 minutes per client IP.

### Stories and comments

| Method | Path | Access | Result |
| --- | --- | --- | --- |
| `GET` | `/api/posts?page=1&limit=12&q=...&category=...` | Auth | Search/filter and paginated story list |
| `GET` | `/api/posts/by-id/:id` | Auth | Load a story by database ID for editing |
| `GET` | `/api/posts/:slug` | Auth | Get one story with populated author and comment names |
| `POST` | `/api/posts` | Auth | Create a story owned by the current user |
| `PATCH` | `/api/posts/:id` | Auth, author | Update a story and its slug |
| `DELETE` | `/api/posts/:id` | Auth, author | Delete a story |
| `POST` | `/api/posts/upload` | Auth | Validate and save an image file |
| `POST` | `/api/posts/:id/comments` | Auth | Add a comment |
| `DELETE` | `/api/posts/:id/comments/:commentId` | Auth, comment or story author | Delete a comment |
| `GET` | `/api/health` | Public | Return API and MongoDB connection status |

Express returns JSON error messages. The centralized error middleware logs server errors and returns a generic message for HTTP 500 responses so internal details are not sent to the browser.

## 10. Configuration and deployment

### Server variables (`server/.env`)

| Variable | Purpose | Local default |
| --- | --- | --- |
| `PORT` | Express listening port | `5000` |
| `MONGODB_URI` | MongoDB connection URI | `mongodb://127.0.0.1:27017/inkwell` if omitted |
| `JWT_SECRET` | Signs and verifies sessions | Required; no default |
| `CLIENT_URL` | Allowed CORS origin for browser app | `http://localhost:5173` |
| `FIREBASE_PROJECT_ID` | Firebase project ID used to validate ID-token audience and issuer | Required for Google sign-in |

### Client variable

`VITE_API_URL` sets the API base used by the browser and should include `/api`, for example `https://api.example.com/api`. If unset, the client calls `http://localhost:5000/api`. The client derives the API origin from this value to load `/uploads/...` assets.

### Enable Firebase Google sign-in

1. In Firebase Console, create or select a project, add a Web app, and enable Google as a provider under Authentication sign-in methods. Add `localhost` and the deployed website host to Authentication's authorized domains.
2. Copy `client/.env.example` to `client/.env` and fill in the Firebase Web app values for `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, and `VITE_FIREBASE_APP_ID`.
3. Set `FIREBASE_PROJECT_ID` in `server/.env` to the same project ID used by the Firebase Web app. The API uses Firebase Admin to verify the ID token signature and project claims; this token-verification flow does not need a service-account private key.
4. Restart both development servers after changing environment files. The Google button appears on sign-in and registration pages; it reports a setup message if either Firebase configuration is missing.

The Firebase Web app configuration is used by the browser. The API verifies Firebase ID tokens before issuing Blogify's own JWT, so the existing protected routes continue to use one session format.

### Production checklist

- Build the client with `npm run build`; Vite writes static files to `client/dist`.
- Deploy the Node server separately or host it alongside the static files.
- Set production `MONGODB_URI`, a strong unique `JWT_SECRET`, and the exact frontend origin in `CLIENT_URL`.
- Set `VITE_API_URL` at client build time to the deployed API base ending in `/api`.
- Ensure the database's IP access list and the server network allow the backend to reach MongoDB Atlas on TCP port 27017.
- Store uploads on persistent disk or use a durable image/object-storage provider.
- Use HTTPS for deployed pages and API traffic.

## 11. MongoDB Atlas connection troubleshooting

The Atlas IP access list controls which server machines may connect to the database. In the screenshot shared during this project, the list displayed two active entries: `0.0.0.0/0` and a specific `/32` address. `0.0.0.0/0` allows all IPv4 sources, so that configuration is not an empty list and ordinarily rules out an IP allowlist rejection. It is broad access; once connection works, replace it with the backend machine's fixed egress IP where possible.

If the server still reports a connection error:

1. Confirm the cluster is running and the URI host matches the cluster shown in Atlas.
2. Confirm the database username/password in the URI match a user under Atlas **Database Access**. URL-encode URI-reserved characters in the password.
3. Test Atlas SRV DNS from the same Windows machine that runs Node:

   ```powershell
   nslookup -type=SRV _mongodb._tcp.<cluster-host>.mongodb.net
   ```

   Replace `<cluster-host>` with the hostname after `@` in the URI. If the SRV lookup fails, try a DNS resolver that supports SRV records or get the standard non-SRV `mongodb://` URI in Atlas's connection dialog.
4. If SRV records resolve, check that outbound TCP to the listed MongoDB hosts on port `27017` is allowed by the local firewall, network, VPN, and hosting provider.
5. Check `/api/health` after the API starts. The server startup log now prints MongoDB error codes and node-level errors when the connection fails.

Do not paste a connection URI containing a real username or password into screenshots, chat, source control, or support tickets.

## 12. Current scope and future improvements

The current app covers email/password accounts, story publishing and reading, search, comments, local covers, and author ownership rules. `PLAN.md` lists launch additions such as email verification, password reset, moderation/reporting, durable image storage, automated checks, backups, and production monitoring. Those are not part of the current implementation.
