# Akhe catalogue test record

Record actual evidence locally; none of the live backend results below is pre-filled.

| Test | Expected result | Actual result |
|---|---|---|
| Backend health /api/v1/health | Successful response | Not run |
| Frontend npm run build | Successful Next.js build | Not run |
| Home, featured, catalogue | Published records only | Not run |
| Discover title + genre + kind | Correct URL and filtered results | Not run |
| Discover empty results | Empty-state message and clear filters | Not run |
| Multiple seasons | All displayed in order, each with its own episodes | Not run |
| Back from watch | Returns to parent anime, not season ID | Not run |
| Watchlist | Add, refresh, remove; separate viewer accounts | Not run |
| Admin permissions | Guest/non-admin cannot access catalogue CRUD | Not run |
| Anime CRUD | Create, read, edit, delete | Not run |
| Genre CRUD | Create, read, edit, delete | Not run |
| Season CRUD | Create, read, edit, publish, delete | Not run |
| Episode CRUD | Create, read, edit, publish, delete | Not run |
| Episode upload source | Only public authorized uploads selectable | Not run |
| Rollback smoke | Invalid genre returns 409; same slug with valid genre returns 201 | Not run |
| Range media request | Authorized upload plays and seeking works; expect 206 for a Range request | Not run |
| Watch progress | Saves and resumes correct viewer position | Not run |
| Mobile 360px and 390px | No horizontal overflow except intentional table scrolling | Not run |
| Tablet and laptop | Responsive main shared glass UI | Not run |

Run backend and frontend. Execute the existing test/akhe-catalog-smoke.mjs with the setup in docs/akhe-catalog.md. Use authorized original MP4 fixtures only. Update this table with actual results, screenshots if needed, and save before commit 14.
