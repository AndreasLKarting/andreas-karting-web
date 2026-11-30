# Race data page

Pages: `/track-data/`, `/en/track-data/`, `/gr/track-data/` (hidden: not linked, not in the sitemap, noindex) (made by `build_pages.py`, logic in `/racedata.js`, styling in `/racedata.css`).

## Add a session
1. Export the session from your logger: RaceChrono **CSV** (format 2 or 3, all channels), a VBOX **.vbo**, a **.gpx**, or a plain CSV with time, lat, lon (and speed) columns.
2. Run the converter (needs python3, numpy, pandas: `pip install numpy pandas`):
   ```
   python3 tools/telemetry/convert.py path/to/file.csv|.vbo|.gpx --track "Track name"
   ```
   Options: `--date YYYY-MM-DD`, `--id my-session-id`, `--gate LAT,LON` (exact start/finish line), `--out folder`.
   RaceChrono CSV carries its own laps. A .vbo, .gpx or plain CSV has no lap numbers, so laps are found where the line crosses a start/finish gate (picked automatically at your top-speed point, or set it with `--gate`). A gate of your own can differ from the logger's timing line, so lap times can differ by a few hundredths. GPS at 1 Hz is only good to about +-0.5 s per lap and the tool warns you. It writes `data/rd-5vu19xn8kj/<id>.json` (the id is printed, e.g. `2026-08-pista-park`) and updates `data/rd-5vu19xn8kj/index.json`. No GPS coordinates are published.
3. Commit the new files in `data/rd-5vu19xn8kj/`.
4. Add a row to the **Sessions** tab of the Google Sheet (see `sessions-template.csv`):

| Column | Meaning |
|---|---|
| date | DD/MM/YYYY (shown on the card, used for the order) |
| title | name on the card, e.g. "Assen Junior Track" |
| track | circuit name |
| country | NL, BE, GR ... (optional) |
| type | race / training (optional) |
| file | the id from step 2, without `.json` |
| show | yes / no, a session with `no` is hidden |
| notes | free text, not shown |
| title_en, title_el | optional titles per language |
| video | optional: YouTube link (or the 11-character id) of the onboard video; the "Onboard" block only shows when this is filled |
| video_start | optional: start second of the video |

5. Publish the tab (File > Share > Publish to web > Sessions > CSV) and paste the link in `SESSIONS_CSV` at the top of `/racedata.js`. Until then the page shows every session in `index.json`.

## Notes
- Only complete laps are used (in/out laps are dropped automatically).
- Segment colours and G-forces are calculated from the GPS racing line and speed, so they read lower than a real accelerometer.

Optional columns (info chips under the session title, empty = hidden): `city`, `kart`, `event`, `conditions`, `track_temp`, `direction`.

## More optional Sessions columns (dashboard)
| Column | Meaning |
|---|---|
| layout | track configuration; Track history only compares sessions with the same track + layout (and a lap length within 3%) |
| category, engine, kart_no, chassis | kart details, shown in the expandable Session details |
| weather, air_temp, track_temp, track_condition, wind, direction | conditions, shown in Session details and Conditions & notes |
| observations, kart_behaviour, incidents, notes | text shown in Conditions & notes. Edits made on the page are stored in that visitor's browser only; put shared text in the sheet |
| video_sync | lap number and video time at which that lap starts, e.g. `9=5:12`. Without it the onboard video is not synchronised (a calibration box on the page lets you try values and saves them in your browser) |

Empty fields are hidden or shown as N/A; nothing is ever invented.
