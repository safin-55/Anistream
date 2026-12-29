# AniStream Viewer Features

All paths use /api/v1. Use Swagger at /api/docs for authenticated requests.

| Feature | Endpoint |
| --- | --- |
| Upload | POST /uploads |
| My uploads | GET /uploads/me |
| Public uploads | GET /uploads/public |
| Upload detail and edit | GET, PATCH and DELETE /uploads/:id |
| Play | GET /uploads/:id/stream |
| Watchlist | GET /me/watchlist and PUT or DELETE /me/watchlist/:animeId |
| Watch progress | GET /me/progress and GET, PUT or DELETE /me/progress/:episodeId |

Submit title, synopsis, visibility, rightsConfirmed=true and file as
multipart form data. Include a published genreId if you have one.
Choose public to receive a sharePath. Private clips require the owner
or admin token. The file limit is 12 MiB.

Use six original or authorized clips. Check a public stream with a
Range: bytes=0-31 header and expect 206. Test the same episode using
two viewer accounts with different lastPositionSeconds values.

## Frontend pages

| Page | Route |
| --- | --- |
| Dashboard, My List and history | /dashboard, /my-list, /history |
| Creator access request | /creator/access |
| My uploads, new and edit | /creator/uploads, /creator/uploads/new, /creator/uploads/:id/edit |
| Clip page | /clips/:id |
| Video bytes for the player | /api/media/:id |

The media route adds the session token on the server and forwards Range
headers, so private clips play for their owner without exposing the token.

The watch page can reuse components/video-player.tsx. Pass the playback
response, episodeId, the episode duration in seconds, the saved position
and signedIn. It saves every 15 seconds, on pause, at the end and when the
viewer leaves. It also has playback speed, a floating video and a list of
shortcuts, opened with the ? key. The clip page uses the same player.

Browser check: request access, approve it as admin, upload a private MP4,
confirm a second account gets a 404, make it public and open it signed out.
Then watch one episode from two accounts and compare their positions.

My uploads keeps its search, visibility filter and page number in the URL.
Call toast(text) or toast(text, 'error') from components/toast.tsx to show
a message.

My List and history offer Undo instead of asking first. Undo sends the item
back with a PUT request, so a restored item moves to the top of its list.

The upload and edit forms warn before unsaved work is lost. The title and
synopsis are kept in the browser per account until the form is saved or the
user signs out. The chosen video is not kept, and Back gives no warning.

Public clip links have a title, description and picture for chat apps. Set
SITE_URL to the full website address when the site goes online, or the
picture links will point to localhost.

Thumbnails are a frame from the clip, loaded through /api/media only when
the card is near the screen. No image is stored.

Do not add loading.tsx under app/(viewer). In testing it often left the
browser on the edit page after a save. Use a Suspense boundary inside the
page with a placeholder from components/skeletons.tsx instead.

Keep PendingUpdates in the root layout while pages use these placeholders.
Without it a removed title sometimes stays on screen after it is deleted.

## Browser tests

The tests need Google Chrome, the database, the backend on port 3000 and
the admin account from .env. They create accounts and clips, so run them
only against a local database.

```bash
cd frontend
npm run test:e2e
```

Stop npm run dev first, because the command builds the website and runs it
on port 3002. The watch page test is skipped until /watch exists.

GitHub runs the same tests on every pull request, using
.github/workflows/frontend-tests.yml and a temporary database.

The accessibility tests scan each viewer and creator page against WCAG 2.1 A
and AA rules. The scanner cannot judge text over gradients, so check that
contrast by eye when changing colours.
