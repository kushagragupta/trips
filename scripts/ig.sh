#!/usr/bin/env bash
# Read one public Instagram page through the logged-in Agent Reach browser.
#   scripts/ig.sh profile <handle>        header text and the 12 newest post links with their alt text
#   scripts/ig.sh post <path-or-url>      post date and caption
# Prints one line of JSON. Read only: it opens a page and reads what is rendered.
#
# ponytail: reads rendered markup, not an API ("agent-reach instagram" calls an API
# that answers 404 even when logged in). One page per call, about 15 s apart. Breaks
# when Instagram changes its markup; fix the selectors below then.
set -euo pipefail

OPENCLI="$HOME/.agent-reach/tools/npm-global/bin/opencli"
kind="${1:?usage: ig.sh profile <handle> | post <path-or-url>}"
target="${2:?usage: ig.sh profile <handle> | post <path-or-url>}"

status() { agent-reach browser status | python3 -c 'import sys,json; r=json.load(sys.stdin)["result"]; print(r["opencli_context"] if r["running"] else "")'; }
ctx="$(status)"
if [ -z "$ctx" ]; then
  # The browser closes after 10 idle minutes; any Reach call starts it again.
  agent-reach instagram profile instagram >/dev/null 2>&1 || true
  ctx="$(status)"
  [ -n "$ctx" ] || { echo '{"error":"browser not running"}'; exit 1; }
fi

case "$kind" in
  profile)
    [[ "$target" =~ ^[A-Za-z0-9._]+$ ]] || { echo '{"error":"bad handle"}'; exit 1; }
    url="https://www.instagram.com/$target/"
    js='JSON.stringify({
      url: location.href,
      loginWall: !!document.querySelector("input[name=username]"),
      missing: /Sorry, this page isn.t available|Page not found/i.test(document.body.innerText.slice(0, 600)),
      header: (document.querySelector("header")?.innerText || "").replace(/\s+/g, " ").slice(0, 500),
      posts: [...document.querySelectorAll("a[href*=\"/p/\"], a[href*=\"/reel/\"]")].slice(0, 12).map(a => ({ href: a.getAttribute("href"), alt: (a.querySelector("img")?.alt || "").slice(0, 400) }))
    })' ;;
  post)
    path="${target#https://www.instagram.com}"
    [[ "$path" =~ ^/([A-Za-z0-9._]+/)?(p|reel)/[A-Za-z0-9_-]+/?$ ]] || { echo '{"error":"bad post path"}'; exit 1; }
    url="https://www.instagram.com$path"
    js='JSON.stringify({
      url: location.href,
      loginWall: !!document.querySelector("input[name=username]"),
      missing: /Sorry, this page isn.t available|Page not found/i.test(document.body.innerText.slice(0, 600)),
      postedAt: document.querySelector("time[datetime]")?.getAttribute("datetime") || null,
      caption: (document.querySelector("h1")?.innerText || "").slice(0, 2500),
      ogDescription: (document.querySelector("meta[property=\"og:description\"]")?.content || "").slice(0, 2500)
    })' ;;
  *) echo '{"error":"unknown command"}'; exit 1 ;;
esac

sleep 10
"$OPENCLI" --profile "$ctx" browser ig open "$url" >/dev/null 2>&1
sleep 5
# opencli prints update notices after the result; keep the JSON line only.
"$OPENCLI" --profile "$ctx" browser ig eval "$js" 2>/dev/null | grep -m1 '^{'
