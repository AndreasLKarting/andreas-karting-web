/* Race data page: extra texts (nl / en / el). Missing keys fall back to English. */
window.RD_TX = {
  en: {
    sdT: "Session details", sdKart: "Kart", sdEnv: "Conditions", na: "N/A",
    kCat: "Category", kEng: "Engine", kNo: "Kart number", kChassis: "Chassis",
    cWeather: "Weather", cAir: "Air temperature", cTrack: "Track temperature", cCond: "Track condition", cWind: "Wind speed", cDir: "Direction",
    kpiTheo: "Theoretical best", kpiBest5: "Best 5 average", kpiCons: "Consistency", kpiTop: "Top speed",
    tgM: "Measured", tgG: "GPS", tgC: "Calculated",
    tipFast: "The fastest lap time of the session, as timed from the GPS start/finish line.",
    tipTheo: "Sum of the best S1, S2 and S3 from the clean laps. The sectors are three equal-distance thirds of the lap, so this is an estimate of what a perfect lap could be.",
    tipAvg: "Mean lap time of the clean laps.",
    tipB5: "Mean of the five fastest clean laps (or all clean laps if there are fewer than five).",
    tipCons: "Standard deviation of the clean lap times: how far laps typically stray from the average. Smaller means more consistent. Lap-to-lap change is the mean absolute difference between consecutive clean laps, as a percentage of the average lap.",
    tipTop: "Highest GPS speed measured on any lap. GPS speed is accurate to roughly 1 km/h.",
    tipClean: "A clean lap is no more than 8% slower than the fastest lap. This excludes out-laps, in-laps and slow laps.",
    cleanOf: "{a} clean laps of {b} total", legend: "Data type",
    vsFastest: "vs fastest", consSub: "{p}% of the average lap · lap-to-lap change {l}%", b5Sub: "+{p}% vs fastest lap", theoSub2: "{x} s ({y}%) left on the table",
    sdOpen: "Session details", sdMissing: "Not recorded"
  },
  nl: {
    sdT: "Sessiedetails", sdKart: "Kart", sdEnv: "Omstandigheden", na: "n.v.t.",
    kCat: "Categorie", kEng: "Motor", kNo: "Kartnummer", kChassis: "Chassis",
    cWeather: "Weer", cAir: "Luchttemperatuur", cTrack: "Baantemperatuur", cCond: "Baanconditie", cWind: "Windsnelheid", cDir: "Richting",
    kpiTheo: "Theoretisch beste", kpiBest5: "Gemiddelde beste 5", kpiCons: "Consistentie", kpiTop: "Topsnelheid",
    tgM: "Gemeten", tgG: "GPS", tgC: "Berekend",
    tipFast: "De snelste rondetijd van de sessie, getimed op de start/finishlijn via GPS.",
    tipTheo: "Som van de beste S1, S2 en S3 uit de schone ronden. De sectoren zijn drie even lange delen van de ronde, dus dit is een schatting van een perfecte ronde.",
    tipAvg: "Gemiddelde rondetijd van de schone ronden.",
    tipB5: "Gemiddelde van de vijf snelste schone ronden (of alle schone ronden als het er minder dan vijf zijn).",
    tipCons: "Standaarddeviatie van de schone rondetijden: hoe ver ronden gemiddeld afwijken van het gemiddelde. Kleiner is consistenter. Verschil tussen ronden is het gemiddelde absolute verschil tussen opeenvolgende schone ronden, als percentage van de gemiddelde ronde.",
    tipTop: "Hoogste GPS-snelheid op welke ronde dan ook. GPS-snelheid is ongeveer 1 km/u nauwkeurig.",
    tipClean: "Een schone ronde is maximaal 8% trager dan de snelste ronde. Dit sluit uit-, in- en trage ronden uit.",
    cleanOf: "{a} schone ronden van {b} totaal", legend: "Soort gegeven",
    vsFastest: "t.o.v. snelste", consSub: "{p}% van de gemiddelde ronde · verschil tussen ronden {l}%", b5Sub: "+{p}% t.o.v. snelste ronde", theoSub2: "{x} s ({y}%) blijft liggen",
    sdOpen: "Sessiedetails", sdMissing: "Niet vastgelegd"
  },
  el: {
    sdT: "Λεπτομέρειες συνεδρίας", sdKart: "Kart", sdEnv: "Συνθήκες", na: "Μ/Δ",
    kCat: "Κατηγορία", kEng: "Κινητήρας", kNo: "Αριθμός kart", kChassis: "Σασί",
    cWeather: "Καιρός", cAir: "Θερμοκρασία αέρα", cTrack: "Θερμοκρασία πίστας", cCond: "Κατάσταση πίστας", cWind: "Ταχύτητα ανέμου", cDir: "Κατεύθυνση",
    kpiTheo: "Θεωρητικά καλύτερος", kpiBest5: "Μέσος όρος καλύτερων 5", kpiCons: "Σταθερότητα", kpiTop: "Μέγιστη ταχύτητα",
    tgM: "Μετρημένο", tgG: "GPS", tgC: "Υπολογισμένο",
    tipFast: "Ο ταχύτερος γύρος της συνεδρίας, χρονομετρημένος στη γραμμή εκκίνησης/τερματισμού μέσω GPS.",
    tipTheo: "Άθροισμα των καλύτερων S1, S2 και S3 από τους καθαρούς γύρους. Οι τομείς είναι τρία ίσα τμήματα του γύρου, άρα πρόκειται για εκτίμηση ενός τέλειου γύρου.",
    tipAvg: "Μέσος χρόνος των καθαρών γύρων.",
    tipB5: "Μέσος όρος των πέντε ταχύτερων καθαρών γύρων (ή όλων, αν είναι λιγότεροι από πέντε).",
    tipCons: "Τυπική απόκλιση των καθαρών χρόνων γύρου: πόσο απομακρύνονται οι γύροι από τον μέσο όρο. Μικρότερη τιμή σημαίνει μεγαλύτερη σταθερότητα. Η μεταβολή μεταξύ γύρων είναι η μέση απόλυτη διαφορά διαδοχικών καθαρών γύρων ως ποσοστό του μέσου γύρου.",
    tipTop: "Υψηλότερη ταχύτητα GPS σε οποιονδήποτε γύρο. Η ταχύτητα GPS έχει ακρίβεια περίπου 1 χλμ/ώρα.",
    tipClean: "Καθαρός γύρος είναι αυτός που είναι έως 8% πιο αργός από τον ταχύτερο. Εξαιρούνται οι γύροι εξόδου, εισόδου και οι αργοί γύροι.",
    cleanOf: "{a} καθαροί γύροι από {b} συνολικά", legend: "Είδος δεδομένου",
    vsFastest: "έναντι ταχύτερου", consSub: "{p}% του μέσου γύρου · μεταβολή μεταξύ γύρων {l}%", b5Sub: "+{p}% έναντι ταχύτερου γύρου", theoSub2: "{x} s ({y}%) χάνονται",
    sdOpen: "Λεπτομέρειες συνεδρίας", sdMissing: "Δεν καταγράφηκε"
  }
};
