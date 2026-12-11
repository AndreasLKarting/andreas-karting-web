#!/usr/bin/env python3
"""One-off SEO pass on the four main pages (titles/meta, static season text, alt texts, link to the sponsoring page). Idempotent."""
import re, os
R = os.path.join(os.path.dirname(__file__), '..', '..')
L = {
 'nl': dict(files=['index.html', 'nl/index.html'], sp='/sponsoring/',
  title="Andreas Lazaridis | Kartcoureur – uitslagen, video's & sponsoring",
  desc="Andreas Lazaridis, jonge kartcoureur in Nederland en Europa: NK Huurkarten, FK Nederland, DRS, SWS en DOKC. Race-uitslagen, onboardvideo's en sponsormogelijkheden.",
  alt=["Kartcoureur Andreas Lazaridis met zijn helm", "Helm, zijaanzicht: zones 1, 2, 8, 9, 11 en 12", "Helm, vooraanzicht: zones 2 en 11", "Helm, achteraanzicht: zone 9", "Racepak, voorzijde: zones 3 (kleine borstlogo’s), 5, 6 en 7", "Racepak, achterzijde: zones 4, 5, 6 en 10"],
  txt="Seizoen 2026: Andreas rijdt kartraces in de NK Huurkarten, FK Nederland, DRS Nationals, SWS Series en DOKC. Op de agenda staan onder meer Circuit Park Berghem, Kartbaan Oldenzaal, Adventure Eefde, Kartcentrum Lelystad, Kartcircuit de Landsard, Karting Genk, Karting Spa-Francorchamps en Drivepark Thessaloniki.",
  spl="Bekijk de sponsorpagina"),
 'en': dict(files=['en/index.html'], sp='/en/sponsoring/',
  title="Andreas Lazaridis | Karting Driver – results, videos & sponsorship",
  desc="Andreas Lazaridis, young karting driver racing in the Netherlands and Europe: NK Huurkarten, FK Nederland, DRS, SWS and DOKC. Race results, onboard videos and sponsorship opportunities.",
  alt=["Karting driver Andreas Lazaridis holding his helmet"], txt="Season 2026: Andreas races karts in the NK Huurkarten, FK Nederland, DRS Nationals, SWS Series and DOKC. The calendar includes Circuit Park Berghem, Kartbaan Oldenzaal, Adventure Eefde, Kartcentrum Lelystad, Kartcircuit de Landsard, Karting Genk, Karting Spa-Francorchamps and Drivepark Thessaloniki.",
  spl="See the sponsorship page"),
 'gr': dict(files=['gr/index.html'], sp='/gr/sponsoring/',
  title="Andreas Lazaridis | Οδηγός καρτ – αποτελέσματα, βίντεο & χορηγία",
  desc="Ο Andreas Lazaridis, νεαρός οδηγός καρτ σε Ολλανδία και Ευρώπη: NK Huurkarten, FK Nederland, DRS, SWS και DOKC. Αποτελέσματα, onboard βίντεο και ευκαιρίες χορηγίας.",
  alt=["Ο οδηγός καρτ Andreas Lazaridis κρατά το κράνος του", "Κράνος, πλάγια όψη: ζώνες 1, 2, 8, 9, 11 και 12", "Κράνος, μπροστινή όψη: ζώνες 2 και 11", "Κράνος, πίσω όψη: ζώνη 9", "Στολή αγώνων, μπροστά: ζώνες 3 (μικρά λογότυπα στο στήθος), 5, 6 και 7", "Στολή αγώνων, πίσω: ζώνες 4, 5, 6 και 10"],
  txt="Σεζόν 2026: ο Andreas αγωνίζεται με καρτ στα NK Huurkarten, FK Nederland, DRS Nationals, SWS Series και DOKC. Στο πρόγραμμα περιλαμβάνονται οι πίστες Circuit Park Berghem, Kartbaan Oldenzaal, Adventure Eefde, Kartcentrum Lelystad, Kartcircuit de Landsard, Karting Genk, Karting Spa-Francorchamps και Drivepark Thessaloniki.",
  spl="Δείτε τη σελίδα χορηγίας"),
}
OLDALT = ["Andreas Lazaridis holding his helmet", "Helmet, side view: areas 1, 2, 8, 9, 11 and 12", "Helmet, front view: areas 2 and 11", "Helmet, rear view: area 9", "Race suit, front: areas 3 (small chest logos), 5, 6 and 7", "Race suit, back: areas 4, 5, 6 and 10"]
for lg, c in L.items():
    for f in c['files']:
        p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
        s = re.sub(r'<title>.*?</title>', '<title>%s</title>' % c['title'].replace('&', '&amp;'), s, 1)
        for k in ('name="description"', 'property="og:description"', 'name="twitter:description"'):
            s = re.sub(r'(<meta %s content=")[^"]*' % k, lambda m: m.group(1) + c['desc'], s)
        for k in ('property="og:title"', 'name="twitter:title"'):
            s = re.sub(r'(<meta %s content=")[^"]*' % k, lambda m: m.group(1) + c['title'].replace('&', '&amp;'), s)
        for old, new in zip(OLDALT, c['alt'] + OLDALT[len(c['alt']):] if lg == 'en' else c['alt']):
            s = s.replace('alt="%s"' % old, 'alt="%s"' % new)
        if 'class="seo-p"' not in s:
            s = s.replace('<div class="chips" id="logos"></div></div></section>', '<p class="seo-p">%s</p><div class="chips" id="logos"></div></div></section>' % c['txt'], 1)
        if 'class="sp-more"' not in s:
            s = re.sub(r'(<p class="side mono" data-i18n="sponsoring_side_note">.*?</p>)', lambda m: m.group(1) + '<p class="sp-more"><a href="%s">%s →</a></p>' % (c['sp'], c['spl']), s, 1, flags=re.S)
        open(p, 'w', encoding='utf-8').write(s)
print('ok')
