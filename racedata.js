/* Race data page: lap-by-lap telemetry from RaceChrono sessions.
   Session list: Google Sheet tab "Sessions" (columns: date, title, track, country, type, file, show, notes;
   optional title_en / title_el), published as CSV and pasted in SESSIONS_CSV below.
   Telemetry: /data/rd-5vu19xn8kj/<file>.json, made with tools/telemetry/convert.py.
   Without the sheet, every session in /data/rd-5vu19xn8kj/index.json is shown. */
(function () {
  "use strict";
  var SESSIONS_CSV = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTrQTYaoqWvwmPKYbInqhbu4hII_DbV8_bhokbmEGP2MNCJb8efUMAeSUDZZZQDEM2u_l4HOSiRgwo5/pub?gid=2063501786&single=true&output=csv"; // "Sessions" tab, File > Share > Publish to web > CSV
  var EMAIL = "info@alracing.nl";
  var LINKS = { instagram: "https://www.instagram.com/andreas.lazaridis.karting/", tiktok: "https://www.tiktok.com/@andreaskarting", youtube: "https://www.youtube.com/channel/UC0MeHXdDhLF814x2ey1p_Wg" };
  var DATA = "/data/rd-5vu19xn8kj/";
  var LANG = document.documentElement.lang || "nl";
  var TX = {
    nl: { chDate:"Datum",chTrack:"Baan",chCity:"Plaats",chCountry:"Land",chLen:"Lengte",chDir:"Richting",chCorners:"Bochten",chCornV:"hoofdbochten",chType:"Type",chKart:"Kart",chEvent:"Evenement",chCond:"Omstandigheden",chTemp:"Baantemp.",chNotes:"Opmerking", theoSub:"{x} s ({y}%) blijft liggen", cons:"Consistentie", consSub:"beste 5 ronden vs beste · verschil tussen ronden {x}%", clean:"schoon", total:"totaal", cleanSub:"trage ronden uitgesloten", cmpT:"Vergelijk met", fastTag:"snelste", deT:"Tijdverschil t.o.v. vergelijkingsronde (s) · onder 0 winst, boven 0 verlies", vsLap:"t.o.v. ronde", trT:"Verloop rondetijden", trLeg:"gouden stip: snelste ronde · gestreept: gemiddelde", avgS:"Gem.", ggT:"G-G / grip", gLatAx:"Zijwaartse G", gLonAx:"Lengte G", pLat:"Max zijwaarts", pBrk:"Max remkracht", tkT:"Belangrijkste inzichten", tk1:"Grootste winst", tk1v:"{c}: gemiddeld +{x} s", tk1s:"Hier verlies je gemiddeld de meeste tijd t.o.v. je eigen beste doorkomst.", tk2:"Meest consistent", tk2s:"Kleinste spreiding tussen ronden: ±{x} s.", tk3:"Beste reeks", tk3v:"Ronden {a}–{b} binnen {x} s", tk3s:"De sterkste opeenvolgende ronden van de sessie.", hiT:"Baangeschiedenis", hiPb:"persoonlijk record", hiFirst:"eerste bezoek. Een volgend bezoek wordt hier vergeleken.", hiNew:"nieuw persoonlijk record in deze sessie.", hiVs:"deze sessie: {x} s t.o.v. record.", hiNext:"volgende sessie…", an: "Analyse", sec: "Sectoren", secN: "Sectoren zijn drie even lange delen van de ronde (geen tijdlijnen op de baan), dus indicatief. Paars = beste sector.", cor: "Bochten", corSub: "Gekozen ronde t.o.v. de snelste ronde", corN: "Berekend uit GPS: verschillen van enkele honderdsten zijn meetruis.", lp: "Ronde", tm: "Tijd", theo: "Theoretisch beste", entry: "Ingang", minv: "Min", exit: "Uitgang", plat: "Max zijw. G", gap: "Verschil (s)", crn: "B", peakBr: "max. remkracht", vsFast: "snelste ronde", fastShort: "Snelste", title: "Racedata", intro: "Elke sessie ronde voor ronde: racelijn, snelheid en de snelste ronde. Kies een sessie en rijd mee.", sessions: "Sessies", laps: "Gereden ronden", circuits: "Circuits", top: "Topsnelheid", latest: "Laatste sessie", chosen: "Sessie", fastest: "Snelste ronde", lapWord: "Ronde", avg: "Gemiddelde ronde", avgSub: "zonder trage ronden", count: "Ronden", countSub: "in deze sessie", topSub: "hoogst gemeten", straight: "Rechtdoor", bend: "Bocht", brake: "Remmen", speed: "Snelheid", vs: "t.o.v. snelste ronde", g: "G-krachten", lat: "zijwaarts", lon: "lengte", spChart: "Snelheid over de ronde · klik of sleep om te springen", lapChart: "Alle rondetijden · klik op een ronde om mee te rijden", note: "Gemeten met GPS. G-krachten zijn berekend uit de racelijn en snelheid.", onboard: "Onboard", watch: "Bekijk de onboard", sortLap: "Volgorde", sortFast: "Snelste eerst", all: "Alle sessies", ride: "Rijd mee →", toTop: "Naar boven", rounds: "ronden", fl: "Snelste ronde", fastBadge: "Snelste ronde", play: "Afspelen", pause: "Pauzeren", prev: "Vorige ronde", next: "Volgende ronde", empty: "Nog geen sessies.", err: "De data kon niet geladen worden.", loading: "Laden…", slow: "trager dan de grafiek toont", km: "km/u" },
    en: { chDate:"Date",chTrack:"Track",chCity:"City",chCountry:"Country",chLen:"Length",chDir:"Direction",chCorners:"Corners",chCornV:"main corners",chType:"Type",chKart:"Kart",chEvent:"Event",chCond:"Conditions",chTemp:"Track temp",chNotes:"Note", theoSub:"{x} s ({y}%) left on the table", cons:"Consistency", consSub:"best 5 laps vs best · lap-to-lap change {x}%", clean:"clean", total:"total", cleanSub:"slow laps excluded", cmpT:"Compare with", fastTag:"fastest", deT:"Delta time vs compare lap (s) · below 0 gaining, above 0 losing", vsLap:"compared to lap", trT:"Lap-time trend", trLeg:"gold dot: fastest lap · dashed: average", avgS:"Avg", ggT:"G-G / grip", gLatAx:"Lateral G", gLonAx:"Longitudinal G", pLat:"Peak lateral", pBrk:"Peak braking", tkT:"Key takeaways", tk1:"Biggest gain", tk1v:"{c}: +{x} s on average", tk1s:"The corner where you lose the most time on average against your own best.", tk2:"Most consistent", tk2s:"Tightest spread between laps: ±{x} s.", tk3:"Best stint", tk3v:"Laps {a}–{b} within {x} s", tk3s:"The strongest consecutive laps of the session.", hiT:"Track history", hiPb:"personal best", hiFirst:"first visit. The next visit will be compared here.", hiNew:"new personal best in this session.", hiVs:"this session: {x} s vs the record.", hiNext:"next visit…", an: "Analysis", sec: "Sectors", secN: "Sectors are three equal-distance parts of the lap (there are no timing lines on the track), so indicative. Purple = best sector.", cor: "Corners", corSub: "Selected lap vs the fastest lap", corN: "Calculated from GPS: differences of a few hundredths are measurement noise.", lp: "Lap", tm: "Time", theo: "Theoretical best", entry: "Entry", minv: "Min", exit: "Exit", plat: "Peak lat G", gap: "Gap (s)", crn: "T", peakBr: "peak braking", vsFast: "fastest lap", fastShort: "Fastest", title: "Race data", intro: "Every session lap by lap: racing line, speed and the fastest lap. Choose a session and ride along.", sessions: "Sessions", laps: "Laps completed", circuits: "Circuits", top: "Top speed", latest: "Latest session", chosen: "Session", fastest: "Fastest lap", lapWord: "Lap", avg: "Average lap", avgSub: "excluding slow laps", count: "Laps", countSub: "in this session", topSub: "highest measured", straight: "Straight ahead", bend: "Bend", brake: "Brakes", speed: "Speed", vs: "compared to fastest", g: "G-forces", lat: "lateral", lon: "longitudinal", spChart: "Speed over the lap · click or drag to jump", lapChart: "All lap times · click a lap to ride along", note: "Measured with GPS. G-forces are calculated from the racing line and speed.", onboard: "Onboard", watch: "Watch the onboard", sortLap: "Order", sortFast: "Fastest first", all: "All sessions", ride: "Ride along →", toTop: "Top", rounds: "laps", fl: "Fastest lap", fastBadge: "Fastest lap", play: "Play", pause: "Pause", prev: "Previous lap", next: "Next lap", empty: "No sessions yet.", err: "The data could not be loaded.", loading: "Loading…", slow: "slower than the chart shows", km: "km/h" },
    el: { chDate:"Ημερομηνία",chTrack:"Πίστα",chCity:"Πόλη",chCountry:"Χώρα",chLen:"Μήκος",chDir:"Κατεύθυνση",chCorners:"Στροφές",chCornV:"κύριες στροφές",chType:"Τύπος",chKart:"Kart",chEvent:"Εκδήλωση",chCond:"Συνθήκες",chTemp:"Θερμ. πίστας",chNotes:"Σημείωση", theoSub:"{x} s ({y}%) χάνονται", cons:"Σταθερότητα", consSub:"καλύτεροι 5 γύροι έναντι καλύτερου · μεταβολή μεταξύ γύρων {x}%", clean:"καθαροί", total:"σύνολο", cleanSub:"εξαιρούνται οι αργοί γύροι", cmpT:"Σύγκριση με", fastTag:"ταχύτερος", deT:"Διαφορά χρόνου έναντι γύρου σύγκρισης (s) · κάτω από 0 κερδίζετε, πάνω από 0 χάνετε", vsLap:"σε σχέση με τον γύρο", trT:"Τάση χρόνων γύρου", trLeg:"χρυσή τελεία: ταχύτερος γύρος · διακεκομμένη: μέσος όρος", avgS:"Μ.Ο.", ggT:"G-G / πρόσφυση", gLatAx:"Πλάγια G", gLonAx:"Διαμήκης G", pLat:"Μέγ. πλάγια", pBrk:"Μέγ. πέδηση", tkT:"Βασικά συμπεράσματα", tk1:"Μεγαλύτερο κέρδος", tk1v:"{c}: +{x} s κατά μέσο όρο", tk1s:"Η στροφή όπου χάνετε τον περισσότερο χρόνο σε σχέση με το δικό σας καλύτερο.", tk2:"Πιο σταθερός", tk2s:"Μικρότερη διασπορά μεταξύ γύρων: ±{x} s.", tk3:"Καλύτερη σειρά", tk3v:"Γύροι {a}–{b} εντός {x} s", tk3s:"Οι δυνατότεροι διαδοχικοί γύροι της συνεδρίας.", hiT:"Ιστορικό πίστας", hiPb:"προσωπικό ρεκόρ", hiFirst:"πρώτη επίσκεψη. Η επόμενη επίσκεψη θα συγκριθεί εδώ.", hiNew:"νέο προσωπικό ρεκόρ σε αυτή τη συνεδρία.", hiVs:"αυτή η συνεδρία: {x} s έναντι του ρεκόρ.", hiNext:"επόμενη επίσκεψη…", an: "Ανάλυση", sec: "Τομείς", secN: "Οι τομείς είναι τρία ίσα τμήματα του γύρου (δεν υπάρχουν γραμμές χρονομέτρησης), άρα ενδεικτικοί. Μωβ = καλύτερος τομέας.", cor: "Στροφές", corSub: "Επιλεγμένος γύρος σε σχέση με τον ταχύτερο", corN: "Υπολογισμός από GPS: διαφορές λίγων εκατοστών είναι θόρυβος μέτρησης.", lp: "Γύρος", tm: "Χρόνος", theo: "Θεωρητικά καλύτερος", entry: "Είσοδος", minv: "Ελάχ.", exit: "Έξοδος", plat: "Μέγ. πλάγια G", gap: "Διαφορά (s)", crn: "Σ", peakBr: "μέγ. πέδηση", vsFast: "ταχύτερος γύρος", fastShort: "Ταχύτερος", title: "Δεδομένα αγώνων", intro: "Κάθε συνεδρία γύρο προς γύρο: ιδανική γραμμή, ταχύτητα και ο ταχύτερος γύρος. Επιλέξτε μια συνεδρία και ακολουθήστε τον γύρο.", sessions: "Συνεδρίες", laps: "Ολοκληρωμένοι γύροι", circuits: "Πίστες", top: "Μέγιστη ταχύτητα", latest: "Τελευταία συνεδρία", chosen: "Συνεδρία", fastest: "Ταχύτερος γύρος", lapWord: "Γύρος", avg: "Μέσος γύρος", avgSub: "χωρίς αργούς γύρους", count: "Γύροι", countSub: "σε αυτή τη συνεδρία", topSub: "υψηλότερη μέτρηση", straight: "Ευθεία", bend: "Στροφή", brake: "Φρένα", speed: "Ταχύτητα", vs: "σε σχέση με τον ταχύτερο", g: "Δυνάμεις G", lat: "πλάγια", lon: "διαμήκης", spChart: "Ταχύτητα στον γύρο · κάντε κλικ ή σύρετε για να μεταβείτε", lapChart: "Όλοι οι χρόνοι γύρου · κάντε κλικ σε έναν γύρο", note: "Μετρήσεις με GPS. Οι δυνάμεις G υπολογίζονται από την ιδανική γραμμή και την ταχύτητα.", onboard: "Onboard", watch: "Δες το onboard", sortLap: "Σειρά", sortFast: "Ταχύτεροι πρώτα", all: "Όλες οι συνεδρίες", ride: "Δες τον γύρο →", toTop: "Επάνω", rounds: "γύροι", fl: "Ταχύτερος γύρος", fastBadge: "Ταχύτερος γύρος", play: "Αναπαραγωγή", pause: "Παύση", prev: "Προηγούμενος γύρος", next: "Επόμενος γύρος", empty: "Δεν υπάρχουν ακόμη συνεδρίες.", err: "Δεν ήταν δυνατή η φόρτωση των δεδομένων.", loading: "Φόρτωση…", slow: "πιο αργός από όσο δείχνει το γράφημα", km: "χλμ/ώρα" }
  };
  var X0 = window.RD_TX || {}, T = Object.assign({}, TX.en, X0.en, TX[LANG], X0[LANG]), DATEL = { nl: "nl-NL", en: "en-GB", el: "el-GR" }[LANG] || "en-GB";
  var COL = { straight: "#eaf0ff", bend: "#3b7bff", brake: "#ff6a3d", best: "#f5c542", pur: "#b58cff" };

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var fmtT = function (s) { if (!isFinite(s)) return "–"; var m = Math.floor(s / 60), r = s - m * 60; return m ? m + ":" + (r < 10 ? "0" : "") + r.toFixed(3) : r.toFixed(3); };
  function csv(t) { var r = [], w = [], c = "", q = 0, i, h; for (i = 0; i < t.length; i++) { h = t[i]; if (q) { if (h == '"' && t[i + 1] == '"') { c += '"'; i++; } else if (h == '"') q = 0; else c += h; } else if (h == '"') q = 1; else if (h == ",") { w.push(c); c = ""; } else if (h == "\n") { w.push(c); r.push(w); w = []; c = ""; } else if (h != "\r") c += h; } w.push(c); r.push(w); return r; }
  function iso(d) { d = String(d || "").trim(); var m = d.match(/^(\d{1,2})[\/.](\d{1,2})[\/.](\d{4})$/); if (!m) return d.slice(0, 10); var a = +m[1], b = +m[2]; if (b > 12 && a <= 12) { var x = a; a = b; b = x; } return m[3] + "-" + String(b).padStart(2, "0") + "-" + String(a).padStart(2, "0"); }
  function fmtDate(d) { var t = new Date(d + "T12:00:00"); return isNaN(t) ? d : t.toLocaleDateString(DATEL, { day: "numeric", month: "long", year: "numeric" }); }
  function getJSON(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }); }

  // ---------- header/footer wiring
  document.querySelectorAll("[data-mail]").forEach(function (a) { a.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Sponsorship enquiry - Andreas Lazaridis"); });
  document.querySelectorAll("[data-k]").forEach(function (a) { a.href = LINKS[a.dataset.k]; a.target = "_blank"; a.rel = "noopener"; });

  // ---------- state
  var S = { csel: -1, z: [0, 1], vs: null, cmp: 0, cs: null, list: [], meta: {}, cur: null, data: null, laps: [], sel: 0, best: 0, tc: 0, playing: true, rate: 1, sort: "lap", vmax: 100, bounds: null, latestId: null };
  var raf = 0, lastTs = 0;

  // ---------- decode one lap into arrays and derived G-forces / segment types
  function decode(l, u) {
    if (l._d) return l._d;
    var P = l.p, n = P.length / 4, x = new Float32Array(n), y = new Float32Array(n), v = new Float32Array(n), t = new Float32Array(n), i;
    for (i = 0; i < n; i++) { x[i] = P[4 * i] / u.xy; y[i] = -P[4 * i + 1] / u.xy; v[i] = P[4 * i + 2] / u.v; t[i] = P[4 * i + 3] / u.t; }
    var gl = new Float32Array(n), gt = new Float32Array(n), th = new Float32Array(n);
    for (i = 1; i < n - 1; i++) th[i] = Math.atan2(y[i + 1] - y[i - 1], x[i + 1] - x[i - 1]);
    th[0] = th[1]; th[n - 1] = th[n - 2];
    for (i = 1; i < n - 1; i++) {
      var dt = Math.max(t[i + 1] - t[i - 1], 1e-3), dth = th[i + 1] - th[i - 1];
      while (dth > Math.PI) dth -= 2 * Math.PI; while (dth < -Math.PI) dth += 2 * Math.PI;
      gl[i] = (v[i + 1] - v[i - 1]) / 3.6 / dt / 9.81;
      gt[i] = (v[i] / 3.6) * (dth / dt) / 9.81;
    }
    var sm = function (a) { for (var k = 0; k < 3; k++) { var b = new Float32Array(a.length); for (var j = 0; j < a.length; j++) { var s = 0, c = 0; for (var d = -3; d <= 3; d++) { var q = j + d; if (q >= 0 && q < a.length) { s += a[q]; c++; } } b[j] = s / c; } a = b; } return a; };
    gl = sm(gl); gt = sm(gt);
    var type = new Uint8Array(n);
    for (i = 0; i < n; i++) type[i] = gl[i] < -0.12 ? 2 : Math.abs(gt[i]) > 0.33 ? 1 : 0;
    return (l._d = { x: x, y: y, v: v, t: t, gl: gl, gt: gt, type: type, n: n });
  }

  // ---------- corners (found on the fastest lap, same index windows on every lap) and three equal-distance sectors
  function findCorners(q) { // one corner per peak of the racing line's turning rate; neighbours turning the same way without a clear easing-off between them are merged
    var n = q.n, v = q.v, i, k, ad = function (a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
    var sm = function (a) { var b = new Float32Array(n); for (var r = 0; r < 2; r++) { for (i = 0; i < n; i++) b[i] = (a[Math.max(0, i - 1)] + a[i] + a[Math.min(n - 1, i + 1)]) / 3; a = Float32Array.from(b); } return a; };
    var sx = sm(q.x), sy = sm(q.y), th = new Float32Array(n), tr = new Float32Array(n);
    for (i = 1; i < n - 1; i++) th[i] = Math.atan2(sy[i + 1] - sy[i - 1], sx[i + 1] - sx[i - 1]);
    th[0] = th[1]; th[n - 1] = th[n - 2];
    for (i = 0; i < n; i++) tr[i] = ad(th[Math.min(n - 1, i + 2)] - th[Math.max(0, i - 2)]);
    var pk = [];
    for (i = 2; i < n - 2; i++) { var a = Math.abs(tr[i]); if (a >= 0.48 && a >= Math.abs(tr[i - 1]) && a > Math.abs(tr[i + 1]) && a >= Math.abs(tr[i - 2]) && a >= Math.abs(tr[i + 2])) pk.push(i); }
    var out = [];
    pk.forEach(function (p) {
      var last = out[out.length - 1];
      if (last && Math.sign(tr[last.p]) === Math.sign(tr[p])) {
        var dip = 1e9, di = last.p; for (k = last.p; k <= p; k++) { var d = Math.sign(tr[p]) * tr[k]; if (d < dip) { dip = d; di = k; } }
        if (p - last.p < 7 || dip > 0.9 * Math.min(Math.abs(tr[last.p]), Math.abs(tr[p]))) { if (Math.abs(tr[p]) > Math.abs(tr[last.p])) last.p = p; return; }
      }
      out.push({ p: p });
    });
    return out.map(function (o, j) {
      var c = Math.max(0, o.p - 4); for (k = c; k <= Math.min(n - 1, o.p + 4); k++) if (v[k] < v[c]) c = k;
      var lo = Math.max(j ? out[j - 1].p + 1 : 0, o.p - 9), hi = Math.min(j < out.length - 1 ? out[j + 1].p - 1 : n - 1, o.p + 9), e = lo, x = c;
      for (k = lo; k <= c; k++) if (v[k] >= v[e]) e = k;
      for (k = c; k <= hi; k++) if (v[k] >= v[x]) x = k;
      return { e: e, c: c, x: x, pr: 0 };
    });
  }
  function sectorTimes(l, u) {
    var q = decode(l, u), n = q.n, b1 = Math.round((n - 1) / 3), b2 = Math.round(2 * (n - 1) / 3), t0 = q.t[0];
    return [q.t[b1] - t0, q.t[b2] - q.t[b1], l.t - (q.t[b2] - t0)];
  }
  function cornerStats(l, u, cr) {
    var q = decode(l, u), mn = 1e9, pl = 0, k, drop = q.v[cr.e] - q.v[cr.c];
    for (k = cr.e; k <= cr.x; k++) { mn = Math.min(mn, q.v[k]); pl = Math.max(pl, Math.abs(q.gt[k])); }
    // braking distance = distance over which the speed falls from the entry peak to the slowest point (no brake sensor: lifting and braking are not told apart); only when the drop is clearly above noise
    return { entry: q.v[cr.e], min: mn, exit: q.v[cr.x], lat: pl, time: q.t[cr.x] - q.t[cr.e], brk: drop >= 5 ? (cr.c - cr.e) * l.d / (q.n - 1) : null };
  }

  // ---------- onboard video (optional "video" column in the Sessions tab: YouTube link or id; "video_start" in seconds)
  function ytId(v) { v = String(v || "").trim(); var m = v.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : /^[\w-]{11}$/.test(v) ? v : ""; }
  // The player is controlled through the YouTube iframe API (postMessage): seek, play/pause and the current time.
  var VP = { win: null, t: 0, at: 0, state: -1, seen: false, timer: 0, failed: false };
  var fmtM = function (s) { s = Math.max(0, s); var m = Math.floor(s / 60), r = Math.round(s - m * 60); if (r === 60) { m++; r = 0; } return m + ":" + (r < 10 ? "0" : "") + r; };
  var parseM = function (v) { v = String(v || "").trim(); var m = v.match(/^(\d+):(\d{1,2}(?:\.\d+)?)$/); if (m) return +m[1] * 60 + +m[2]; return /^\d+(\.\d+)?$/.test(v) ? +v : NaN; };
  var vNow = function () { return VP.state === 1 ? VP.t + (performance.now() - VP.at) / 1000 : VP.t; };
  function vcmd(f, args) { if (VP.win) VP.win.postMessage(JSON.stringify({ event: "command", func: f, args: args || [] }), "*"); }
  window.addEventListener("message", function (e) {
    if (String(e.origin).indexOf("youtube") < 0) return;
    var d; try { d = typeof e.data === "string" ? JSON.parse(e.data) : e.data; } catch (_) { return; }
    if (!d || (d.event !== "infoDelivery" && d.event !== "initialDelivery" && d.event !== "onReady") || !d.info) return;
    if (d.info.currentTime != null) { VP.t = d.info.currentTime; VP.at = performance.now(); VP.seen = true; }
    if (d.info.playerState != null) VP.state = d.info.playerState;
    vStatus();
  });
  // lap number -> video time at which that lap starts. Source: "video_sync" in the Sessions tab ("9=5:12") or the calibration saved in this browser.
  function loadAnchor(s) {
    S.vs = null; var m = String(s.vsync || "").match(/(\d+)\s*=\s*([\d:.]+)/);
    if (m && isFinite(parseM(m[2]))) S.vs = { n: +m[1], t: parseM(m[2]), src: "sheet" };
    try { var sv = JSON.parse(localStorage.getItem("rdvs:" + s.id) || "null"); if (sv && isFinite(sv.t)) S.vs = { n: sv.n, t: sv.t, src: "saved" }; } catch (_) {}
  }
  function cumStart(i) { var a = 0; for (var k = 0; k < i; k++) a += S.laps[k].t; return a; }
  function lapIdxByNo(n) { for (var i = 0; i < S.laps.length; i++) if (S.laps[i].n === n) return i; return -1; }
  function vStartFor(i) { if (!S.vs) return null; var a = lapIdxByNo(S.vs.n); return a < 0 ? null : S.vs.t + cumStart(i) - cumStart(a); }
  function vSeek(force) { var t = vStartFor(S.sel); if (t == null || !VP.seen) return; t += S.tc; if (force || Math.abs(vNow() - t) > .5) vcmd("seekTo", [Math.max(0, t), true]); }
  function vStatus() {
    var el = $("rdVSt"); if (!el || $("rdVid").hidden) return;
    var t = vStartFor(S.sel), msg;
    if (S.vs == null || t == null) msg = T.vNoSync; else if (VP.failed) msg = T.vNoApi; else if (!VP.seen) msg = T.vWait; else msg = T.vSync.replace("{l}", S.laps[S.sel].n).replace("{t}", fmtM(t));
    el.textContent = msg; el.className = "rd-vst" + (S.vs && t != null && VP.seen && !VP.failed ? " ok" : "");
    $("rdVLap").textContent = T.vLap.replace("{n}", S.laps[S.sel].n);
    var mk = $("rdVMark"); if (mk) mk.disabled = !VP.seen;
  }
  function renderVideo(s) {
    var id = ytId(s.video), box = $("rdVbox"), card = $("rdVid");
    VP.win = null; VP.t = 0; VP.state = -1; VP.seen = false; VP.failed = false; clearInterval(VP.timer);
    if (!id) { card.hidden = true; box.innerHTML = ""; return; }
    loadAnchor(s);
    box.innerHTML = "<button type='button' class='rd-vplay' aria-label='" + esc(T.watch) + "'><img src='https://i.ytimg.com/vi/" + id + "/hqdefault.jpg' alt='' loading='lazy'><span>▶ " + esc(T.watch) + "</span></button>";
    box.firstChild.onclick = function () {
      var vt = vStartFor(S.sel), st = vt != null ? Math.max(0, Math.floor(vt + S.tc)) : (parseInt(s.vstart, 10) > 0 ? parseInt(s.vstart, 10) : 0);
      box.innerHTML = "<iframe src='https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0&enablejsapi=1&origin=" + encodeURIComponent(location.origin) + (st ? "&start=" + st : "") + "' title='" + esc(s.title) + "' allow='accelerometer; autoplay; encrypted-media; picture-in-picture' allowfullscreen referrerpolicy='strict-origin-when-cross-origin'></iframe>";
      var fr = box.firstChild, tries = 0; fr.onload = function () { VP.win = fr.contentWindow; clearInterval(VP.timer); VP.timer = setInterval(function () { if (VP.seen) { clearInterval(VP.timer); return; } if (++tries > 12) { VP.failed = true; clearInterval(VP.timer); vStatus(); return; } if (VP.win) VP.win.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*"); }, 700); };
      vStatus();
    };
    card.hidden = false; renderVCal(); vStatus();
  }
  function renderVCal() {
    var lapOpts = S.laps.map(function (l, i) { return "<option value='" + i + "'" + (i === S.sel ? " selected" : "") + ">" + esc(T.vLapL + " " + l.n) + "</option>"; }).join("");
    $("rdVCal").innerHTML = "<p class='rd-tn'>" + esc(T.vCalHelp) + "</p><div class='rd-vrow'><button type='button' id='rdVMark' class='rd-b' disabled>" + esc(T.vMark) + "</button></div>" +
      "<div class='rd-vrow'><label>" + esc(T.vLapL) + "<select id='rdVLapSel'>" + lapOpts + "</select></label><label>" + esc(T.vTimeL) + "<input id='rdVTime' inputmode='numeric' placeholder='5:12' value='" + (S.vs ? fmtM(S.vs.t) : "") + "'></label><button type='button' id='rdVSave' class='rd-b'>" + esc(T.vSet) + "</button><button type='button' id='rdVReset' class='rd-b'>" + esc(T.vReset) + "</button></div><p class='rd-tn'>" + esc(T.vAssume) + "</p>";
    var save = function (lapIdx, t) { if (!isFinite(t)) return; S.vs = { n: S.laps[lapIdx].n, t: t, src: "saved" }; try { localStorage.setItem("rdvs:" + S.cur.id, JSON.stringify({ n: S.vs.n, t: t })); } catch (_) {} renderVCal(); vStatus(); vSeek(true); };
    $("rdVMark").onclick = function () { save(S.sel, vNow() - S.tc); };
    $("rdVSave").onclick = function () { var li = +$("rdVLapSel").value, t = parseM($("rdVTime").value); if (isFinite(t)) save(li, t); };
    $("rdVReset").onclick = function () { try { localStorage.removeItem("rdvs:" + S.cur.id); } catch (_) {} loadAnchor(S.cur); renderVCal(); vStatus(); };
    $("rdVLapSel").onchange = function () { var a = vStartFor(+this.value); if (a != null) $("rdVTime").value = fmtM(a); };
  }

  // ---------- loading
  function loadList() {
    var idx = getJSON(DATA + "index.json").catch(function () { return []; });
    var sheet = SESSIONS_CSV ? fetch(SESSIONS_CSV).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(csv).catch(function () { return null; }) : Promise.resolve(null);
    return Promise.all([idx, sheet]).then(function (res) {
      var idxList = res[0], rows = res[1], meta = {};
      idxList.forEach(function (m) { meta[m.id] = m; });
      var list = [];
      if (rows && rows.length > 1) {
        var hd = rows[0].map(function (h) { return h.trim().toLowerCase(); }), ix = function (n) { return hd.indexOf(n); };
        rows.slice(1).forEach(function (r) {
          var g = function (n) { return ix(n) < 0 ? "" : (r[ix(n)] || "").trim(); }, X = {}; hd.forEach(function (h, i) { X[h] = (r[i] || "").trim(); });
          var file = g("file").replace(/\.json$/i, "").replace(/^.*\//, "");
          if (!file || /^(no|nee|0|false|n)$/i.test(g("show"))) return;
          var m = meta[file] || {};
          list.push({ x: X, id: file, date: iso(g("date")) || m.date || "", title: g("title_" + LANG) || g("title") || m.title || file, track: g("track") || m.track || "", country: g("country"), type: g("type"), notes: g("notes"), city: g("city"), kart: g("kart"), event: g("event"), cond: g("conditions"), temp: g("track_temp"), dir: g("direction"), video: g("video"), vstart: g("video_start"), vsync: g("video_sync"), fastest: m.fastest, laps: m.laps, top: m.top, avg: m.avg, len: m.len, layout: g("layout") || g("config"), o: m.o });
        });
      } else {
        idxList.forEach(function (m) { list.push({ id: m.id, date: m.date, title: m.title || m.track, track: m.track, fastest: m.fastest, laps: m.laps, top: m.top, o: m.o }); });
      }
      list.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
      S.list = list;
      return list;
    });
  }

  function renderHero() {
    var l = S.list, tracks = {}, laps = 0, top = 0;
    l.forEach(function (s) { tracks[(s.track || s.id).toLowerCase()] = 1; laps += s.laps || 0; top = Math.max(top, s.top || 0); });
    var st = [[l.length, T.sessions], [laps, T.laps], [Object.keys(tracks).length, T.circuits], [top ? Math.round(top * 10) / 10 + "<small>" + T.km + "</small>" : "–", T.top]];
    $("rdStats").innerHTML = st.map(function (x) { return "<div><b>" + x[0] + "</b><span>" + esc(x[1]) + "</span></div>"; }).join("");
  }

  function selectSession(id, scroll) {
    var s = S.list.filter(function (x) { return x.id === id; })[0]; if (!s) return;
    S.cur = s; $("rdTitle").textContent = (id === S.latestId ? T.latest : T.chosen) + ": " + s.title;
    $("rdDash").classList.add("loading");
    getJSON(DATA + id + ".json").then(function (d) {
      s.x = s.x || {}; // conditions stored in the session file fill gaps left in the Sessions tab (the sheet wins; "N/A" values are ignored)
      [["weather", "weather"], ["air_temp", "air_temp"], ["track_temp", "track_temp"], ["track_condition", "track_condition"], ["wind", "wind_speed"]].forEach(function (m) { var val = d[m[1]]; if (!s.x[m[0]] && val && !/^n\/a/i.test(String(val))) s.x[m[0]] = String(val); });
      S.data = d; S.laps = d.laps; S.best = d.best; S.sel = d.best; S.cmp = d.best; S.z = [0, 1]; S.csel = -1; S.tc = 0;
      var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, vmax = 0;
      d.laps.forEach(function (l) { var q = decode(l, d.u); for (var i = 0; i < q.n; i++) { vmax = Math.max(vmax, q.v[i]); } });
      var b = decode(d.laps[d.best], d.u);
      for (var i = 0; i < b.n; i++) { minX = Math.min(minX, b.x[i]); maxX = Math.max(maxX, b.x[i]); minY = Math.min(minY, b.y[i]); maxY = Math.max(maxY, b.y[i]); }
      S.bounds = [minX, minY, maxX, maxY]; S.vmax = Math.ceil(vmax / 20) * 20 + 0;
      s.fastest = d.laps[d.best].t; s.laps = d.laps.length; s.top = d.top;
      buildDash(); setLap(d.best, true); renderVideo(s);
      $("rdDash").classList.remove("loading");
      renderCards();
      if (scroll) $("rdDash").scrollIntoView({ behavior: "smooth", block: "start" });
    }).catch(function () { $("rdDash").classList.remove("loading"); $("rdDash").classList.add("failed"); $("rdErr").textContent = T.err; });
  }

  // one set of definitions for every widget: clean laps = within 8% of the fastest lap
  function computeStats() {
    var d = S.data, laps = d.laps, best = laps[d.best].t, ci = [], secs = [], mins = [1e9, 1e9, 1e9], k;
    laps.forEach(function (l, i) { if (isFinite(l.t) && l.t <= best * 1.08) { ci.push(i); var st = sectorTimes(l, d.u); secs.push(st); for (k = 0; k < 3; k++) mins[k] = Math.min(mins[k], st[k]); } });
    var ts = ci.map(function (i) { return laps[i].t; }), sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); }, mean = sum(ts) / ts.length;
    var sorted = ts.slice().sort(function (a, b) { return a - b; }), n5 = sorted.slice(0, 5), mid = sorted.length >> 1;
    var sd = Math.sqrt(sum(ts.map(function (x) { return (x - mean) * (x - mean); })) / ts.length), ds = 0, dn = 0;
    for (k = 1; k < ci.length; k++) if (ci[k] === ci[k - 1] + 1) { ds += Math.abs(laps[ci[k]].t - laps[ci[k - 1]].t); dn++; }
    S.cs = { idx: ci, sec: secs, mins: mins };
    return (S.st = { idx: ci, ts: ts, mean: mean, median: sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2, sd: sd, b5: sum(n5) / n5.length, theo: mins[0] + mins[1] + mins[2], l2l: dn ? ds / dn / mean * 100 : 0 });
  }

  // ---------- dashboard markup (once per session)
  function buildDash() {
    var d = S.data, laps = d.laps, best = laps[d.best].t;
    S.corners = findCorners(decode(laps[d.best], d.u));
    var st = computeStats(), ci = st.idx, theo = st.theo, left = best - theo;
    var tile = function (k, tag, val, sub, tip) { return "<div class='sb'><span class='k'>" + esc(k) + "<button type='button' class='info' data-tip='" + esc(tip) + "' aria-label='" + esc(k) + "'>?</button></span><b>" + val + "</b><span class='s'>" + esc(sub) + "</span><span class='tg " + tag + "'>" + esc(tag === "m" ? T.tgM : tag === "g" ? T.tgG : T.tgC) + "</span></div>"; };
    $("rdTiles").innerHTML = [
      tile(T.fastest, "m", "<span class='gd'>" + fmtT(best) + "</span>", T.lapWord + " " + laps[d.best].n, T.tipFast),
      tile(T.kpiTheo, "c", fmtT(theo), left > 0.0005 ? T.theoSub2.replace("{x}", left.toFixed(2)).replace("{y}", (left / best * 100).toFixed(2)) : "–", T.tipTheo),
      tile(T.avg, "c", fmtT(st.mean), T.avgSub, T.tipAvg),
      tile(T.kpiBest5, "c", fmtT(st.b5), T.b5Sub.replace("{p}", ((st.b5 - best) / best * 100).toFixed(2)), T.tipB5),
      tile(T.kpiCons, "c", "±" + st.sd.toFixed(2) + " <small>s</small>", T.consSub.replace("{p}", (st.sd / st.mean * 100).toFixed(2)).replace("{l}", st.l2l.toFixed(2)), T.tipCons),
      tile(T.kpiTop, "g", d.top + " <small>" + T.km + "</small>", T.topSub, T.tipTop)
    ].join("");
    $("rdSub").innerHTML = "<span>" + esc(T.cleanOf.replace("{a}", ci.length).replace("{b}", laps.length)) + "<button type='button' class='info' data-tip='" + esc(T.tipClean) + "' aria-label='" + esc(T.tipClean) + "'>?</button></span><span class='lg'>" + esc(T.legend) + ": <i class='tg m'>" + esc(T.tgM) + "</i><i class='tg g'>" + esc(T.tgG) + "</i><i class='tg c'>" + esc(T.tgC) + "</i></span>";
    fillSelects();
    renderChips(); renderTakeaways(); renderHistory();
    // map
    var bb = S.bounds, pad = 22, w = bb[2] - bb[0] + 2 * pad, h = bb[3] - bb[1] + 2 * pad;
    var svg = $("rdMap"); svg.setAttribute("viewBox", [bb[0] - pad, bb[1] - pad, w, h].join(" "));
    var sc = Math.max(w, h) / 420;
    svg.dataset.sc = sc;
    svg.innerHTML = "<g id='rdMapLines'></g><g id='rdSF'></g><g id='rdCorn' class='rd-corn'></g><circle id='rdDot' r='" + 6 * sc + "' fill='" + COL.straight + "' stroke='#fff' stroke-width='" + 2 * sc + "'/>";
    renderTower(); renderAnalysis();
  }

  function drawMap() {
    var q = decode(S.laps[S.sel], S.data.u), sc = +$("rdMap").dataset.sc, out = "", i, start = 0;
    var pts = function (a, b) { var s = []; for (var k = a; k <= b; k++) s.push(q.x[k].toFixed(1) + "," + q.y[k].toFixed(1)); return s.join(" "); };
    var all = pts(0, q.n - 1);
    out += "<polyline points='" + all + " " + q.x[0].toFixed(1) + "," + q.y[0].toFixed(1) + "' fill='none' stroke='#1b2030' stroke-width='" + 15 * sc + "' stroke-linecap='round' stroke-linejoin='round'/>";
    for (i = 1; i <= q.n; i++) {
      if (i === q.n || q.type[i] !== q.type[start]) {
        var e = Math.min(i, q.n - 1), c = [COL.straight, COL.bend, COL.brake][q.type[start]];
        out += "<polyline points='" + pts(start, e) + "' fill='none' stroke='" + c + "' stroke-width='" + 4.2 * sc + "' stroke-linecap='round' stroke-linejoin='round' style='filter:drop-shadow(0 0 " + 3 * sc + "px " + c + ")'/>";
        start = i;
      }
    }
    $("rdMapLines").innerHTML = out;
    var cx = 0, cy = 0; for (i = 0; i < q.n; i++) { cx += q.x[i]; cy += q.y[i]; } cx /= q.n; cy /= q.n;
    $("rdCorn").innerHTML = (S.corners || []).map(function (cr, k) {
      var px = q.x[cr.c], py = q.y[cr.c], dx = px - cx, dy = py - cy, L2 = Math.hypot(dx, dy) || 1, tx = px + dx / L2 * 19 * sc, ty = py + dy / L2 * 19 * sc;
      return "<g data-c='" + k + "' class='cm" + (k === S.csel ? " on" : "") + "' tabindex='0' role='button' aria-label='" + esc(T.crn + (k + 1)) + "'><circle cx='" + tx.toFixed(1) + "' cy='" + ty.toFixed(1) + "' r='" + 10 * sc + "'/><text x='" + tx.toFixed(1) + "' y='" + (ty + 3.8 * sc).toFixed(1) + "' font-size='" + 11 * sc + "' text-anchor='middle'>" + T.crn + (k + 1) + "</text></g>";
    }).join("");
    if (S.csel >= 0 && S.corners[S.csel]) { var cz = S.corners[S.csel], zp = []; for (i = cz.e; i <= cz.x; i++) zp.push(q.x[i].toFixed(1) + "," + q.y[i].toFixed(1)); $("rdMapLines").innerHTML += "<polyline points='" + zp.join(" ") + "' fill='none' stroke='" + COL.best + "' stroke-width='" + 8 * sc + "' stroke-linecap='round' stroke-linejoin='round' opacity='.45'/>"; }
    var dx = q.x[2] - q.x[0], dy = q.y[2] - q.y[0], L = Math.hypot(dx, dy) || 1, nx = -dy / L * 9 * sc, ny = dx / L * 9 * sc;
    $("rdSF").innerHTML = "<line x1='" + (q.x[0] - nx) + "' y1='" + (q.y[0] - ny) + "' x2='" + (q.x[0] + nx) + "' y2='" + (q.y[0] + ny) + "' stroke='#fff' stroke-width='" + 2.4 * sc + "'/>";
  }

  // zoom window shared by the speed and delta chart: S.z = [from, to] as fractions of the lap
  function zmap(n, ml, W, mr) { var a = S.z[0] * (n - 1), b = S.z[1] * (n - 1); return function (i) { return ml + (W - ml - mr) * (i - a) / (b - a); }; }
  function xAxis(ml, W, mr, H, dm) {
    var o = "", k; for (k = 0; k <= 4; k++) { var m = (S.z[0] + (S.z[1] - S.z[0]) * k / 4) * dm; o += "<text x='" + (ml + (W - ml - mr) * k / 4) + "' y='" + (H - 6) + "' text-anchor='" + (k === 0 ? "start" : k === 4 ? "end" : "middle") + "'>" + Math.round(m).toLocaleString(DATEL) + " m</text>"; }
    return o;
  }
  function drawSpeedChart() {
    var q = decode(S.laps[S.sel], S.data.u), b = decode(S.laps[S.cmp], S.data.u), W = 800, H = 210, ml = 34, mr = 8, mt = 10, mb = 22, n = q.n, vm = S.vmax;
    var X = zmap(n, ml, W, mr), Y = function (v) { return mt + (H - mt - mb) * (1 - v / vm); };
    var line = function (a) { var s = ""; for (var i = 0; i < n; i++) s += (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(a.v[i]).toFixed(1); return s; };
    var g = "", k;
    for (k = 0; k <= vm; k += 20) g += "<line x1='" + ml + "' x2='" + (W - mr) + "' y1='" + Y(k) + "' y2='" + Y(k) + "' stroke='#252a38' stroke-width='1'/><text x='" + (ml - 5) + "' y='" + (Y(k) + 3) + "' text-anchor='end'>" + k + "</text>";
    var area = line(q) + "L" + X(n - 1) + " " + Y(0) + "L" + X(0) + " " + Y(0) + "Z";
    var dm = S.laps[S.sel].d, bands = "", bs = -1;
    for (k = 0; k <= n; k++) { var br = k < n && q.type[k] === 2; if (br && bs < 0) bs = k; if (!br && bs >= 0) { bands += "<rect x='" + X(bs) + "' y='" + mt + "' width='" + Math.max(2, X(k - 1) - X(bs)) + "' height='" + (H - mt - mb) + "' fill='" + COL.brake + "' opacity='.16'/>"; bs = -1; } }
    var secs = "", cors = "", nn = n - 1;
    [1, 2].forEach(function (m) { var xx = X(Math.round(m * nn / 3)); secs += "<line x1='" + xx + "' x2='" + xx + "' y1='" + mt + "' y2='" + (H - mb) + "' stroke='#5a6178' stroke-dasharray='2 4'/>"; });
    [0, 1, 2].forEach(function (m) { secs += "<text x='" + (X(Math.round(m * nn / 3)) + 4) + "' y='" + (mt + 9) + "' fill='#8b92a8'>S" + (m + 1) + "</text>"; });
    (S.corners || []).forEach(function (cr, k) { cors += "<text class='cl' x='" + X(cr.c) + "' y='" + (Y(q.v[cr.c]) + 14) + "' text-anchor='middle'>" + T.crn + (k + 1) + "</text>"; });
    var sl = S.laps[S.sel], bl = S.laps[S.cmp];
    $("rdSpLeg").innerHTML = "<span><i style='background:" + COL.straight + "'></i>" + esc(T.lapWord + " " + sl.n) + "</span><span><i style='background:" + COL.pur + "'></i>" + esc((S.cmp === S.best ? T.vsFast + " (" : "") + T.lapWord + " " + bl.n + (S.cmp === S.best ? ")" : "")) + "</span><span><i style='background:" + COL.brake + ";opacity:.5'></i>" + esc(T.brake) + "</span>";
    $("rdSpChart").innerHTML = "<defs><linearGradient id='rdAr' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='" + COL.bend + "' stop-opacity='.45'/><stop offset='1' stop-color='" + COL.bend + "' stop-opacity='0'/></linearGradient><clipPath id='rdClip'><rect x='" + ml + "' y='0' width='" + (W - ml - mr) + "' height='" + H + "'/></clipPath></defs>" + g +
      "<g clip-path='url(#rdClip)'>" + bands + "<path d='" + area + "' fill='url(#rdAr)'/>" + "<path d='" + line(b) + "' fill='none' stroke='" + COL.pur + "' stroke-width='2' opacity='.95'/>" + secs + cors +
      "<path d='" + line(q) + "' fill='none' stroke='" + COL.straight + "' stroke-width='2'/></g>" +
      "<line id='rdPh' y1='" + mt + "' y2='" + (H - mb) + "' stroke='#e9ecf5' stroke-width='2'/><circle id='rdPhD' r='4.5' fill='" + COL.straight + "' stroke='#fff' stroke-width='1.5'/>" + xAxis(ml, W, mr, H, dm);
    $("rdSpChart").dataset.geo = [ml, W - mr, mt, H - mb, W, H].join(",");
  }
  function zoomBy(f, cf) { var w = S.z[1] - S.z[0], nw = Math.max(.08, Math.min(1, w * f)), pf = S.z[0] + w * cf, a = pf - nw * cf; a = Math.max(0, Math.min(1 - nw, a)); S.z = [a, a + nw]; redrawCharts(); }
  function panBy(dir) { var w = S.z[1] - S.z[0], a = Math.max(0, Math.min(1 - w, S.z[0] + dir * w * .3)); S.z = [a, a + w]; redrawCharts(); }
  function redrawCharts() { drawSpeedChart(); drawDelta(); update(); var zin = S.z[0] > 0 || S.z[1] < 1; $("rdZ0").disabled = !zin; $("rdZl").disabled = S.z[0] <= 0; $("rdZr").disabled = S.z[1] >= 1; $("rdZout").disabled = !zin; }

  // ---------- info chips, takeaways, track history
  function renderChips() {
    var c = S.cur, d = S.data, X = c.x || {}, place = [X.city, c.country].filter(Boolean).join(", ");
    var ch = [[T.chDate, c.date ? fmtDate(c.date) : ""], [T.chTrack, c.track], [X.city ? T.chCity : T.chCountry, place], [T.chLen, Math.round(d.laps[d.best].d).toLocaleString(DATEL) + " m"],
      [T.chCorners, S.corners.length ? S.corners.length + " " + T.chCornV : ""], [T.chType, c.type], [T.chEvent, c.event]];
    $("rdChips").innerHTML = ch.filter(function (x) { return x[1]; }).map(function (x) { return "<span><em>" + esc(x[0]) + "</em> " + esc(x[1]) + "</span>"; }).join("");
    var f = function (v) { return v ? "<b>" + esc(v) + "</b>" : "<b class='na'>" + esc(T.na) + "</b>"; };
    var grp = function (t, rows) { return "<div><h4>" + esc(t) + "</h4><dl>" + rows.map(function (r) { return "<dt>" + esc(r[0]) + "</dt><dd>" + f(r[1]) + "</dd>"; }).join("") + "</dl></div>"; };
    $("rdDetG").innerHTML = grp(T.sdKart, [[T.kCat, c.kart || X.category], [T.kEng, X.engine], [T.kNo, X.kart_no], [T.kChassis, X.chassis]]) +
      grp(T.sdEnv, [[T.cWeather, X.weather || c.cond], [T.cAir, X.air_temp], [T.cTrack, X.track_temp], [T.cCond, X.track_condition], [T.cWind, X.wind], [T.cDir, c.dir]]);
    renderNotes();
  }
  // conditions and notes: values from the Sessions tab (observations, kart_behaviour, incidents, notes); edits are kept in this browser
  var NOTE_KEYS = [["observations", "ncObs"], ["kart_behaviour", "ncKart"], ["incidents", "ncInc"], ["notes", "ncNotes"]];
  function renderNotes() {
    var c = S.cur, X = c.x || {}, ok = true, key = "rdnotes:" + c.id, saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch (_) { ok = false; }
    var f = function (v) { return v ? esc(v) : "<span class='na'>" + esc(T.na) + "</span>"; };
    var cond = [[T.cWeather, X.weather || c.cond], [T.cAir, X.air_temp], [T.cTrack, X.track_temp], [T.cCond, X.track_condition], [T.cWind, X.wind]];
    $("rdCondB").innerHTML = "<div class='rd-cond'>" + cond.map(function (r) { return "<span><em>" + esc(r[0]) + "</em> " + f(r[1]) + "</span>"; }).join("") + "</div><div class='rd-notes'>" +
      NOTE_KEYS.map(function (n) { return "<label><span>" + esc(T[n[1]]) + "</span><textarea data-n='" + n[0] + "' rows='3' placeholder='" + esc(T.na) + "'></textarea></label>"; }).join("") + "</div><p class='rd-tn' id='rdNoteSt'></p><div class='rd-vrow'><button type='button' class='rd-b' id='rdNoteReset'>" + esc(T.ncReset) + "</button></div>";
    var edited = false;
    $("rdCondB").querySelectorAll("textarea").forEach(function (ta) {
      var k = ta.dataset.n; ta.value = saved[k] != null ? saved[k] : (X[k] || ""); if (saved[k] != null) edited = true;
      ta.oninput = function () {
        var o = {}; $("rdCondB").querySelectorAll("textarea").forEach(function (t2) { if (t2.value !== (X[t2.dataset.n] || "")) o[t2.dataset.n] = t2.value; });
        try { if (Object.keys(o).length) localStorage.setItem(key, JSON.stringify(o)); else localStorage.removeItem(key); $("rdNoteSt").textContent = T.ncSaved; } catch (_) { $("rdNoteSt").textContent = T.ncNoStore; }
      };
    });
    $("rdNoteSt").textContent = ok ? (edited ? T.ncEdited + " · " : "") + T.ncSaved : T.ncNoStore;
    $("rdNoteReset").onclick = function () { try { localStorage.removeItem(key); } catch (_) {} renderNotes(); };
  }
  // insights come only from this session's data; with too few clean laps, or differences within GPS noise, nothing is concluded
  function renderTakeaways() {
    var d = S.data, laps = S.laps, cs = S.cs, st = S.st, out = [], k, j, rep = function (t, o) { Object.keys(o).forEach(function (x) { t = t.replace("{" + x + "}", o[x]); }); return t; };
    if (cs.idx.length < 3) { $("rdTkT").hidden = false; $("rdTk").hidden = false; $("rdTk").innerHTML = "<div class='rd-card'><p>" + esc(T.tkNone) + "</p></div>"; return; }
    var best = laps[S.best], first = laps[cs.idx[0]];
    if (S.corners.length) {
      var worst = -1, wv = NOISE, fast = -1, fv = 0;
      S.corners.forEach(function (cr, ki) {
        var tt = cs.idx.map(function (i) { return cornerStats(laps[i], d.u, cr).time; }), mn = Math.min.apply(null, tt), av = tt.reduce(function (a, x) { return a + (x - mn); }, 0) / tt.length;
        if (av > wv) { wv = av; worst = ki; }
        var mv = cornerStats(best, d.u, cr).min; if (mv > fv) { fv = mv; fast = ki; }
      });
      if (worst >= 0) out.push([T.tkLoss, rep(T.tkLossV, { c: T.crn + (worst + 1), x: wv.toFixed(2) }), T.tkLossS]);
      if (fast >= 0) out.push([T.tkFastC, rep(T.tkFastCV, { c: T.crn + (fast + 1), v: fv.toFixed(1), u: T.km }), T.tkFastCS]);
    }
    var gain = first.t - best.t;
    if (cs.idx[0] !== S.best && gain > NOISE) out.push([T.tkGain, rep(T.tkGainV, { x: gain.toFixed(2) }), rep(T.tkGainS, { a: first.n, b: best.n })]);
    var bs = 0, bsd = 1e9;
    for (k = 0; k < 3; k++) { var xs = cs.sec.map(function (r) { return r[k]; }), m = xs.reduce(function (a, x) { return a + x; }, 0) / xs.length, sd = Math.sqrt(xs.reduce(function (a, x) { return a + (x - m) * (x - m); }, 0) / xs.length); if (sd < bsd) { bsd = sd; bs = k; } }
    out.push([T.tk2, "S" + (bs + 1), T.tk2s.replace("{x}", bsd.toFixed(2))]);
    var bi = -1, br = 1e9;
    for (j = 0; j + 2 < cs.idx.length; j++) {
      if (cs.idx[j + 2] !== cs.idx[j] + 2) continue;
      var w3 = [0, 1, 2].map(function (o) { return laps[cs.idx[j + o]].t; }), r2 = Math.max.apply(null, w3) - Math.min.apply(null, w3);
      if (r2 < br) { br = r2; bi = j; }
    }
    if (bi >= 0) out.push([T.tk3, T.tk3v.replace("{a}", laps[cs.idx[bi]].n).replace("{b}", laps[cs.idx[bi + 2]].n).replace("{x}", br.toFixed(2)), T.tk3s]);
    var left = best.t - st.theo;
    out.push([T.tkTheo, rep(T.tkTheoV, { x: left.toFixed(2) }), left > NOISE ? T.tkTheoS : T.tkTheoN]);
    var bsec = sectorTimes(best, d.u), pot = -1, pv = NOISE;
    for (k = 0; k < 3; k++) { var gp = bsec[k] - cs.mins[k]; if (gp > pv) { pv = gp; pot = k; } }
    if (pot >= 0) out.push([T.tkPot, "S" + (pot + 1) + ": " + pv.toFixed(2) + " s", rep(T.tkPotS, { k: pot + 1, x: pv.toFixed(2) })]);
    $("rdTkT").hidden = $("rdTk").hidden = false;
    $("rdTk").innerHTML = out.map(function (x) { return "<div class='rd-card'><span class='k'>" + esc(x[0]) + "</span><b>" + esc(x[1]) + "</b><p>" + esc(x[2]) + "</p></div>"; }).join("");
  }
  // only sessions at the same track configuration are compared: same track name, same "layout" column and a lap length within 3%
  function sameConfig(a, b) {
    if ((a.track || "").toLowerCase() !== (b.track || "").toLowerCase() || (a.layout || "").toLowerCase() !== (b.layout || "").toLowerCase()) return false;
    var la = a.len, lb = b.len; return !la || !lb || Math.abs(la - lb) / lb <= .03;
  }
  function renderHistory() {
    var c = S.cur; c.len = S.data ? S.data.laps[S.data.best].d : c.len;
    var all = S.list.filter(function (x) { return x.fastest && (x.track || "").toLowerCase() === (c.track || "").toLowerCase(); });
    var v = all.filter(function (x) { return sameConfig(c, x); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }), other = all.length - v.length;
    if (!c.track || !v.length) { $("rdHiT").hidden = $("rdHi").hidden = true; return; }
    $("rdHiT").hidden = $("rdHi").hidden = false;
    var rep = function (t, o) { Object.keys(o).forEach(function (x) { t = t.replace("{" + x + "}", o[x]); }); return t; };
    var ci = v.indexOf(c), pb = v.reduce(function (a, x) { return x.fastest < a.fastest ? x : a; }, v[0]), prev = ci > 0 ? v[ci - 1] : null, first = v[0];
    var sg = function (x) { return (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(x).toFixed(3) + " s"; }, cl = function (x) { return Math.abs(x) < .0005 ? "" : x > 0 ? "sl" : "fa"; };
    var tile = function (k, val, sub, cls) { return "<div><span class='k'>" + esc(k) + "</span><b class='" + (cls || "") + "'>" + val + "</b><em>" + esc(sub) + "</em></div>"; };
    var tiles = tile(T.hiPb2, "<span class='gd'>" + fmtT(pb.fastest) + "</span>", fmtDate(pb.date) + (pb.id === c.id ? " · " + T.hiNewS : " · " + T.hiThis + " " + sg(c.fastest - pb.fastest))) +
      tile(T.hiVisits, v.length, v.length === 1 ? T.hiFirstS : T.hiSince + " " + fmtDate(first.date)) +
      (prev ? tile(T.hiPrev, fmtT(prev.fastest), fmtDate(prev.date)) + tile(T.hiImp, sg(c.fastest - prev.fastest), T.hiNeg, cl(c.fastest - prev.fastest)) : "") +
      (ci > 0 && first !== prev ? tile(T.hiImpFirst, sg(c.fastest - first.fastest), T.hiNeg, cl(c.fastest - first.fastest)) : "") +
      (prev && prev.avg && c.avg ? tile(T.hiAvg, fmtT(c.avg), T.hiVsPrev + " " + sg(c.avg - prev.avg), cl(c.avg - prev.avg)) : "");
    var chart = "";
    if (v.length > 1) {
      var W = 560, H = 210, ml = 56, mr = 30, mt = 14, mb = 30, vals = v.map(function (x) { return x.fastest; }).concat(v.filter(function (x) { return x.avg; }).map(function (x) { return x.avg; }));
      var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), pad = Math.max(.2, (hi - lo) * .12); lo -= pad; hi += pad;
      var X = function (k) { return ml + (W - ml - mr) * k / (v.length - 1); }, Y = function (t) { return mt + (H - mt - mb) * (1 - (t - lo) / (hi - lo)); }, g = "", k, run = Infinity, step = "", pts = "", av = "", dots = "";
      for (k = 0; k < 4; k++) { var tv = lo + (hi - lo) * k / 3; g += "<line x1='" + ml + "' x2='" + (W - mr) + "' y1='" + Y(tv) + "' y2='" + Y(tv) + "' stroke='#252a38'/><text x='" + (ml - 6) + "' y='" + (Y(tv) + 3) + "' text-anchor='end'>" + fmtT(tv) + "</text>"; }
      v.forEach(function (x, i) {
        run = Math.min(run, x.fastest); step += (i ? "L" + X(i) + " " + Y(run) : "M" + X(i) + " " + Y(run)); if (i) step += "";
        pts += X(i).toFixed(1) + "," + Y(x.fastest).toFixed(1) + " ";
        if (x.avg) av += (av ? "L" : "M") + X(i).toFixed(1) + " " + Y(x.avg).toFixed(1);
        dots += "<g data-id='" + esc(x.id) + "' class='hd" + (x.id === c.id ? " on" : "") + "' tabindex='0' role='button' aria-label='" + esc(fmtDate(x.date) + " " + fmtT(x.fastest)) + "'><rect x='" + (X(i) - 28) + "' y='" + mt + "' width='56' height='" + (H - mt) + "' fill='transparent'/><circle cx='" + X(i) + "' cy='" + Y(x.fastest) + "' r='" + (x.id === pb.id ? 6.5 : 5) + "' fill='" + (x.id === pb.id ? COL.best : COL.bend) + "'/><text x='" + X(i) + "' y='" + (H - 10) + "' text-anchor='middle'>" + esc(new Date(x.date + "T12:00:00").toLocaleDateString(DATEL, { month: "short", year: "2-digit" })) + "</text></g>";
      });
      chart = "<div class='rd-hic'><span class='k'>" + esc(T.hiChartT) + "</span><p class='rd-tn'><i style='background:" + COL.bend + "'></i>" + esc(T.hiLegFast) + " · <i style='background:" + COL.best + "'></i>" + esc(T.hiLegPb) + (av ? " · <i style='background:#8b92a8'></i>" + esc(T.hiLegAvg) : "") + " · " + esc(T.hiOpen) + "</p><svg class='rd-chart' viewBox='0 0 " + W + " " + H + "'>" + g +
        (av ? "<path d='" + av + "' fill='none' stroke='#8b92a8' stroke-dasharray='4 4'/>" : "") + "<path d='" + step + "' fill='none' stroke='" + COL.best + "' stroke-width='2' opacity='.85'/><polyline points='" + pts + "' fill='none' stroke='" + COL.bend + "' stroke-width='2'/>" + dots + "</svg></div>";
    }
    var note = other > 0 ? "<p class='rd-tn'>" + esc(rep(T.hiCfg, { n: other })) + "</p>" : "";
    $("rdHi").innerHTML = "<div class='rd-hit'>" + tiles + "</div>" + chart + "<div class='rd-hil'>" + v.slice().reverse().map(function (x) { return "<button type='button' data-id='" + esc(x.id) + "' class='" + (x.id === c.id ? "on " : "") + (x.id === pb.id ? "pb" : "") + "'><span>" + esc(fmtDate(x.date)) + "</span><b>" + fmtT(x.fastest) + "</b></button>"; }).join("") + "</div>" + note;
  }

  // ---------- delta chart: selected lap minus reference lap. Positive = slower than the reference (time lost), negative = faster (time gained).
  var NOISE = 0.03; // differences below this (s) are within GPS measurement noise
  function deltaSeries() { var q = decode(S.laps[S.sel], S.data.u), c = decode(S.laps[S.cmp], S.data.u), dl = [], i; for (i = 0; i < q.n; i++) dl[i] = (q.t[i] - q.t[0]) - (c.t[i] - c.t[0]); return dl; }
  function drawDelta() {
    var n = S.laps[S.sel]._d.n, W = 800, H = 110, ml = 34, mr = 8, mt = 10, mb = 22, i, m = 0, dl = deltaSeries();
    for (i = 0; i < n; i++) m = Math.max(m, Math.abs(dl[i]));
    var r = Math.max(.5, Math.ceil(m * 2) / 2), X = zmap(n, ml, W, mr), Y = function (v) { return mt + (H - mt - mb) * (1 - (v + r) / (2 * r)); }, g = "", p = "", y0 = Y(0);
    [-r, -r / 2, 0, r / 2, r].forEach(function (v) { g += "<line x1='" + ml + "' x2='" + (W - mr) + "' y1='" + Y(v) + "' y2='" + Y(v) + "' stroke='" + (v === 0 ? "#3a4157" : "#252a38") + "'/><text x='" + (ml - 5) + "' y='" + (Y(v) + 3) + "' text-anchor='end'>" + (v > 0 ? "+" : "") + v.toFixed(2) + "</text>"; });
    for (i = 0; i < n; i++) p += (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(dl[i]).toFixed(1);
    var area = p + "L" + X(n - 1) + " " + y0 + "L" + X(0) + " " + y0 + "Z", same = S.sel === S.cmp, hh = H - mt - mb;
    $("rdDeChart").innerHTML = "<defs><clipPath id='rdClipL'><rect x='" + ml + "' y='" + mt + "' width='" + (W - ml - mr) + "' height='" + (y0 - mt) + "'/></clipPath><clipPath id='rdClipG'><rect x='" + ml + "' y='" + y0 + "' width='" + (W - ml - mr) + "' height='" + (H - mb - y0 + 4) + "'/></clipPath></defs>" + g +
      (same ? "" : "<g clip-path='url(#rdClipL)'><path d='" + area + "' fill='" + COL.brake + "' opacity='.28'/><path d='" + p + "' fill='none' stroke='" + COL.brake + "' stroke-width='2'/></g><g clip-path='url(#rdClipG)'><path d='" + area + "' fill='#3ddc84' opacity='.25'/><path d='" + p + "' fill='none' stroke='#3ddc84' stroke-width='2'/></g>") +
      "<line id='rdDePh' y1='" + mt + "' y2='" + (H - mb) + "' stroke='#e9ecf5' stroke-width='2'/>" + xAxis(ml, W, mr, H, S.laps[S.sel].d);
    $("rdDeChart").dataset.geo = [ml, W - mr, mt, H - mb, W, H].join(",");
    // where was the most time gained / lost? (8% of the lap window)
    var w = Math.max(4, Math.round(.08 * (n - 1))), gi = -1, lo = 0, li = -1, hi = 0, dm = S.laps[S.sel].d, mm = function (k) { return Math.round(k / (n - 1) * dm); };
    for (i = 0; i + w < n; i++) { var ch = dl[i + w] - dl[i]; if (ch < lo) { lo = ch; gi = i; } if (ch > hi) { hi = ch; li = i; } }
    var parts = [];
    if (!same && lo < -NOISE) parts.push("<span class='fa'>" + esc(T.deGain) + ": " + mm(gi) + "–" + mm(gi + w) + " m (" + lo.toFixed(2) + " s)</span>");
    if (!same && hi > NOISE) parts.push("<span class='sl'>" + esc(T.deLoss) + ": " + mm(li) + "–" + mm(li + w) + " m (+" + hi.toFixed(2) + " s)</span>");
    $("rdDeInfo").innerHTML = same ? esc(T.sameLap) : parts.length ? parts.join(" · ") : esc(T.deNone);
    $("rdCw").classList.toggle("cmp", !same);
  }

  // ---------- lap comparison widget: reference lap vs comparison (= selected) lap
  function fillSelects() {
    var opt = function (sel) { return S.laps.map(function (l, i) { return "<option value='" + i + "'" + (i === sel ? " selected" : "") + ">" + esc(T.lapWord + " " + l.n + " · " + fmtT(l.t) + (i === S.best ? " (" + T.fastTag + ")" : "")) + "</option>"; }).join(""); };
    $("rdRef").innerHTML = opt(S.cmp); $("rdComp").innerHTML = opt(S.sel);
  }
  function renderCompare() {
    var d = S.data, a = S.laps[S.sel], r = S.laps[S.cmp], sa = sectorTimes(a, d.u), sr = sectorTimes(r, d.u), df = sa.map(function (x, k) { return x - sr[k]; }), tot = a.t - r.t;
    var sg = function (v) { return (v >= 0 ? "+" : "") + v.toFixed(3); }, cl = function (v) { return Math.abs(v) < 0.0005 ? "" : v > 0 ? "sl" : "fa"; };
    var bi = 0, wi = 0; df.forEach(function (v, k) { if (v < df[bi]) bi = k; if (v > df[wi]) wi = k; });
    var none = S.sel === S.cmp, cell = function (k, v, c, x) { return "<div><span class='k'>" + esc(k) + "</span><b class='" + c + "'>" + v + "</b>" + (x ? "<em>" + esc(x) + "</em>" : "") + "</div>"; };
    $("rdCwSum").innerHTML = cell(T.sumTotal, sg(tot) + " s", cl(tot), T.lapWord + " " + a.n + " − " + r.n) + [0, 1, 2].map(function (k) { return cell("S" + (k + 1), sg(df[k]), cl(df[k]), ""); }).join("") +
      cell(T.sumBest, none ? "–" : "S" + (bi + 1) + " " + sg(df[bi]), none ? "" : cl(df[bi]), "") + cell(T.sumWorst, none ? "–" : "S" + (wi + 1) + " " + sg(df[wi]), none ? "" : cl(df[wi]), "") +
      "<p class='rd-tn'>" + esc(none ? T.sameLap : T.sumNote) + "</p>";
  }
  // one function for every widget that follows the selection or the reference
  function refresh() { fillSelects(); drawSpeedChart(); drawDelta(); renderCompare(); renderAnalysis(); update(); vStatus(); }

  // ---------- sector, corner, trend and grip analysis
  function renderAnalysis() {
    var d = S.data, laps = S.laps, best = laps[S.best].t, cs = S.cs, mins = cs.mins, i, k;
    var th = "<tr><th>" + esc(T.lp) + "</th><th>S1</th><th>S2</th><th>S3</th><th>" + esc(T.tm) + "</th></tr>";
    var body = cs.idx.map(function (li, r) {
      return "<tr class='" + (li === S.sel ? "on" : "") + "' data-i='" + li + "'><td>" + esc(T.lapWord + " " + laps[li].n) + "</td>" + cs.sec[r].map(function (x, k2) { return "<td class='" + (Math.abs(x - mins[k2]) < 1e-6 ? "pu" : "") + "'>" + x.toFixed(3) + "</td>"; }).join("") + "<td class='" + (li === S.best ? "gd" : "") + "'>" + fmtT(laps[li].t) + "</td></tr>";
    }).join("");
    $("rdSec").innerHTML = th + body + "<tr class='sum'><td>" + esc(T.theo) + "</td><td class='pu'>" + mins[0].toFixed(3) + "</td><td class='pu'>" + mins[1].toFixed(3) + "</td><td class='pu'>" + mins[2].toFixed(3) + "</td><td>" + fmtT(mins[0] + mins[1] + mins[2]) + "</td></tr>";
    renderCorners(); renderMetrics();
    drawTrend(); drawGG();
  }
  // ---------- corners: table, clickable markers and detail panel. Gaps are against the reference lap; below the noise limit they are shown as "≈ 0".
  function cornerRows() {
    var d = S.data, sel = S.laps[S.sel], ref = S.laps[S.cmp];
    return (S.corners || []).map(function (cr, k) { var a = cornerStats(sel, d.u, cr), b = cornerStats(ref, d.u, cr); return { k: k, a: a, b: b, gap: a.time - b.time }; });
  }
  function gapTxt(g) { return Math.abs(g) < NOISE ? "≈ 0" : (g > 0 ? "+" : "") + g.toFixed(2); }
  function gapCls(g) { return Math.abs(g) < NOISE ? "nz" : g > 0 ? "sl" : "fa"; }
  function renderCorners() {
    var rows = cornerRows(), maxLat = 0, worst = -1, wv = NOISE, none = S.sel === S.cmp;
    rows.forEach(function (r) { maxLat = Math.max(maxLat, r.a.lat); if (!none && r.gap > wv) { wv = r.gap; worst = r.k; } });
    $("rdCorSub").textContent = T.corSub + " · " + T.cHelp;
    var ch = "<tr><th>" + esc(T.cor) + "</th><th>" + esc(T.entry) + "</th><th>" + esc(T.minv) + "</th><th>" + esc(T.exit) + "</th><th>" + esc(T.cBrk) + "</th><th>" + esc(T.cTime) + "</th><th>" + esc(T.plat) + "</th><th>" + esc(T.gap) + "</th></tr>";
    $("rdCor").innerHTML = ch + rows.map(function (r) {
      var a = r.a;
      return "<tr data-c='" + r.k + "' class='" + (r.k === S.csel ? "on " : "") + (r.k === worst ? "ls" : "") + "'><td>" + T.crn + (r.k + 1) + (r.k === worst ? " ▲" : "") + "</td><td>" + a.entry.toFixed(1) + "</td><td>" + a.min.toFixed(1) + "</td><td>" + a.exit.toFixed(1) + "</td><td>" + (a.brk == null ? "–" : Math.round(a.brk)) + "</td><td>" + a.time.toFixed(2) + "</td><td class='" + (a.lat === maxLat ? "gd" : "") + "'>" + a.lat.toFixed(2) + "</td><td class='" + gapCls(none ? 0 : r.gap) + "'>" + (none ? "–" : gapTxt(r.gap)) + "</td></tr>";
    }).join("");
    $("rdCor").parentNode.hidden = !rows.length;
    renderCornerPanel(rows);
    document.querySelectorAll("#rdCorn [data-c]").forEach(function (g) { g.classList.toggle("on", +g.dataset.c === S.csel); });
  }
  function renderCornerPanel(rows) {
    var el = $("rdCorP"); rows = rows || cornerRows();
    if (S.csel < 0 || !rows[S.csel]) { el.hidden = true; return; }
    var r = rows[S.csel], a = r.a, none = S.sel === S.cmp, cell = function (k, v, c) { return "<div><span class='k'>" + esc(k) + "</span><b class='" + (c || "") + "'>" + v + "</b></div>"; };
    el.hidden = false;
    el.innerHTML = "<div class='rd-ch'><b class='rd-cn'>" + esc(T.cSel.replace("{n}", T.crn + (r.k + 1))) + "</b><button type='button' class='rd-xp' id='rdCorX'>✕ " + esc(T.xpClose) + "</button></div><div class='rd-cpg'>" +
      cell(T.entry + " " + T.km, a.entry.toFixed(1)) + cell(T.minv + " " + T.km, a.min.toFixed(1)) + cell(T.exit + " " + T.km, a.exit.toFixed(1)) + cell(T.cBrkL, a.brk == null ? "–" : Math.round(a.brk) + " m") + cell(T.cTime, a.time.toFixed(2) + " s") + cell(T.plat, a.lat.toFixed(2) + " G") +
      cell(T.cVs, none ? "–" : gapTxt(r.gap) + " s", none ? "" : gapCls(r.gap)) + "</div><p class='rd-tn'>" + esc(T.cBrkN) + "</p>";
    $("rdCorX").onclick = function () { selectCorner(-1); };
  }
  function selectCorner(k, jump) {
    S.csel = S.csel === k ? -1 : k; drawMap(); renderCorners();
    if (S.csel >= 0 && jump !== false) { var q = decode(S.laps[S.sel], S.data.u); S.tc = q.t[S.corners[S.csel].c]; update(); vSeek(false); }
  }
  // lap-level metrics with their data type (m = measured, g = GPS-derived, c = calculated)
  function renderMetrics() {
    var d = S.data, q = decode(S.laps[S.sel], d.u), st = S.st, i, pl = 0, pb = 0, pa = 0;
    for (i = 0; i < q.n; i++) { pl = Math.max(pl, Math.abs(q.gt[i])); pb = Math.max(pb, -q.gl[i]); pa = Math.max(pa, q.gl[i]); }
    var m = function (k, v, tag, tip) { return "<div><span class='k'>" + esc(k) + "<button type='button' class='info' data-tip='" + esc(tip) + "' aria-label='" + esc(k) + "'>?</button></span><b>" + v + "</b><i class='tg " + tag + "'>" + esc(tag === "m" ? T.tgM : tag === "g" ? T.tgG : T.tgC) + "</i></div>"; };
    $("rdMs").innerHTML = m(T.mMed, fmtT(st.median), "c", T.tipMed) + m(T.mSd, "±" + st.sd.toFixed(3) + " s", "c", T.tipSd) + m(T.pBrk + " · " + T.lapWord + " " + S.laps[S.sel].n, pb.toFixed(2) + " G", "g", T.tipGb) + m(T.pLat + " · " + T.lapWord + " " + S.laps[S.sel].n, pl.toFixed(2) + " G", "g", T.tipGl) + m(T.pAcc + " · " + T.lapWord + " " + S.laps[S.sel].n, pa.toFixed(2) + " G", "g", T.tipGa);
  }

  function drawTrend() {
    var laps = S.laps, cs = S.cs, W = 560, H = 250, ml = 56, mr = 14, mt = 14, mb = 26, ts = cs.idx.map(function (i) { return laps[i].t; });
    if (ts.length < 2) { $("rdTrend").innerHTML = ""; return; }
    var lo = Math.min.apply(null, ts), hi = Math.max.apply(null, ts), pad = Math.max(.1, (hi - lo) * .15); lo -= pad; hi += pad;
    var X = function (k) { return ml + (W - ml - mr) * k / (ts.length - 1); }, Y = function (v) { return mt + (H - mt - mb) * (1 - (v - lo) / (hi - lo)); }, g = "", k;
    for (k = 0; k < 4; k++) { var v = lo + (hi - lo) * k / 3; g += "<line x1='" + ml + "' x2='" + (W - mr) + "' y1='" + Y(v) + "' y2='" + Y(v) + "' stroke='#252a38'/><text x='" + (ml - 6) + "' y='" + (Y(v) + 3) + "' text-anchor='end'>" + fmtT(v) + "</text>"; }
    var avg = ts.reduce(function (a, x) { return a + x; }, 0) / ts.length, pts = ts.map(function (t, k2) { return X(k2).toFixed(1) + "," + Y(t).toFixed(1); }).join(" ");
    var step = ts.length > 14 ? 2 : 1, dots = "";
    cs.idx.forEach(function (li, k2) {
      var on = li === S.sel, isb = li === S.best;
      dots += "<circle cx='" + X(k2) + "' cy='" + Y(ts[k2]) + "' r='" + (isb ? 6 : 4) + "' fill='" + (isb ? COL.best : COL.bend) + "'" + (on ? " stroke='#fff' stroke-width='2'" : "") + "/>";
      if (k2 % step === 0) dots += "<text x='" + X(k2) + "' y='" + (H - 8) + "' text-anchor='middle'>L" + laps[li].n + "</text>";
    });
    $("rdTrend").innerHTML = g + "<line x1='" + ml + "' x2='" + (W - mr) + "' y1='" + Y(avg) + "' y2='" + Y(avg) + "' stroke='#8b92a8' stroke-dasharray='4 4'/><text x='" + (W - mr) + "' y='" + (Y(avg) - 5) + "' text-anchor='end'>" + T.avgS + " " + fmtT(avg) + "</text><polyline points='" + pts + "' fill='none' stroke='" + COL.bend + "' stroke-width='2'/>" + dots;
  }
  function drawGG() { ggInto($("rdGG"), $("rdGGS")); ggInto($("rdGGx"), $("rdGGSx")); $("rdGGT").textContent = T.ggT + " · " + T.lapWord + " " + S.laps[S.sel].n; }
  function ggInto(svg, stats) {
    if (!svg) return;
    var q = decode(S.laps[S.sel], S.data.u), cx = 170, cy = 145, s = 115 / 1.4, i, pl = 0, pb = 0, pa = 0, tv = 0, g = "", pts = "";
    [-1.4, -1, -.5, 0, .5, 1, 1.4].forEach(function (v) { g += "<text x='" + (cx + v * s) + "' y='" + (cy + 1.4 * s + 16) + "' text-anchor='middle'>" + v.toFixed(1) + "</text><text x='" + (cx - 1.4 * s - 8) + "' y='" + (cy - v * s + 3) + "' text-anchor='end'>" + v.toFixed(1) + "</text>"; });
    for (i = 0; i < q.n; i++) { pl = Math.max(pl, Math.abs(q.gt[i])); pb = Math.max(pb, -q.gl[i]); pa = Math.max(pa, q.gl[i]); tv = Math.max(tv, q.v[i]); pts += "<circle cx='" + (cx + q.gt[i] * s).toFixed(1) + "' cy='" + (cy - q.gl[i] * s).toFixed(1) + "' r='2.3' fill='#6f8dff' opacity='.6'/>"; }
    svg.innerHTML = "<line x1='" + (cx - 1.4 * s) + "' x2='" + (cx + 1.4 * s) + "' y1='" + cy + "' y2='" + cy + "' stroke='#2c3141'/><line y1='" + (cy - 1.4 * s) + "' y2='" + (cy + 1.4 * s) + "' x1='" + cx + "' x2='" + cx + "' stroke='#2c3141'/><circle cx='" + cx + "' cy='" + cy + "' r='" + s + "' fill='none' stroke='#2c3141'/><circle cx='" + cx + "' cy='" + cy + "' r='" + pl * s + "' fill='none' stroke='" + COL.best + "' stroke-dasharray='3 4' opacity='.8'/>" + g + pts +
      "<circle id='" + svg.id + "Now' cx='" + cx + "' cy='" + cy + "' r='5' fill='#fff' stroke='" + COL.bend + "' stroke-width='2'/><text x='" + cx + "' y='" + (cy + 1.4 * s + 32) + "' text-anchor='middle'>" + esc(T.gLatAx) + "</text><text transform='translate(10 " + cy + ") rotate(-90)' text-anchor='middle'>" + esc(T.gLonAx) + "</text>";
    stats.innerHTML = [[T.pLat, pl.toFixed(2) + " G", 1], [T.pBrk, pb.toFixed(2) + " G", 0], [T.pAcc, pa.toFixed(2) + " G", 0], [T.top, Math.round(tv) + " " + T.km, 0]].map(function (x) { return "<div><span class='k'>" + esc(x[0]) + "</span><b" + (x[2] ? " class='gd'" : "") + ">" + x[1] + "</b></div>"; }).join("");
  }

  // timing tower: every lap with its time, the gap to the fastest lap and a bar; click a lap to ride along
  function renderTower() {
    var laps = S.laps, best = laps[S.best].t, order = laps.map(function (l, i) { return i; });
    if (S.sort === "time") order.sort(function (a, b) { return laps[a].t - laps[b].t; });
    var span = Math.max.apply(null, laps.filter(function (l) { return l.t <= best * 1.08; }).map(function (l) { return l.t - best; }).concat(.3));
    $("rdTower").innerHTML = order.map(function (i) {
      var l = laps[i], d = l.t - best, slow = l.t > best * 1.08, w = slow ? 0 : Math.max(5, 100 - d / span * 92);
      return "<button type='button' class='tw" + (i === S.best ? " best" : "") + (i === S.sel ? " on" : "") + (slow ? " slow" : "") + "' data-i='" + i + "'" + (slow ? " title='" + esc(T.slow) + "'" : "") + "><span class='n'>" + l.n + "</span><span class='t'>" + fmtT(l.t) + "</span><span class='dl'>" + (i === S.best ? "" : "+" + d.toFixed(3)) + "</span><i style='width:" + w + "%'></i></button>";
    }).join("");
    document.querySelectorAll("[data-sort]").forEach(function (b) { b.classList.toggle("on", b.dataset.sort === S.sort); });
  }
  function towerSelect() {
    var c = $("rdTower"), rows = c.querySelectorAll(".tw"), row = null;
    rows.forEach(function (b) { var on = +b.dataset.i === S.sel; b.classList.toggle("on", on); if (on) row = b; });
    if (row && (row.offsetTop < c.scrollTop || row.offsetTop + row.offsetHeight > c.scrollTop + c.clientHeight)) c.scrollTop = row.offsetTop - c.clientHeight / 2;
  }

  // ---------- selection / playback
  function setLap(i, keepPlay) {
    S.sel = Math.max(0, Math.min(S.laps.length - 1, i)); S.tc = 0;
    var l = S.laps[S.sel], best = S.laps[S.best].t;
    $("rdLapNo").textContent = T.lapWord + " " + l.n;
    $("rdBadge").textContent = S.sel === S.best ? T.fastBadge : "+" + (l.t - best).toFixed(3) + " s · " + fmtT(l.t);
    $("rdBadge").className = "rd-badge" + (S.sel === S.best ? " gd" : "");
    $("rdSlider").max = l.t.toFixed(3);
    $("rdVsT").textContent = S.cmp === S.best ? T.vs : T.vsLap + " " + S.laps[S.cmp].n;
    fillSelects(); drawMap(); drawSpeedChart(); drawDelta(); renderCompare();
    towerSelect(); renderAnalysis();
    update(); vStatus(); vSeek(false);
    if (!keepPlay) return;
  }

  function at(q, tc) { // index and fraction for a time within the lap
    var lo = 0, hi = q.n - 1; while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (q.t[mid] <= tc) lo = mid; else hi = mid; }
    var f = (tc - q.t[lo]) / Math.max(q.t[hi] - q.t[lo], 1e-6); return [lo, Math.max(0, Math.min(1, f))];
  }

  function update() {
    if (!S.data) return;
    var q = decode(S.laps[S.sel], S.data.u), b = decode(S.laps[S.cmp], S.data.u), a = at(q, S.tc), i = a[0], f = a[1], j = Math.min(i + 1, q.n - 1);
    var L = function (arr) { return arr[i] + (arr[j] - arr[i]) * f; };
    var x = L(q.x), y = L(q.y), v = L(q.v), gt = L(q.gt), gl = L(q.gl), idx = i + f;
    var dot = $("rdDot"); dot.setAttribute("cx", x.toFixed(1)); dot.setAttribute("cy", y.toFixed(1));
    dot.setAttribute("fill", "#fff");
    $("rdSlider").value = S.tc.toFixed(3);
    $("rdTime").textContent = S.tc.toFixed(3) + " / " + S.laps[S.sel].t.toFixed(3);
    $("rdV").textContent = Math.round(v);
    $("rdArc").style.strokeDashoffset = (188.5 * (1 - Math.min(1, v / S.vmax))).toFixed(1);
    var bi = Math.round(idx), delta = q.t[Math.round(idx)] - b.t[bi]; // time difference at the same point of the lap
    $("rdDelta").textContent = (delta >= 0 ? "+" : "") + delta.toFixed(2);
    $("rdDelta").className = delta > 0.005 ? "slow" : delta < -0.005 ? "fast" : "";
    var dn = $("rdDeNow"); dn.textContent = T.deNow + ": " + (delta >= 0 ? "+" : "") + delta.toFixed(2) + " s"; dn.className = "rd-denow" + (Math.abs(delta) < NOISE ? "" : delta > 0 ? " sl" : " fa");
    var gc = 0, gx = 50 + gt / 1.2 * 42, gy = 50 - gl / 1.2 * 42; // dial: 1.2 G at the edge
    $("rdGdot").setAttribute("cx", Math.max(8, Math.min(92, gx)).toFixed(1)); $("rdGdot").setAttribute("cy", Math.max(8, Math.min(92, gy)).toFixed(1));
    ["rdGG", "rdGGx"].forEach(function (id) { var m = $(id + "Now"); if (m) { m.setAttribute("cx", (170 + gt * 115 / 1.4).toFixed(1)); m.setAttribute("cy", (145 - gl * 115 / 1.4).toFixed(1)); } });
    $("rdGlat").textContent = Math.abs(gt).toFixed(1); $("rdGlon").textContent = Math.abs(gl).toFixed(1);
    var geo = $("rdSpChart").dataset.geo; if (geo) {
      geo = geo.split(",").map(Number);
      var za = S.z[0] * (q.n - 1), zb = S.z[1] * (q.n - 1), fx = (idx - za) / (zb - za), vis = fx >= 0 && fx <= 1, px = geo[0] + (geo[1] - geo[0]) * fx, py = geo[2] + (geo[3] - geo[2]) * (1 - v / S.vmax);
      var dg = $("rdDeChart").dataset.geo, dp = $("rdDePh"); if (dg && dp) { dg = dg.split(",").map(Number); var dx2 = dg[0] + (dg[1] - dg[0]) * fx; dp.setAttribute("x1", dx2); dp.setAttribute("x2", dx2); dp.style.display = vis ? "" : "none"; }
      var ph = $("rdPh"); if (ph) { ph.setAttribute("x1", px); ph.setAttribute("x2", px); $("rdPhD").setAttribute("cx", px); $("rdPhD").setAttribute("cy", py); ph.style.display = $("rdPhD").style.display = vis ? "" : "none"; }
    }
  }

  function tick(ts) {
    if (!S.playing) { raf = 0; return; }
    if (!S.data) { raf = requestAnimationFrame(tick); return; }
    var dt = Math.min((ts - lastTs) / 1000, .1); lastTs = ts;
    if (VP.state === 1 && VP.seen && S.vs && vStartFor(S.sel) != null) { // the video is playing and synced: it drives the telemetry
      var vt = vNow(), li = -1, k; for (k = 0; k < S.laps.length; k++) { var st0 = vStartFor(k); if (vt >= st0 && vt < st0 + S.laps[k].t) { li = k; break; } }
      if (li >= 0 && li !== S.sel) { setLap(li, true); }
      if (li >= 0) S.tc = Math.max(0, Math.min(S.laps[S.sel].t, vt - vStartFor(S.sel)));
      update(); raf = requestAnimationFrame(tick); return;
    }
    S.tc += dt * S.rate; if (S.tc >= S.laps[S.sel].t) S.tc = 0;
    update(); raf = requestAnimationFrame(tick);
  }
  function play(on) {
    S.playing = on; if (VP.seen && S.vs) vcmd(on ? "playVideo" : "pauseVideo"); $("rdPlay").textContent = on ? "❚❚" : "▶"; $("rdPlay").setAttribute("aria-label", on ? T.pause : T.play);
    if (on && !raf) { lastTs = performance.now(); raf = requestAnimationFrame(tick); }
  }

  function thumb(o) {
    if (!o || o.length < 6) return "<svg class='th' viewBox='0 0 100 100'></svg>";
    var p = []; for (var i = 0; i < o.length; i += 2) p.push((o[i] / 10).toFixed(1) + "," + (o[i + 1] / 10).toFixed(1));
    return "<svg class='th' viewBox='0 0 100 100' aria-hidden='true'><polyline points='" + p.join(" ") + " " + p[0] + "' fill='none' stroke='currentColor' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'/></svg>";
  }
  function renderCards() {
    $("rdCards").innerHTML = S.list.map(function (s) {
      return "<button type='button' class='rd-row" + (S.cur && s.id === S.cur.id ? " on" : "") + "' data-id='" + esc(s.id) + "'>" + thumb(s.o) +
        "<span class='who'><em>" + esc(fmtDate(s.date)) + (s.track ? " · " + esc(s.track) : "") + "</em><h3>" + esc(s.title) + "</h3></span>" +
        "<span class='stats'><span class='c'><small>" + esc(T.fl) + "</small><b class='gd'>" + (s.fastest ? fmtT(s.fastest) : "–") + "</b></span>" +
        "<span class='c'><small>" + esc(T.count) + "</small><b>" + (s.laps || "–") + "</b></span>" +
        "<span class='c'><small>" + esc(T.top) + "</small><b>" + (s.top ? s.top + " <i>" + T.km + "</i>" : "–") + "</b></span></span>" +
        "<span class='go'>" + esc(T.ride) + "</span></button>";
    }).join("");
    var on = $("rdCards").querySelector(".rd-row.on");
    if (on) $("rdCards").scrollTo({ left: on.offsetLeft - ($("rdCards").clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
  }

  function pointerFrac(el, e) { var r = el.getBoundingClientRect(); return (e.clientX - r.left) / r.width; }
  // one tooltip for all info buttons (hover, focus, tap)
  function tipInit() {
    var tip = document.createElement("div"); tip.className = "rd-tip"; tip.setAttribute("role", "tooltip"); tip.hidden = true; document.body.appendChild(tip);
    var show = function (b) { tip.textContent = b.dataset.tip; tip.hidden = false; var r = b.getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px"; tip.style.top = (r.bottom + 8 + scrollY) + "px"; };
    document.addEventListener("mouseover", function (e) { var b = e.target.closest && e.target.closest(".info"); if (b) show(b); });
    document.addEventListener("mouseout", function (e) { if (e.target.closest && e.target.closest(".info")) tip.hidden = true; });
    document.addEventListener("focusin", function (e) { if (e.target.classList && e.target.classList.contains("info")) show(e.target); });
    document.addEventListener("focusout", function () { tip.hidden = true; });
    document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest(".info"); if (b) { e.preventDefault(); tip.hidden ? show(b) : (tip.hidden = true); } else tip.hidden = true; });
  }
  function wire() {
    tipInit();
    $("rdPlay").onclick = function () { play(!S.playing); };
    $("rdPrev").onclick = function () { setLap(S.sel - 1); }; $("rdNext").onclick = function () { setLap(S.sel + 1); };
    $("rdSlider").oninput = function () { S.tc = +this.value; update(); }; $("rdSlider").onchange = function () { vSeek(true); };
    document.querySelectorAll("[data-rate]").forEach(function (b) { b.onclick = function () { S.rate = +b.dataset.rate; document.querySelectorAll("[data-rate]").forEach(function (o) { o.classList.toggle("on", o === b); }); }; });
    var sp = $("rdSpChart"), drag = false, jump = function (e, el) {
      if (!S.data) return; var geo = el.dataset.geo.split(",").map(Number), fx = pointerFrac(el, e) * geo[4], f = Math.max(0, Math.min(1, (fx - geo[0]) / (geo[1] - geo[0]))), q = decode(S.laps[S.sel], S.data.u);
      S.tc = q.t[Math.round((S.z[0] + f * (S.z[1] - S.z[0])) * (q.n - 1))]; update(); vSeek(false);
    };
    [sp, $("rdDeChart")].forEach(function (el) {
      el.addEventListener("pointerdown", function (e) { drag = true; el.setPointerCapture(e.pointerId); jump(e, el); });
      el.addEventListener("pointermove", function (e) { if (drag) jump(e, el); }); el.addEventListener("pointerup", function () { drag = false; vSeek(true); });
      el.addEventListener("wheel", function (e) { if (!e.ctrlKey && !e.shiftKey) return; e.preventDefault(); var geo = el.dataset.geo.split(",").map(Number), f = Math.max(0, Math.min(1, (pointerFrac(el, e) * geo[4] - geo[0]) / (geo[1] - geo[0]))); zoomBy(e.deltaY < 0 ? .7 : 1.4, f); }, { passive: false });
    });
    document.querySelectorAll("[data-z]").forEach(function (b) { b.onclick = function () { var z = b.dataset.z; if (z === "in") zoomBy(.6, .5); else if (z === "out") zoomBy(1 / .6, .5); else if (z === "l") panBy(-1); else if (z === "r") panBy(1); else { S.z = [0, 1]; redrawCharts(); } }; });
    $("rdRef").onchange = function () { S.cmp = +this.value; refresh(); };
    $("rdComp").onchange = function () { setLap(+this.value); };
    // click or drag on the circuit: jump to that point of the lap
    var map = $("rdMap"), mdrag = false, mjump = function (e) {
      if (!S.data) return; var pt = map.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var m = map.getScreenCTM(); if (!m) return; var p = pt.matrixTransform(m.inverse()), q = decode(S.laps[S.sel], S.data.u), bi = 0, bd = 1e18, k;
      for (k = 0; k < q.n; k++) { var dd = (q.x[k] - p.x) * (q.x[k] - p.x) + (q.y[k] - p.y) * (q.y[k] - p.y); if (dd < bd) { bd = dd; bi = k; } }
      S.tc = q.t[bi]; update(); vSeek(false);
    };
    map.addEventListener("pointerdown", function (e) { var cm = e.target.closest && e.target.closest("[data-c]"); if (cm) { e.preventDefault(); selectCorner(+cm.dataset.c); return; } mdrag = true; map.setPointerCapture(e.pointerId); mjump(e); });
    map.addEventListener("pointermove", function (e) { if (mdrag) mjump(e); }); map.addEventListener("pointerup", function () { mdrag = false; vSeek(true); });
    // expand the circuit, the video or the G-force panel
    var xpBtn = function () { document.querySelectorAll("[data-expand]").forEach(function (b) { var on = $(b.dataset.expand).classList.contains("xp"); b.textContent = on ? "✕ " + T.xpClose : "⤢ " + T.xp; b.setAttribute("aria-expanded", on); }); };
    var xpClose = function () { document.querySelectorAll(".xp").forEach(function (el) { el.classList.remove("xp"); }); document.body.classList.remove("rd-xpo"); xpBtn(); };
    document.querySelectorAll("[data-expand]").forEach(function (b) { b.onclick = function () { var el = $(b.dataset.expand), on = !el.classList.contains("xp"); xpClose(); if (on) { el.classList.add("xp"); document.body.classList.add("rd-xpo"); } xpBtn(); }; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") xpClose(); });
    xpBtn();
    $("rdTower").addEventListener("click", function (e) { var b = e.target.closest("[data-i]"); if (b) setLap(+b.dataset.i); });
    $("rdHi").addEventListener("click", function (e) { var b = e.target.closest("[data-id]"); if (b && (!S.cur || b.dataset.id !== S.cur.id)) selectSession(b.dataset.id, true); });
    $("rdHi").addEventListener("keydown", function (e) { var b = e.target.closest("[data-id]"); if (b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); if (!S.cur || b.dataset.id !== S.cur.id) selectSession(b.dataset.id, true); } });
    $("rdCor").addEventListener("click", function (e) { var r = e.target.closest("tr[data-c]"); if (r) selectCorner(+r.dataset.c); });
    $("rdMap").addEventListener("keydown", function (e) { var cm = e.target.closest && e.target.closest("[data-c]"); if (cm && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); selectCorner(+cm.dataset.c); } });
    $("rdSec").addEventListener("click", function (e) { var r = e.target.closest("tr[data-i]"); if (r) setLap(+r.dataset.i); });
    document.querySelectorAll("[data-sort]").forEach(function (b) { b.onclick = function () { S.sort = b.dataset.sort; if (S.data) { renderTower(); towerSelect(); } }; });
    $("rdCards").addEventListener("click", function (e) { var b = e.target.closest("[data-id]"); if (b) selectSession(b.dataset.id, true); });
    document.querySelectorAll("[data-cscroll]").forEach(function (b) { b.onclick = function () { var t = $("rdCards"); t.scrollBy({ left: +b.dataset.cscroll * Math.max(260, t.clientWidth * .8), behavior: "smooth" }); }; });
    $("rdTop").onclick = function () { window.scrollTo({ top: 0, behavior: "smooth" }); };
    document.addEventListener("visibilitychange", function () { if (!document.hidden && S.playing && !raf) { lastTs = performance.now(); raf = requestAnimationFrame(tick); } });
    document.addEventListener("keydown", function (e) { if (e.key === " " && e.target === document.body) { e.preventDefault(); play(!S.playing); } if (S.data && e.target === document.body) { if (e.key === "ArrowLeft") setLap(S.sel - 1); if (e.key === "ArrowRight") setLap(S.sel + 1); } });
  }

  function labels() {
    var m = { rdH1: T.title, rdIntro: T.intro, rdLeg1: T.straight, rdLeg2: T.bend, rdLeg3: T.brake, rdSpeedT: T.speed, rdVsT: T.vs, rdGT: T.g, rdGLatT: T.lat, rdGLonT: T.lon, rdVidT: T.onboard, rdSpChartT: T.spChart, rdTowerT: T.lapChart, rdSortLap: T.sortLap, rdSortFast: T.sortFast, rdNote: T.note, rdAnT: T.an, rdDetT: T.sdT, rdCmpT: T.cmpT, rdDeT: T.deT, rdTrT: T.trT, rdTrLeg: T.trLeg, rdTkT: T.tkT, rdHiT: T.hiT, rdSecT: T.sec, rdSecN: T.secN, rdCorT: T.cor, rdCorN: T.corN, rdAllT: T.all, rdTop: T.toTop, rdKm: T.km, rdCwT: T.cwT, rdRefL: T.refL, rdCompL: T.compL, rdVCalT: T.vCal, rdZHint: T.zHint, rdMsT: T.mT, rdCondT: T.ncT };
    Object.keys(m).forEach(function (k) { if ($(k)) $(k).textContent = m[k]; });
    [["rdZin", T.zIn], ["rdZout", T.zOut], ["rdZ0", T.zReset], ["rdZl", T.zL], ["rdZr", T.zR]].forEach(function (x) { $(x[0]).title = x[1]; $(x[0]).setAttribute("aria-label", x[1]); });
    $("rdPrev").setAttribute("aria-label", T.prev); $("rdNext").setAttribute("aria-label", T.next);
  }
  function init() {
    labels(); wire(); play(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    $("rdDash").classList.add("loading");
    loadList().then(function (list) {
      if (!list.length) { $("rdDash").hidden = true; $("rdAll").hidden = true; $("rdEmpty").hidden = false; $("rdEmpty").textContent = T.empty; renderHero(); return; }
      S.latestId = list[0].id; renderHero(); renderCards();
      selectSession(list[0].id, false);
    }).catch(function () { $("rdDash").classList.remove("loading"); $("rdEmpty").hidden = false; $("rdEmpty").textContent = T.err; });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
