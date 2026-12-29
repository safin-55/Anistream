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
and signedIn. It saves on pause, at the end and when the viewer leaves.

Browser check: request access, approve it as admin, upload a private MP4,
confirm a second account gets a 404, make it public and open it signed out.
Then watch one episode from two accounts and compare their positions.
