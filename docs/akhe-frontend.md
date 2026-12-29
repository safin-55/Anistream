# Akhe frontend handoff

Member: Mst. Tazmun Naher Akhe (23-50845-1), Group 09.

## Scope
Home, Discover, anime details, seasons/episodes, watch page, watchlist action states, admin anime/genre/season/episode catalogue builder. Uses the merged main branch Next.js shared foundation, existing auth/session/backend/media proxy, and original global frosted-glass design tokens. The existing anime new/[id] admin routes are retained. A small public clip page bridges links until the viewer member integrates their own clip implementation.

## Run
Backend: npm ci; copy .env.example to .env if absent; docker compose up -d --wait db; npm run db:migrate; npm run dev.
Frontend: cd frontend; npm ci; npm run dev. Expected URL http://localhost:3001; backend API http://127.0.0.1:3000/api/v1 and Swagger http://127.0.0.1:3000/api/docs.
Use main's session/proxy helpers; no JWT in localStorage. Verify with real seed data before merge.

## Design and integration
Do not overwrite globals.css, navigation.tsx, layout.tsx, package.json, package-lock.json, API routes or shared lib files. Reuse the .surface, .poster, .field, .lime-button, .ghost-button and .container-wide classes. Main's releaseDate handling remains intact in admin-forms.tsx.
See akhe-frontend-test-checklist.md for actual verification record.
