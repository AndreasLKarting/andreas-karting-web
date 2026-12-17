#!/usr/bin/env python3
"""Generate the landing pages /sponsoring/, /en/sponsoring/, /gr/sponsoring/ ("Sponsor a karting driver") from the existing language pages.
Header, footer, head and the sponsor copy (benefits, packages) are taken from the main pages, so wording stays in sync; run it again after changing them."""
import re, os, json
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
PATH = {'nl': '/sponsoring/', 'en': '/en/sponsoring/', 'gr': '/gr/sponsoring/'}
SRC = {'nl': 'index.html', 'en': 'en/index.html', 'gr': 'gr/index.html'}
DECK = {'nl': 'NL', 'en': 'EN', 'gr': 'EL'}
T = {
 'nl': dict(html='nl', loc='nl_NL', title="Sponsor een kartcoureur | Andreas Lazaridis",
   desc="Sponsor een jonge kartcoureur: Andreas Lazaridis racet in Nederland, België en Griekenland. Pakketten voor een heel seizoen of één raceweekend, met rapportage en mediakit.",
   h1="Sponsor een kartcoureur", eyebrow="Kartsponsoring",
   intro="Andreas Lazaridis racet met karts in Nederland, België en Griekenland (NK Huurkarten, FK Nederland, DRS, SWS en DOKC). Als sponsor krijg je zichtbaarheid op het circuit en online, en je volgt een jonge kartcoureur door het seizoen.",
   h_benefits="Wat je merk krijgt", h_pk="Sponsorpakketten", h_faq="Veelgestelde vragen", mail_subj="Sponsorvraag%20-%20Andreas%20Lazaridis", mail="Mail ons", deck="Open mediakit", home="Naar de hoofdpagina", crumb="Andreas Lazaridis",
   faq=[("Hoe sponsor ik een kartcoureur?", "Kies een pakket (Supporter, Race Partner, Partner of Main Partner) of vraag een maatwerkpakket aan. Mail info@alracing.nl of open de mediakit voor de details."),
        ("Kan ik één raceweekend sponsoren?", "Ja. Als Race Partner betaal je het inschrijfgeld van één raceweekend en krijg je de “presented by”-titel van dat weekend. Er is één Race Partner per weekend."),
        ("Waar komt mijn logo of naam te staan?", "Afhankelijk van het pakket op de website, in de posts van het seizoen en op het racepak. De Main Partner krijgt de hoofdpositie op racepak en helm."),
        ("Krijg ik updates over de resultaten?", "Ja. Je ontvangt afgesproken updates over race-resultaten, contentprestaties en beschikbare publieksstatistieken."),
        ("Zijn maatwerkpakketten mogelijk?", "Ja, maatwerkpakketten zijn welkom. Neem contact op via info@alracing.nl.")]),
 'en': dict(html='en', loc='en_GB', title="Sponsor a Karting Driver | Andreas Lazaridis",
   desc="Sponsor a young karting driver: Andreas Lazaridis races in the Netherlands, Belgium and Greece. Packages for a full season or a single race weekend, with reporting and a media kit.",
   h1="Sponsor a karting driver", eyebrow="Karting sponsorship",
   intro="Andreas Lazaridis races karts in the Netherlands, Belgium and Greece (NK Huurkarten, FK Nederland, DRS, SWS and DOKC). As a sponsor your brand gets trackside and online visibility, and you follow a young karting driver through the season.",
   h_benefits="What your brand gets", h_pk="Sponsor packages", h_faq="Frequently asked questions", mail_subj="Sponsorship%20enquiry%20-%20Andreas%20Lazaridis", mail="Email us", deck="Open media kit", home="Back to the main page", crumb="Andreas Lazaridis",
   faq=[("How do I sponsor a karting driver?", "Choose a package (Supporter, Race Partner, Partner or Main Partner) or ask for a custom package. Email info@alracing.nl or open the media kit for the details."),
        ("Can I sponsor a single race weekend?", "Yes. As Race Partner you cover the entry fee of one race weekend and get the “presented by” title for that weekend. There is one Race Partner per weekend."),
        ("Where will my logo or name appear?", "Depending on the package: on the website, in the season’s posts and on the race suit. The Main Partner gets the main position on race suit and helmet."),
        ("Will I get updates on the results?", "Yes. You receive agreed updates on race results, content performance and available audience metrics."),
        ("Are custom packages possible?", "Yes, custom packages are welcome. Get in touch via info@alracing.nl.")]),
 'gr': dict(html='el', loc='el_GR', title="Χορηγία οδηγού καρτ | Andreas Lazaridis",
   desc="Γίνετε χορηγός ενός νεαρού οδηγού καρτ: ο Andreas Lazaridis αγωνίζεται σε Ολλανδία, Βέλγιο και Ελλάδα. Πακέτα για ολόκληρη σεζόν ή ένα αγωνιστικό Σαββατοκύριακο, με ενημέρωση και media kit.",
   h1="Χορηγία οδηγού καρτ", eyebrow="Χορηγία στο καρτ",
   intro="Ο Andreas Lazaridis αγωνίζεται με καρτ στην Ολλανδία, το Βέλγιο και την Ελλάδα (NK Huurkarten, FK Nederland, DRS, SWS και DOKC). Ως χορηγός αποκτάτε προβολή στην πίστα και στο διαδίκτυο και ακολουθείτε έναν νεαρό Έλληνα οδηγό καρτ σε όλη τη σεζόν.",
   h_benefits="Τι αποκτά το brand σας", h_pk="Πακέτα χορηγίας", h_faq="Συχνές ερωτήσεις", mail_subj="Ερώτηση%20χορηγίας%20-%20Andreas%20Lazaridis", mail="Στείλτε email", deck="Άνοιγμα media kit", home="Πίσω στην αρχική", crumb="Andreas Lazaridis",
   faq=[("Πώς γίνομαι χορηγός οδηγού καρτ;", "Επιλέξτε ένα πακέτο (Supporter, Race Partner, Partner ή Main Partner) ή ζητήστε προσαρμοσμένο πακέτο. Στείλτε email στο info@alracing.nl ή ανοίξτε το media kit για λεπτομέρειες."),
        ("Μπορώ να χορηγήσω ένα μόνο αγωνιστικό Σαββατοκύριακο;", "Ναι. Ως Race Partner καλύπτετε το τέλος συμμετοχής ενός αγωνιστικού Σαββατοκύριακου και αποκτάτε τον τίτλο «presented by». Υπάρχει ένας Race Partner ανά Σαββατοκύριακο."),
        ("Πού θα εμφανίζεται το λογότυπο ή το όνομά μου;", "Ανάλογα με το πακέτο: στον ιστότοπο, στις αναρτήσεις της σεζόν και στη στολή αγώνων. Ο Main Partner έχει την κύρια θέση στη στολή και στο κράνος."),
        ("Θα ενημερώνομαι για τα αποτελέσματα;", "Ναι. Λαμβάνετε συμφωνημένες ενημερώσεις για αποτελέσματα αγώνων, απόδοση περιεχομένου και διαθέσιμα στατιστικά κοινού."),
        ("Διατίθενται προσαρμοσμένα πακέτα;", "Ναι, τα προσαρμοσμένα πακέτα είναι ευπρόσδεκτα. Επικοινωνήστε στο info@alracing.nl.")]),
}
esc = lambda s: s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
def key(src, k):
    m = re.search(r'data-i18n="%s"[^>]*>(.*?)</' % k, src, re.S)
    return re.sub(r'<[^>]+>', '', m.group(1)).strip() if m else ''
for lang, c in T.items():
    s = open(os.path.join(ROOT, SRC[lang]), encoding='utf-8').read()
    url = 'https://www.alracing.nl' + PATH[lang]
    head = s[:s.index('</head>')]
    head = re.sub(r'<title>.*?</title>', '<title>%s</title>' % esc(c['title']), head)
    for pat in ('<meta name="description" content="', '<meta property="og:description" content="', '<meta name="twitter:description" content="'):
        head = re.sub('(%s)[^"]*' % re.escape(pat), lambda m: m.group(1) + c['desc'], head)
    for pat in ('<meta property="og:title" content="', '<meta name="twitter:title" content="'):
        head = re.sub('(%s)[^"]*' % re.escape(pat), lambda m: m.group(1) + c['title'], head)
    head = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + url, head)
    head = re.sub(r'<link rel="canonical"[^>]*>', '<link rel="canonical" href="%s">' % url, head)
    head = re.sub(r'<link rel="alternate" hreflang="(\w+|x-default)" href="[^"]*">', lambda m: '<link rel="alternate" hreflang="%s" href="https://www.alracing.nl%s">' % (m.group(1), PATH['nl'] if m.group(1) in ('nl', 'x-default') else PATH['en'] if m.group(1) == 'en' else PATH['gr']), head)
    head = re.sub(r'<script type="application/ld\+json"[^>]*>.*?</script>\n?', '', head, flags=re.S)
    head = re.sub(r'<script>\(function\(\)\{try\{if\(/bot.*?</script>\n?', '', head, flags=re.S)
    faq = {"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": c['html'],
           "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in c['faq']]}
    head += '<script type="application/ld+json">%s</script>\n' % json.dumps(faq, ensure_ascii=False)
    head += '<script type="application/ld+json">%s</script>\n' % json.dumps({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": c['crumb'], "item": 'https://www.alracing.nl' + ('/' if lang == 'nl' else '/%s/' % lang)},
        {"@type": "ListItem", "position": 2, "name": c['h1'], "item": url}]}, ensure_ascii=False)
    hdr = s[s.index('<header>'):s.index('</header>') + 9]
    home = '/' if lang == 'nl' else '/%s/' % lang
    hdr = re.sub(r'href="#(profile|achievements|calendar|media|social|sponsoring)"', lambda m: 'href="%s#%s"' % (home, m.group(1)), hdr)
    hdr = hdr.replace('<a class="logo" href="#top">', '<a class="logo" href="%s">' % home)
    for l2 in ('nl', 'en', 'gr'):
        hdr = hdr.replace('<a href="%s" hreflang' % ('/' if l2 == 'nl' else '/%s/' % l2), '<a href="%s" hreflang' % PATH[l2])
    ftr = s[s.index('<footer>'):s.index('</footer>') + 9]
    ftr = re.sub(r'href="#(calendar|sponsoring)"', lambda m: 'href="%s#%s"' % (home, m.group(1)), ftr)
    i = s.index('<section id="sponsoring">'); sec = s[i:s.index('</section>', i)]
    benefits = ''.join('<div class="sp-b"><span class="mono">0%d</span><h3>%s</h3><p>%s</p></div>' % (n, esc(key(sec, 'benefit_%d_title' % n)), esc(key(sec, 'benefit_%d_desc' % n))) for n in range(1, 5))
    names = [('Supporter', 'sup'), ('Race Partner', 'race'), ('Partner', 'par'), ('Main Partner', 'main')]
    pk = ''.join('<div class="sp-p"><h3>%s</h3><p class="mono">%s</p><p>%s</p></div>' % (nm, esc(key(sec, 'pp_%s_tag' % k)), esc(key(sec, 'pk_%s_desc' % k))) for nm, k in names)
    faqh = ''.join('<details><summary>%s</summary><p>%s</p></details>' % (esc(q), esc(a)) for q, a in c['faq'])
    mail = 'mailto:info@alracing.nl?subject=%s' % c['mail_subj']
    body = ('<main class="wrap sp-page"><span class="eyebrow">%s</span><h1>%s</h1><p class="sp-lead">%s</p>'
            '<div class="sp-cta"><a class="btn" href="%s">%s</a><a class="btn ghost" href="/documents/Andreas_Lazaridis_Sponsoring_Deck_%s.pdf" target="_blank" rel="noopener">%s</a></div>'
            '<h2>%s</h2><div class="sp-grid">%s</div><h2>%s</h2><div class="sp-grid sp-pk">%s</div><h2>%s</h2><div class="sp-faq">%s</div>'
            '<p class="sp-back"><a href="%s#sponsoring">%s</a></p></main>\n') % (
            esc(c['eyebrow']), esc(c['h1']), esc(c['intro']), mail, esc(c['mail']), DECK[lang], esc(c['deck']),
            esc(c['h_benefits']), benefits, esc(c['h_pk']), pk, esc(c['h_faq']), faqh, home, esc(c['home']))
    scr = re.search(r'<script>\(function\(\)\{var box=document.getElementById\("lang"\).*?</script>', s, re.S)
    out = head + '</head>\n<body>\n' + hdr + '\n' + body + ftr + '\n' + (scr.group(0) if scr else '') + '\n</body>\n</html>\n'
    d = os.path.join(ROOT, *PATH[lang].strip('/').split('/')); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(out)
print('ok')
