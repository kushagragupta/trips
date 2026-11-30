# Brief: Lists

Follow `research/briefs/_method.md` for conduct. This brief writes list records and evidence lines.

**Output:** records for `data/goa/lists.json`, and one `list` evidence line in the right category file for every place a published list names.

**Published lists (8 or more):** award and critic lists that name Goa restaurants, bars or experiences in 2025 or 2026. Start with Condé Nast Traveller India's Top Restaurant Awards and record its Goa entries in the list's own order. The owner called this "CND 13": confirm the real count from the source and report it. Then find other current national or regional lists that include Goa. Each list record carries the list's name, its page, and its year.

**Compiled lists (after scoring):** Reddit favourites (top by Reddit mentions), Book ahead (every place with `bookAhead`), Best sunsets, Hidden gems (three or more independent mentions and not on any published list). For these, `source.name` says "Compiled from research" and `source.url` is the single strongest source.

A list only names places that exist in `data/goa/places/`. If a published list names a place the research missed, add evidence for it so it enters the pipeline.
