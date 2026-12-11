# Blogify build plan

## MVP — implemented

1. **Foundation:** React + Vite client, Express API, MongoDB/Mongoose models, local development scripts, and environment configuration.
2. **Accounts:** registration and password sign-in, password hashing, seven-day JWT sessions, and a current-user endpoint.
3. **Reading:** separate discovery page with categories, text search, paginated article cards, article pages, reading-time estimates, and comments.
4. **Publishing:** separate authenticated writing page, local cover image uploads, article validation, unique slugs, author-only edits and deletion.
5. **Hardening:** request validation, article ownership checks, auth rate limiting, CORS origin configuration, and API error handling.
6. **Handoff:** setup instructions and API route overview in `README.md`.

## Next steps for a public launch

1. Create a MongoDB Atlas database and deploy the API and static React build.
2. Configure production `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and `VITE_API_URL` values in the hosting provider.
3. Add email verification, password reset, moderation/reporting, and image uploads through an object-storage service.
4. Add automated API and browser-flow checks, then review accessibility, rate limits, backups, and logging before inviting readers.

## Data and API shape

- **User:** display name, unique email, password hash.
- **Post:** title, unique slug, excerpt, body, category, optional uploaded image or secure image URL, author, timestamps, embedded comments.
- **Comment:** author, body, timestamp.
- API base: `/api`; see `README.md` for the route list and local run instructions.
