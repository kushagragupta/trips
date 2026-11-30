# Source access

What was readable on 2026-11-30. Re-run the commands below before any research run and update this file.

| Source | Route | Status today | Command that proved it | Date |
|---|---|---|---|---|
| Web | `agent-reach web` (Exa search; Jina and Exa read) | works | `agent-reach check web --text` → 2/2 actions working | 2026-11-30 |
| YouTube | `agent-reach youtube` (yt-dlp: read, search, subtitle) | works | `agent-reach check youtube --text` → 3/3 actions working | 2026-11-30 |
| X | `agent-reach twitter` (opencli: search, profile) | works | `agent-reach check twitter --text` → 2/2 actions working | 2026-11-30 |
| Reddit (Arctic Shift) | Arctic Shift archive API, posts and comments search | works | `curl -s -m 30 "https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=goatravel&limit=1"` and `curl -s -m 30 "https://arctic-shift.photon-reddit.com/api/comments/search?subreddit=goatravel&body=dudhsagar&limit=1"` → both returned `{"data":[...]}` | 2026-11-30 |
| Reddit (public web) | `agent-reach reddit search --backend public-web` | works | `agent-reach reddit search "goa december" --backend public-web --limit 2` → returned r/goatravel threads with top comments | 2026-11-30 |
| Instagram | `scripts/ig.sh` (reads the rendered page in the logged-in Agent Reach browser) | works | `scripts/ig.sh profile instagram` → header and 12 post links; `scripts/ig.sh post /instagram/p/DgIxT9JG6no/` → `postedAt` and caption; a made-up handle → `"missing": true` | 2026-11-30 |
| Instagram (packaged reader) | `agent-reach instagram` (opencli: search, profile, posts) | broken | `agent-reach check instagram --text` → 0/3 actions working. The login is valid (the feed renders), but the reader's API calls answer 404. Do not use; do not try to repair its API calls | 2026-11-30 |

## Blocked sources

None today.

## Instagram rules

- Read public profile and post pages only, through `scripts/ig.sh`. One page per call; the script waits about 15 seconds each time. One reader at a time.
- Never search, follow, like, comment, message or open the owner's own feed, inbox or settings.
- If a result has `"loginWall": true`, or the page asks for a check, a code or says to try again later: stop reading Instagram, write down the handle and the message, and report it. Do not retry.
- No Instagram search: handles come from the evidence files, venue websites and web search.
