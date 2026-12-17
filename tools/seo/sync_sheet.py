#!/usr/bin/env python3
"""Build-time sync of the Google Sheet tabs.

Fetches and validates the tabs the site reads, saves snapshots in data/sheet/ and writes static
JSON-LD (SportsEvent, VideoObject, Person sameAs) into the home pages. The script ids are the ones
seo-ld.js uses, so the live data replaces these blocks in the browser instead of duplicating them.
The tab URLs are read from index.html, i18n.js and racedata.js. Standard library only.

  python3 tools/seo/sync_sheet.py              fetch the Sheet (nothing is written if a tab fails)
  python3 tools/seo/sync_sheet.py --fallback   JSON-LD from the lists built into index.html, no network
"""
import csv, datetime, io, json, os, re, sys, urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SITE = 'https://www.alracing.nl'
NAME = 'Andreas Lazaridis'
PAGES = {'index.html': '/', 'nl/index.html': '/', 'en/index.html': '/en/', 'gr/index.html': '/gr/'}
TRANSLATION_PAGE = {'translations_nl': 'index.html', 'translations_en': 'en/index.html', 'translations_el': 'gr/index.html'}
ISO = re.compile(r'^\d{4}-\d{2}-\d{2}$')
VIDEO_ID = re.compile(r'^[\w-]{6,20}$')
MONTHS = 'jan|feb|mar|mrt|apr|may|mei|jun|jul|aug|sep|oct|okt|nov|dec'
# A cell that Google Sheets has turned into a date. "4/5", "2/1", "12/6" and "3 / 1 / 2" are NOT dates.
DATE_LIKE = re.compile(r'^(\d{4}-\d{1,2}-\d{1,2}.*|\d{1,2}[/.-]\d{1,2}[/.-]\d{4}|\d{1,2}[ -](%s)[a-z]*([ -]\d{2,4})?|(%s)[a-z]*[ -]\d{1,4})$' % (MONTHS, MONTHS), re.I)

class SheetError(Exception):
    pass

def warn(msg):
    print('::warning::' + msg)

def read(path):
    with open(os.path.join(ROOT, path), encoding='utf-8', newline='') as f:
        return f.read()

def write(path, text):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, 'w', encoding='utf-8', newline='') as f:
        f.write(text)

def find(pattern, text, what):
    m = re.search(pattern, text, re.M | re.S)
    if not m:
        raise SheetError('cannot find %s in the site code' % what)
    return m.group(1)

def tab_urls():
    page, i18n, race = read('index.html'), read('i18n.js'), read('racedata.js')
    urls = {tab: find(r'^\s*%s:\s*"(https://[^"]+)"' % key, page, key + ' URL')
            for tab, key in (('calendar', 'sheet'), ('videos', 'videosSheet'), ('photos', 'photosSheet'), ('social', 'socialSheet'))}
    urls['telemetries'] = find(r'SESSIONS_CSV = "(https://[^"]+)"', race, 'SESSIONS_CSV')
    base = find(r'var BASE = "([^"]+)"', i18n, 'translation BASE URL')
    for lang in ('nl', 'en', 'el'):
        urls['translations_' + lang] = base + find(r'var SHEETS = \{[^}]*\b%s: "(\d+)"' % lang, i18n, lang + ' gid')
    return urls

def fetch(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'alracing-sync'}), timeout=30) as r:
        return r.read().decode('utf-8-sig')

def iso(value):
    """Same reading of the date column as iso() in index.html (day first, month first if unambiguous)."""
    m = re.match(r'^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$', value)
    if not m:
        return value
    a, b, year = int(m[1]), int(m[2]), m[3]
    if b > 12 and a <= 12:
        a, b = b, a
    return '%s-%02d-%02d' % (year, b, a)

def valid_date(value):
    try:
        return bool(ISO.match(value)) and bool(datetime.date.fromisoformat(value))
    except ValueError:
        return False

def table(tab, text, required, aliases=()):
    """CSV text -> list of dicts. Every value stays a string; nothing is converted."""
    if text.lstrip().startswith('<'):
        raise SheetError('%s: got an HTML page instead of CSV (is the tab still published?)' % tab)
    rows = list(csv.reader(io.StringIO(text)))
    if not rows:
        raise SheetError('%s: empty' % tab)
    head = [dict(aliases).get(h.strip().lower(), h.strip().lower()) for h in rows[0]]
    missing = [c for c in required if c not in head]
    if missing:
        raise SheetError('%s: missing column(s) %s' % (tab, ', '.join(missing)))
    return [{h: (r[i].strip() if i < len(r) else '') for i, h in enumerate(head) if h} for r in rows[1:] if any(c.strip() for c in r)]

def keep(tab, rows, ok, why):
    good = []
    for n, r in enumerate(rows, 1):
        if ok(r):
            good.append(r)
        else:
            warn('%s: data row %d skipped (%s)' % (tab, n, why))
    if not good:
        raise SheetError('%s: no usable rows' % tab)
    return good

def pick(row, *cols):
    return {c: row.get(c, '') for c in cols}

def parse(tab, text):
    if tab == 'calendar':
        rows = table(tab, text, ['date', 'race', 'venue', 'result'], {'title': 'race', 'name': 'race', 'country flag': 'country'}.items())
        rows = [dict(r, date=iso(r['date'])) for r in rows]
        rows = keep(tab, rows, lambda r: valid_date(r['date']) and r['race'], 'no valid date or race name')
        for r in rows:
            if DATE_LIKE.match(r['result']):
                warn('calendar %s %s: result "%s" looks like a date; left out. Format the Result column as plain text.' % (r['date'], r['race'], r['result']))
                r['result'] = ''
        return [pick(r, 'date', 'race', 'venue', 'country', 'category', 'result', 'time') for r in rows]
    if tab == 'videos':
        rows = keep(tab, table(tab, text, ['id']), lambda r: VIDEO_ID.match(r['id']), 'invalid video id')
        return [{'id': r['id'], 'title': r.get('title') or 'Video', 'date': iso(r.get('date', '')), 'track': r.get('track', ''),
                 'loc': r.get('location', ''), 'country': r.get('country', ''), 'credit': r.get('credits') or r.get('credit', '')} for r in rows]
    if tab == 'photos':
        rows = keep(tab, table(tab, text, ['file']), lambda r: r['file'], 'no file name')
        return [dict(pick(r, 'file', 'title', 'location', 'credits'), date=iso(r.get('date', ''))) for r in rows]
    if tab == 'social':
        rows = keep(tab, table(tab, text, ['platform', 'metric', 'value']), lambda r: r['platform'] and r['metric'] and r['value'], 'incomplete')
        return [pick(r, 'platform', 'metric', 'value', 'updated') for r in rows]
    if tab == 'telemetries':  # validated only: unpublished sessions and notes must not be copied into the repo
        rows = table(tab, text, ['date', 'title', 'file'])
        for r in rows:
            if r['file'] and r.get('show', '').lower() not in ('no', 'nee', '0', 'false', 'n'):
                name = re.sub(r'\.json$', '', r['file'].split('/')[-1], flags=re.I)
                if not os.path.isfile(os.path.join(ROOT, 'data', 'rd-5vu19xn8kj', name + '.json')):
                    warn('telemetries: a shown session has no data file (%s)' % name)
        return None
    # translations: column A = key, column B = text (as in i18n.js)
    rows = list(csv.reader(io.StringIO(text)))
    if text.lstrip().startswith('<'):
        raise SheetError('%s: got an HTML page instead of CSV' % tab)
    out = {r[0].strip(): r[1].strip() for n, r in enumerate(rows)
           if len(r) > 1 and r[0].strip() and r[1].strip() and not (n == 0 and r[0].strip().lower() == 'key')}
    if not out:
        raise SheetError('%s: no usable rows' % tab)
    return out

def events(rows, url, today):
    """Mirror of mergeLegs() in index.html plus SEO.events() in seo-ld.js."""
    merged = {}
    for r in rows:
        key = (r['date'], r['race'], r['venue'], r.get('category', ''))
        if key not in merged:
            merged[key] = dict(r)
        elif r['result']:
            merged[key]['result'] = ' / '.join(filter(None, [merged[key]['result'], r['result']]))
    grouped = {}
    for r in sorted(merged.values(), key=lambda r: (r['date'], r.get('time') or '10:00')):
        grouped.setdefault((r['date'], r['race'], r['venue']), []).append(r)
    out = []
    for (date, race, venue), legs in grouped.items():
        address = {'@type': 'PostalAddress'}
        if legs[0].get('country'):
            address['addressCountry'] = legs[0]['country']
        e = {'@type': 'SportsEvent', 'name': race + (' – ' + venue if venue else ''), 'sport': 'Karting', 'startDate': date, 'endDate': date,
             'eventStatus': 'https://schema.org/EventScheduled', 'eventAttendanceMode': 'https://schema.org/OfflineEventAttendanceMode',
             'location': {'@type': 'Place', 'name': venue or race, 'address': address},
             'competitor': {'@type': 'Person', 'name': NAME, 'url': SITE + '/'},
             'organizer': {'@type': 'Organization', 'name': race}, 'url': url}
        results = ['%sP%s' % (l['category'] + ': ' if l.get('category') else '', re.sub(r'^p', '', l['result'], flags=re.I))
                   for l in legs if l['result'] and date < today]
        if results:
            e['description'] = NAME + ' – ' + ', '.join(results)
        out.append(e)
    return out

def videos(rows):
    out = []
    for v in rows:
        where = ' – '.join(filter(None, [v['track'], ', '.join(filter(None, [v['loc'], v['country']]))]))
        text = '%s%s – karting onboard video of %s.' % (v['title'], ' (%s)' % where if where else '', NAME)
        o = {'@type': 'VideoObject', 'name': '%s | %s' % (v['title'], NAME), 'description': ' '.join(text.split()),
             'thumbnailUrl': 'https://i.ytimg.com/vi/%s/hqdefault.jpg' % v['id'],
             'embedUrl': 'https://www.youtube.com/embed/' + v['id'], 'contentUrl': 'https://www.youtube.com/watch?v=' + v['id'],
             'publisher': {'@type': 'Person', 'name': NAME, 'url': SITE + '/'}}
        if valid_date(v['date']):
            o['uploadDate'] = v['date']
        out.append(o)
    return out

def dump(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')

def put_block(html, block_id, graph):
    tag = '<script type="application/ld+json" id="%s">%s</script>' % (block_id, dump({'@context': 'https://schema.org', '@graph': graph}))
    pattern = r'<script type="application/ld\+json" id="%s">.*?</script>' % block_id
    if re.search(pattern, html, re.S):
        return re.sub(pattern, lambda m: tag, html, count=1, flags=re.S)
    return html.replace('</head>', tag + '\n</head>', 1)

def person_links(html, links):
    def update(m):
        data = json.loads(m.group(2))
        if data.get('@type') != 'Person' or data.get('sameAs') == links:
            return m.group(0)
        data['sameAs'] = links
        return m.group(1) + dump(data) + m.group(3)
    html, found = re.subn(r'(<script type="application/ld\+json">)(.*?)(</script>)', update, html, flags=re.S)
    if '"@type":"Person","name":"%s","jobTitle"' % NAME not in html:
        raise SheetError('Person JSON-LD not found in a home page')
    return html

def fallback_data(page):
    """The saved lists in index.html (FALLBACK races, VIDEOS), for builds without network access."""
    races = json.loads(find(r'^const FALLBACK=(\[\[.*?\]\]);', page, 'FALLBACK'))
    cols = ['date', 'race', 'venue', 'country', 'category', 'result', 'time']
    block = find(r'^const VIDEOS=\[(.*?)\];', page, 'VIDEOS')
    return {'calendar': [{c: (r[i] if i < len(r) else '') for i, c in enumerate(cols)} for r in races],
            'videos': [{'id': i, 'title': t, 'date': '', 'track': '', 'loc': '', 'country': ''}
                       for t, i in re.findall(r'\{t:"([^"]*)",id:"([\w-]+)"\}', block)]}

def main(argv):
    page = read('index.html')
    links = [find(r'\b%s:\s*"(https://[^"]+)"' % k, page, k + ' link') for k in ('instagram', 'tiktok', 'youtube')]
    if '--fallback' in argv:
        data = fallback_data(page)
    else:
        data, errors = {}, []
        for tab, url in tab_urls().items():
            try:
                data[tab] = parse(tab, fetch(url))
            except (SheetError, OSError, UnicodeError, csv.Error) as e:
                errors.append('%s: %s' % (tab, e))
        if errors:
            raise SheetError('; '.join(errors))
    today = datetime.date.today().isoformat()
    pages = {}
    for path, lang_path in PAGES.items():
        html = person_links(read(path), links)
        html = put_block(html, 'ld-events', events(data['calendar'], SITE + lang_path + '#calendar', today))
        pages[path] = put_block(html, 'ld-videos', videos(data['videos']))
    for tab, rows in data.items():
        if tab in TRANSLATION_PAGE:  # i18n.js lets these two keys replace the static text in the browser
            html = pages[TRANSLATION_PAGE[tab]]
            for key, pattern in (('page_title', r'<title>(.*?)</title>'), ('meta_description', r'<meta name="description" content="([^"]*)"')):
                static = re.search(pattern, html).group(1).replace('&amp;', '&')
                if rows.get(key) and rows[key] != static:
                    warn('%s: the Sheet value of %s differs from the static page and replaces it in the browser' % (tab, key))
        if rows is not None and '--fallback' not in argv:
            write('data/sheet/%s.json' % tab, json.dumps(rows, ensure_ascii=False, indent=1) + '\n')
    for path, html in pages.items():
        write(path, html)
    print('ok: %d calendar rows, %d videos' % (len(data['calendar']), len(data['videos'])))

if __name__ == '__main__':
    try:
        main(sys.argv[1:])
    except SheetError as e:
        print('::error::%s' % e)
        sys.exit(1)
