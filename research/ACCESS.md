# Source access

What was readable on 2026-11-30. Re-run the commands below before any research run and update this file.

| Source | Route | Status today | Command that proved it | Date |
|---|---|---|---|---|
| Web | `agent-reach web` (Exa search; Jina and Exa read) | works | `agent-reach check web --text` → 2/2 actions working | 2026-11-30 |
| YouTube | `agent-reach youtube` (yt-dlp: read, search, subtitle) | works | `agent-reach check youtube --text` → 3/3 actions working | 2026-11-30 |
| X | `agent-reach twitter` (opencli: search, profile) | works | `agent-reach check twitter --text` → 2/2 actions working | 2026-11-30 |
| Reddit (Arctic Shift) | Arctic Shift archive API, posts and comments search | works | `curl -s -m 30 "https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=goatravel&limit=1"` and `curl -s -m 30 "https://arctic-shift.photon-reddit.com/api/comments/search?subreddit=goatravel&body=dudhsagar&limit=1"` → both returned `{"data":[...]}` | 2026-11-30 |
| Reddit (public web) | `agent-reach reddit search --backend public-web` | works | `agent-reach reddit search "goa december" --backend public-web --limit 2` → returned r/goatravel threads with top comments | 2026-11-30 |
| Instagram | `agent-reach instagram` (opencli: search, profile, posts) | blocked | `agent-reach check instagram --text` → 0/3 actions working; search and posts fail with `UPSTREAM_BROKEN: Error: HTTP 404 - make sure you are logged in to Instagram` | 2026-11-30 |

## Blocked sources

- **Instagram:** not logged in. The owner runs `agent-reach login instagram` and logs in themself in the window that opens; a spare account is safer than a main one.
