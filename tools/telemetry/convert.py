#!/usr/bin/env python3
"""Convert a GPS log (RaceChrono CSV, VBOX .vbo, .gpx or a plain CSV) into the small JSON file used by the Race data page.

Usage:
  python3 tools/telemetry/convert.py FILE [FILE ...] [--track "Track name"] [--date YYYY-MM-DD] [--id my-session-id]
                                     [--gate LAT,LON] [--out data/rd-5vu19xn8kj]

  RaceChrono CSV (format 2/3)  laps come from the file.
  .vbo / .gpx / plain CSV      no lap numbers in the file: laps are found where the line crosses the start/finish gate.
                               The gate is chosen automatically (the point where you reach top speed, normally the main
                               straight); give --gate LAT,LON if you want an exact line.
  plain CSV                    needs columns time (s or ISO), lat(itude), lon(gitude) and optionally speed (m/s) and lap.

Writes <out>/<id>.json for every session and refreshes <out>/index.json (id, track, date, fastest lap, laps).
No GPS coordinates are published: positions are converted to metres relative to the session centre.
Sample rate matters: lap times are as accurate as the GPS rate (10-25 Hz is good, 1 Hz GPX is only +-0.5 s).
Needs: python3, numpy, pandas.
"""
import sys, os, re, json, math, datetime
import xml.etree.ElementTree as ET
import numpy as np, pandas as pd

N = 160  # points per lap

def read_racechrono(path):
    with open(path, encoding='utf-8', errors='ignore') as f:
        lines = [next(f) for _ in range(40)] if False else None
    meta, hdr = {}, None
    with open(path, encoding='utf-8', errors='ignore') as f:
        for i, line in enumerate(f):
            if line.startswith('timestamp,') or line.startswith('Time (s),'):
                hdr = i; break
            m = re.match(r'^(Session title|Track name|Created),(.*)$', line.strip())
            if m: meta[m.group(1)] = m.group(2).strip().strip('"')
    if hdr is None: return None
    df = pd.read_csv(path, skiprows=hdr, header=0, low_memory=False)
    first = pd.to_numeric(df.iloc[:, 0], errors='coerce')
    df = df[first.notna()].reset_index(drop=True)
    cols = {c.lower(): c for c in df.columns}
    def pick(*names):
        for n in names:
            for c in df.columns:
                if c.lower() == n: return c
        raise SystemExit('Column not found: %s' % names[0])
    out = pd.DataFrame({
        'el': pd.to_numeric(df[pick('elapsed_time', 'elapsed time (s)')], errors='coerce'),
        'lap': pd.to_numeric(df[pick('lap_number', 'lap #')], errors='coerce'),
        'dist': pd.to_numeric(df[pick('distance_traveled', 'distance (m)')], errors='coerce'),
        'lat': pd.to_numeric(df[pick('latitude', 'latitude (deg)')], errors='coerce'),
        'lon': pd.to_numeric(df[pick('longitude', 'longitude (deg)')], errors='coerce'),
        'v': pd.to_numeric(df[pick('speed', 'speed (m/s)')], errors='coerce'),
    }).dropna(subset=['el', 'dist', 'lat', 'lon', 'v'])
    return meta, out


def _xy(lat, lon):
    lat0, lon0 = float(np.mean(lat)), float(np.mean(lon))
    return (np.asarray(lon) - lon0) * 111320 * math.cos(math.radians(lat0)), (np.asarray(lat) - lat0) * 110540

def _finish(el, lat, lon, v, lap=None):
    """Common frame: elapsed s, lap, distance m, lat, lon, speed m/s."""
    el = np.asarray(el, float); lat = np.asarray(lat, float); lon = np.asarray(lon, float)
    x, y = _xy(lat, lon)
    if v is None or np.all(np.isnan(v)):                  # no speed channel: speed over a +-0.5 s window of positions (point-to-point jitter would explode at high rates)
        j0 = np.searchsorted(el, el - 0.5); j1 = np.minimum(np.searchsorted(el, el + 0.5), len(el) - 1)
        span = el[j1] - el[j0]; span[span < 0.8] = np.nan
        v = np.hypot(x[j1] - x[j0], y[j1] - y[j0]) / span
    v = np.asarray(v, float)
    dt = np.diff(el, prepend=el[0]); dt[dt < 0] = 0
    dist = np.cumsum(np.nan_to_num(v) * dt)               # distance from speed x time (positions are noisy at high rates)
    df = pd.DataFrame({'el': el, 'lap': np.nan if lap is None else lap, 'dist': dist, 'lat': lat, 'lon': lon, 'v': v})
    return df.dropna(subset=['el', 'lat', 'lon', 'v']).reset_index(drop=True)

def read_vbo(path):
    meta, names, rows, sect = {}, [], [], ''
    with open(path, encoding='utf-8', errors='ignore') as f:
        for line in f:
            t = line.strip()
            if not t: continue
            if t.startswith('['): sect = t.lower(); continue
            m = re.match(r'File created on (\d+)/(\d+)/(\d+)', t)
            if m: meta['date'] = '%s-%s-%s' % (m.group(3), m.group(2).zfill(2), m.group(1).zfill(2))
            if sect == '[column names]': names = t.lower().split()
            elif sect == '[data]': rows.append(t.split())
    if not names or not rows: raise SystemExit('No data in VBO file: ' + path)
    d = pd.DataFrame(rows, columns=names[:len(rows[0])]).apply(pd.to_numeric, errors='coerce')
    def col(*c):
        for n in c:
            if n in d.columns: return d[n].values
        raise SystemExit('VBO column not found: %s (have %s)' % (c[0], ', '.join(d.columns)))
    hhmmss = col('time'); sec = (hhmmss // 10000) * 3600 + ((hhmmss % 10000) // 100) * 60 + hhmmss % 100
    sec = np.unwrap(sec, period=86400); el = sec - sec[0]
    lat = col('lat', 'latitude') / 60.0
    lon = -col('long', 'lon', 'longitude') / 60.0               # VBOX: minutes, West is positive
    vk = col('velocity', 'velocity kmh', 'speed', 'vel') if any(c in d.columns for c in ('velocity', 'velocity kmh', 'speed', 'vel')) else None
    lapcol = d['lap'].values if 'lap' in d.columns else None
    return meta, _finish(el, lat, lon, None if vk is None else vk / 3.6, lapcol)

def read_gpx(path):
    root = ET.parse(path).getroot(); meta = {}
    ns = lambda e: e.tag.split('}')[-1]
    n = next((e.text for e in root.iter() if ns(e) == 'name' and e.text), '')
    if n: meta['Session title'] = n.strip()
    t, lat, lon, sp = [], [], [], []
    for pt in root.iter():
        if ns(pt) != 'trkpt': continue
        tm = next((c.text for c in pt if ns(c) == 'time'), None)
        if tm is None: continue
        t.append(pd.Timestamp(tm).timestamp()); lat.append(float(pt.get('lat'))); lon.append(float(pt.get('lon')))
        s = next((e.text for e in pt.iter() if ns(e).lower() == 'speed' and e.text), None)
        sp.append(float(s) if s else np.nan)
    if len(t) < 50: raise SystemExit('Too few track points in GPX: ' + path)
    meta['date'] = datetime.datetime.fromtimestamp(t[0], datetime.timezone.utc).strftime('%Y-%m-%d')
    t = np.array(t)
    return meta, _finish(t - t[0], lat, lon, np.array(sp) if not np.all(np.isnan(sp)) else None)

def read_plain_csv(path):
    d = pd.read_csv(path, low_memory=False); lc = {c.lower().strip(): c for c in d.columns}
    def pick(*n):
        for k in n:
            if k in lc: return d[lc[k]]
        return None
    la, lo, tm = pick('lat', 'latitude'), pick('lon', 'lng', 'long', 'longitude'), pick('time', 'timestamp', 'elapsed', 'elapsed_time', 'time (s)')
    if la is None or lo is None or tm is None: raise SystemExit('CSV needs time, lat and lon columns: ' + path)
    tn = pd.to_numeric(tm, errors='coerce')
    el = tn.values if tn.notna().mean() > .9 else pd.to_datetime(tm, errors='coerce').astype('int64').values / 1e9
    sp = pick('speed', 'speed (m/s)', 'speed_ms'); kmh = pick('speed (km/h)', 'speed_kmh', 'kmh')
    v = pd.to_numeric(sp, errors='coerce').values if sp is not None else (pd.to_numeric(kmh, errors='coerce').values / 3.6 if kmh is not None else None)
    lap = pd.to_numeric(pick('lap', 'lap_number', 'lap #'), errors='coerce').values if pick('lap', 'lap_number', 'lap #') is not None else None
    return {}, _finish(el - el[0], pd.to_numeric(la, errors='coerce'), pd.to_numeric(lo, errors='coerce'), v, lap)

def detect_laps(d, gate=None):
    """Number the laps of a log without lap numbers: a lap starts every time the line crosses the start/finish gate."""
    x, y = _xy(d.lat.values, d.lon.values); v = d.v.values
    if gate:
        lat0, lon0 = float(d.lat.mean()), float(d.lon.mean())
        gx, gy = (gate[1] - lon0) * 111320 * math.cos(math.radians(lat0)), (gate[0] - lat0) * 110540
        gi = int(np.argmin(np.hypot(x - gx, y - gy)))
    else:
        w = max(9, int(len(v) / max(d.el.values[-1] - d.el.values[0], 1) * 3))     # ~3 s median: ignores GPS spikes
        sm = pd.Series(v).rolling(w, center=True, min_periods=1).median().values
        lo, hi = int(len(v) * .05), int(len(v) * .95)                               # and the unreliable start and end of the log
        gi = lo + int(np.argmax(sm[lo:hi])); gx, gy = x[gi], y[gi]
    k = min(6, len(x) - gi - 1) or 1
    dx, dy = x[min(gi + k, len(x) - 1)] - x[max(gi - k, 0)], y[min(gi + k, len(x) - 1)] - y[max(gi - k, 0)]
    nrm = math.hypot(dx, dy) or 1; dx, dy = dx / nrm, dy / nrm
    s = (x - gx) * dx + (y - gy) * dy                    # signed distance along the driving direction through the gate
    cross = []
    for i in range(1, len(s)):
        if s[i - 1] < 0 <= s[i]:
            f = -s[i - 1] / (s[i] - s[i - 1]); px, py = x[i - 1] + f * (x[i] - x[i - 1]), y[i - 1] + f * (y[i] - y[i - 1])
            if math.hypot(px - gx, py - gy) < 25:
                te = d.el.values[i - 1] + f * (d.el.values[i] - d.el.values[i - 1])
                if not cross or te - cross[-1][1] > 15: cross.append((i, te, f))
    if len(cross) < 2: raise SystemExit('Could not find laps (the start/finish gate was crossed %d times). Try --gate LAT,LON.' % len(cross))
    xr = []                                              # an exact sample on the line for every crossing, so lap times are not limited to the GPS step
    for i, te, f in cross:
        a, b = d.iloc[i - 1], d.iloc[i]
        xr.append({c: a[c] + f * (b[c] - a[c]) for c in ('el', 'dist', 'lat', 'lon', 'v')})
    parts = []
    for k in range(1, len(cross)):                       # lap k: from crossing k-1 to crossing k, both included
        seg = pd.concat([pd.DataFrame([xr[k - 1]]), d.iloc[cross[k - 1][0]:cross[k][0]][['el', 'dist', 'lat', 'lon', 'v']], pd.DataFrame([xr[k]])], ignore_index=True)
        seg['lap'] = k; parts.append(seg)
    return pd.concat(parts, ignore_index=True)

def read(path, args=None):
    args = args or {}; ext = os.path.splitext(path)[1].lower()
    if ext == '.vbo': meta, d = read_vbo(path)
    elif ext == '.gpx': meta, d = read_gpx(path)
    else:
        r = read_racechrono(path)
        meta, d = r if r else read_plain_csv(path)
        if r: return meta, d
    if d.lap.isna().all(): d = detect_laps(d, args.get('gate'))
    dt = float(np.median(np.diff(d.el.values)))
    if dt > 0.2: print('warning: sample rate is %.1f Hz, so lap times are only accurate to about +-%.2f s' % (1 / dt, dt / 2))
    return meta, d

def convert(path, outdir, args=None):
    args = args or {}
    meta, d = read(path, args)
    d = d[d.lap.notna()].copy()
    lat0, lon0 = d.lat.mean(), d.lon.mean()
    kx = 111320 * math.cos(math.radians(lat0)); ky = 110540
    d['x'] = (d.lon - lon0) * kx; d['y'] = (d.lat - lat0) * ky
    laps = []
    groups = [(int(n), g.reset_index(drop=True)) for n, g in d.groupby('lap')]
    starts = {n: g.el.iloc[0] for n, g in groups}
    lens = [g.dist.iloc[-1] - g.dist.iloc[0] for n, g in groups]
    med = float(np.median(lens)) if lens else 0
    for (n, g), L in zip(groups, lens):
        if med <= 0 or abs(L - med) > 0.08 * med: continue          # in/out laps and cut-off laps
        nxt = starts.get(n + 1)
        t = (nxt - g.el.iloc[0]) if nxt is not None else (g.el.iloc[-1] - g.el.iloc[0])
        if t <= 5: continue
        s = g.dist - g.dist.iloc[0]
        s, idx = np.unique(s.values, return_index=True)
        gi = g.iloc[idx]
        q = np.linspace(0, s[-1], N)
        sm = lambda a: pd.Series(a).rolling(5, center=True, min_periods=1).mean().values
        x = np.interp(q, s, sm(gi.x.values)); y = np.interp(q, s, sm(gi.y.values))
        v = np.interp(q, s, sm(gi.v.values)) * 3.6
        tt = np.interp(q, s, gi.el.values - gi.el.values[0])
        tt = tt * (t / tt[-1]) if tt[-1] > 0 else tt
        p = []
        for i in range(N):
            p += [int(round(x[i] * 10)), int(round(y[i] * 10)), int(round(v[i] * 10)), int(round(tt[i] * 1000))]
        laps.append({'n': n, 't': round(float(t), 3), 'd': round(float(L), 1), 'p': p})
    if not laps: raise SystemExit('No complete laps in ' + path)
    best = min(range(len(laps)), key=lambda i: laps[i]['t'])
    top = max(max(l['p'][2::4]) for l in laps) / 10
    base = os.path.splitext(os.path.basename(path))[0]
    sid = re.sub(r'^session_', '', base)
    sid = re.sub(r'_v\d+$', '', sid)
    m = re.match(r'(\d{4})(\d{2})(\d{2})_\d{6}_(.*)', sid)
    date = args.get('date') or ('%s-%s-%s' % m.group(1, 2, 3) if m else meta.get('date', ''))
    sid = (m.group(4) if m else sid).replace('_-_', '-').replace('_', '-')
    sid = re.sub(r'[^A-Za-z0-9-]+', '-', sid).strip('-').lower()
    sid = args.get('id') or ('%s-%s' % (date[:7], sid) if date else sid)
    track = args.get('track') or meta.get('Track name', '')
    data = {'id': sid, 'track': track, 'date': date, 'u': {'xy': 10, 'v': 10, 't': 1000},
            'best': best, 'top': round(top, 1), 'laps': laps}
    os.makedirs(outdir, exist_ok=True)
    with open(os.path.join(outdir, sid + '.json'), 'w') as f: json.dump(data, f, separators=(',', ':'))
    bp = np.array(laps[best]['p']).reshape(-1, 4)[::4, :2] / 10.0           # best lap, every 4th point, metres
    lo, hi = bp.min(axis=0), bp.max(axis=0); sc = 84.0 / max(hi - lo)         # fit in a 100x100 box (thumbnail on the session list)
    off = (100 - (hi - lo) * sc) / 2
    o = []
    for px, py in bp:
        o += [int(round(((px - lo[0]) * sc + off[0]) * 10)), int(round((100 - ((py - lo[1]) * sc + off[1])) * 10))]
    return {'id': sid, 'track': track, 'date': date, 'fastest': laps[best]['t'], 'laps': len(laps), 'top': data['top'],
            'avg': avg_clean(laps, best), 'len': laps[best]['d'], 'title': meta.get('Session title', ''), 'o': o}

def avg_clean(laps, best):
    """Average of the clean laps (no more than 8% slower than the fastest), as shown on the Race data page."""
    ts = [l['t'] for l in laps if l['t'] <= laps[best]['t'] * 1.08]
    return round(sum(ts) / len(ts), 3)

def main():
    args = sys.argv[1:]; outdir = 'data/rd-5vu19xn8kj'; opt = {}
    def take(flag):
        if flag in args:
            i = args.index(flag); v = args[i + 1]; del args[i:i + 2]; return v
    outdir = take('--out') or outdir
    for f in ('track', 'date', 'id'):
        v = take('--' + f)
        if v: opt[f] = v
    g = take('--gate')
    if g: opt['gate'] = tuple(float(z) for z in g.split(','))
    if not args: raise SystemExit(__doc__)
    idx_path = os.path.join(outdir, 'index.json')
    idx = {}
    if os.path.exists(idx_path):
        idx = {x['id']: x for x in json.load(open(idx_path))}
    for p in args:
        m = convert(p, outdir, opt); idx[m['id']] = m; print('ok', m['id'], m['laps'], 'laps, fastest', m['fastest'])
    json.dump(sorted(idx.values(), key=lambda x: x['date'], reverse=True), open(idx_path, 'w'), separators=(',', ':'))
main()
