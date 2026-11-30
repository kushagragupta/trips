# Brief: Areas

**Output:** `data/goa/areas.json`.

List every area the place records use, 25 to 40 of them, north to south: `id` (slug), `name`, `region` (`north`, `central` or `south`), centre `lat` and `lng`, and `order` (1 at the northern end, counting south; inland areas take the number of the coastal area they sit beside).

Confirm each centre against a map source. Nominatim is fine: `https://nominatim.openstreetmap.org/search?q=<area>,+Goa,+India&format=json&limit=1`, one request per second, with a plain descriptive User-Agent.

Every coordinate must fall inside latitude 14.85 to 15.85 and longitude 73.60 to 74.40.
