// Mentale Modelle – selbst erleben. Drei Aufgaben fürs Handy, ohne Server.
const $ = (s, e = document) => e.querySelector(s);
const buehne = $('#buehne'), zahl = $('#zahl'), titel = $('#titel'), weiter = $('#weiter');
const sek = t => t.toFixed(1).replace('.', ',') + ' s';
const erg = {};                      // Ergebnisse je Aufgabe
let schritt = 0, zeitgeber = [];
const spaeter = (fn, ms) => zeitgeber.push(setTimeout(fn, ms));

const SCHRITTE = [
  { titel: 'Mentale Modelle', bau: start },
  { titel: 'Aufgabe · Tür öffnen', bau: tuer },
  { titel: 'Aufgabe · In den Warenkorb', bau: korb },
  { titel: 'Aufgabe · Antrag senden', bau: antrag },
  { titel: 'Auswertung', bau: ende },
];

function zeige(n) {
  zeitgeber.forEach(clearTimeout); zeitgeber = [];
  schritt = Math.max(0, Math.min(SCHRITTE.length - 1, n));
  const s = SCHRITTE[schritt];
  zahl.textContent = schritt === 0 ? '0/3' : schritt === 4 ? '3/3' : `${schritt}/3`;
  titel.textContent = s.titel;
  weiter.textContent = schritt === 0 ? 'Start →' : schritt === 4 ? 'Nochmal ↺' : 'Weiter →';
  weiter.classList.remove('ruf');
  buehne.innerHTML = ''; s.bau();
}
weiter.onclick = () => zeige(schritt === 4 ? 0 : schritt + 1);

/** Simulierte Website im Rahmen, davor ein Dialog mit der Aufgabe. */
function rahmen(adresse, inhalt, dialog, los) {
  buehne.innerHTML = `<div class="rahmen wartet"><div class="adresse mono"><i></i><i></i><i></i><span>${adresse}</span></div><div class="seite">${inhalt}</div></div>`;
  const r = $('.rahmen');
  frage(r, dialog, los);
  return r;
}
function frage(r, dialog, los) {
  r.classList.add('wartet');
  const d = document.createElement('div'); d.className = 'dialog';
  d.innerHTML = `<span class="mono punkt">${dialog.marke}</span><h2>${dialog.frage}</h2>${dialog.text ? `<p>${dialog.text}</p>` : ''}<button class="knopf">${dialog.knopf || 'Los'}</button>`;
  r.append(d);
  $('button', d).onclick = () => { d.remove(); r.classList.remove('wartet'); los(performance.now()); };
}
/** Auswertung: große Zahl, Aussage, ein Satz, Bild, Knopf. */
function auswertung({ wert, einheit, aussage, satz, bild, extra = '' }) {
  buehne.innerHTML = `<section class="auswertung">
    <div class="mess"><span class="display">${wert}</span><span class="mono">${einheit}</span></div>
    <h2>${aussage}</h2><p>${satz}</p>${extra}
    ${bild ? `<div class="bild"><img src="bild/${bild}.webp" alt=""></div>` : '<div class="bild"></div>'}
    <button class="knopf" id="auf">${schritt === 3 ? 'Zur Auswertung →' : 'Nächste Aufgabe →'}</button></section>`;
  $('#auf').onclick = () => zeige(schritt + 1);
  weiter.classList.add('ruf');
}

/* ───── Start ───── */
function start() {
  buehne.innerHTML = `<section class="blatt"><span class="mono punkt">Mentale Modelle im UX</span><h1>Erleb es<br>selbst.</h1>
    <p>Drei kurze Aufgaben. Jede dauert nur ein paar Sekunden.</p>
    <div class="bild"><img src="bild/kopf.webp" alt=""></div><button class="knopf" id="los">Start →</button></section>`;
  $('#los').onclick = () => zeige(1);
}

/* ───── Aufgabe 1: Tür ───── */
function tuer() {
  let t0 = 0, fertig = false;
  const r = rahmen('tuer.beispiel', `<div class="tuer-feld"><img src="bild/tuer.webp" alt="Tür mit langem Griff"></div>
    <div class="wahl"><button data-w="ziehen">Ziehen</button><button data-w="drücken">Drücken</button><button data-w="schieben">Schieben</button></div>`,
    { marke: 'Aufgabe 1 von 3', frage: 'Öffne die Tür.', text: 'Schau sie dir an und entscheide.', knopf: 'Los' }, t => { t0 = t; });
  $('.wahl', r).onclick = e => {
    const k = e.target.closest('button'); if (!k || fertig) return; fertig = true;
    const zeit = (performance.now() - t0) / 1000, wahl = k.dataset.w, richtig = wahl === 'drücken', bild = $('.tuer-feld img', r);
    bild.classList.add(richtig ? 'auf' : 'rumms');
    erg.tuer = { zeit, wahl, richtig };
    spaeter(() => auswertung({
      wert: sek(zeit), einheit: 'bis zur Entscheidung',
      aussage: richtig ? 'Richtig. Die Tür will gedrückt werden.' : `Rumms. Du wolltest ${wahl}, die Tür will gedrückt werden.`,
      satz: 'Der lange Griff sagt „zieh“. Das ist ein falscher Signifier: Der Fehler liegt an der Tür, nicht an dir.',
      bild: 'tuer-schild',
    }), richtig ? 900 : 1000);
  };
}

/* ───── Aufgabe 2: Warenkorb ───── */
const WAREN = [['rucksack', 'Rucksack', '89 €'], ['kopfhoerer', 'Kopfhörer', '129 €'], ['lampe', 'Lampe', '59 €'], ['becher', 'Becher', '24 €']];
const KORB_SVG = '<svg viewBox="0 0 24 24"><path d="M2 3h3l3 12h11l2-8H7"/><circle cx="9" cy="19" r="1.6"/><circle cx="18" cy="19" r="1.6"/></svg>';
function shop(mit) {
  return `<div class="shop ${mit ? 'mit' : 'ohne'}" style="display:contents"><div class="shop-kopf"><b>DEPOT.</b>${mit ? '' : '<span class="mono">Suche</span><span class="mono">Konto</span>'}<span class="korb mono">${KORB_SVG}Korb <b id="zaehler">0</b></span></div>
    <div class="waren">${WAREN.map(([id, name, preis]) => `<div class="ware" data-p="${id}"><div class="b"><img src="bild/${id}.webp" alt=""></div>
      ${mit ? `<div class="zeile"><span class="n">${name}</span><span class="p mono">${preis}</span></div><span class="k mono" data-kauf>In den Korb <span>+</span></span>`
            : `<span class="n">${name}</span><span class="p">${preis}</span><span class="k" data-kauf>Hinzufügen</span>`}</div>`).join('')}</div></div>`;
}
function korb() {
  const zeiten = [0, 0], daneben = [0, 0]; let runde = 0, t0 = 0, laeuft = false;
  const r = rahmen('depot.beispiel', shop(false), { marke: 'Aufgabe 2 von 3 · Runde 1', frage: 'Leg den Rucksack in den Warenkorb.', text: 'Zwei Runden, gleiche Seite.', knopf: 'Los' }, t => { t0 = t; laeuft = true; });
  $('.seite', r).onclick = e => {
    if (!laeuft) return;
    const k = e.target.closest('[data-kauf]');
    if (!k || k.closest('.ware').dataset.p !== 'rucksack') { daneben[runde]++; return; }
    laeuft = false; zeiten[runde] = (performance.now() - t0) / 1000;
    if (runde === 0) {
      runde = 1; $('.seite', r).innerHTML = shop(true);
      frage(r, { marke: 'Runde 2', frage: 'Nochmal: Rucksack in den Warenkorb.', text: `Runde 1: ${sek(zeiten[0])}, ${daneben[0]} Fehltipps.`, knopf: 'Los' }, t => { t0 = t; laeuft = true; });
      return;
    }
    k.classList.add('drin'); k.firstChild.textContent = '✓ Im Korb '; $('#zaehler', r).textContent = '1';
    erg.korb = { zeiten, daneben };
    const max = Math.max(...zeiten), mal = (zeiten[0] / Math.max(zeiten[1], .05)).toFixed(1).replace('.', ',');
    spaeter(() => {
      auswertung({
        wert: mal + '×', einheit: zeiten[0] > zeiten[1] ? 'schneller mit Signifier' : 'Verhältnis Runde 1 zu 2',
        aussage: 'Gleiche Seite. Nur der Knopf sieht jetzt aus wie ein Knopf.',
        satz: 'In Runde 1 sahen Name, Preis und „Hinzufügen“ gleich aus. Erst die Knopfform zeigt, wo man tippen muss.',
        extra: `<div class="balken"><div><span class="mono">Ohne Signifier</span><i style="--b:${zeiten[0] / max * 100}%"></i><b>${sek(zeiten[0])}</b></div><div><span class="mono">Mit Signifier</span><i class="gut" style="--b:${zeiten[1] / max * 100}%"></i><b>${sek(zeiten[1])}</b></div></div><p class="mono">Fehltipps: ${daneben[0]} ohne · ${daneben[1]} mit</p>`,
      });
    }, 800);
  };
}

/* ───── Aufgabe 3: Formular ───── */
function antrag() {
  let n = 0, offen = false, zu = false;
  const r = rahmen('aumki.beispiel/antrag', `<div class="formular"><span class="mono punkt">Schritt 3 von 3</span><h2>Antrag auf Förderung.</h2>
    <div class="feld"><span class="mono">Name</span><b>Alex Beispiel</b></div><div class="feld"><span class="mono">Hochschule</span><b>FH Münster</b></div><div class="feld"><span class="mono">Vorhaben</span><b>Abschlussarbeit mit KI</b></div>
    <button class="senden" id="senden">Antrag senden</button></div>`,
    { marke: 'Aufgabe 3 von 3', frage: 'Schick den Antrag ab.', text: 'Alles ist schon ausgefüllt.', knopf: 'Los' }, () => { offen = true; });
  $('#senden', r).onclick = () => {
    if (!offen || zu) return; n++;
    if (n > 1) return;
    spaeter(() => {
      zu = true; erg.antrag = { tipps: n };
      auswertung({
        wert: n + '×', einheit: 'getippt in 3 Sekunden',
        aussage: n > 1 ? `${n} Anträge verschickt.` : 'Einmal getippt. Und gezweifelt?',
        satz: 'Der Knopf hat nicht geantwortet. Ohne Feedback weiß niemand, ob es geklappt hat, also tippt man nochmal.',
        extra: '<div class="probe"><span class="mono punkt">So fühlt es sich richtig an</span><button class="senden mit" id="probe">Antrag senden</button></div>',
        bild: 'schalter',
      });
      const p = $('#probe'); p.onclick = () => { if (p.classList.contains('ok') || p.classList.contains('laedt')) return; p.classList.add('laedt'); spaeter(() => { p.classList.remove('laedt'); p.classList.add('ok'); p.textContent = '✓ Antrag gesendet'; }, 1000); };
    }, 3000);
  };
}

/* ───── Ende ───── */
function ende() {
  const t = erg.tuer, k = erg.korb, a = erg.antrag, aus = '–';
  buehne.innerHTML = `<section class="blatt"><span class="mono punkt">Deine drei Ergebnisse</span><h1>Geschafft.</h1>
    <div class="liste">
      <div><span><span class="mono">Tür</span><br>${t ? (t.richtig ? 'richtig gedrückt' : `wollte ${t.wahl}`) : 'übersprungen'}</span><b>${t ? sek(t.zeit) : aus}</b></div>
      <div><span><span class="mono">Warenkorb</span><br>${k ? `ohne ${sek(k.zeiten[0])} · mit ${sek(k.zeiten[1])}` : 'übersprungen'}</span><b>${k ? (k.zeiten[0] / Math.max(k.zeiten[1], .05)).toFixed(1).replace('.', ',') + '×' : aus}</b></div>
      <div><span><span class="mono">Antrag</span><br>${a ? 'Tipps ohne Rückmeldung' : 'übersprungen'}</span><b>${a ? a.tipps + '×' : aus}</b></div>
    </div>
    <p>Dreimal dasselbe: Dein Kopf sagt vorher, was passiert. Die Oberfläche bestätigt es oder nicht.</p>
    <div class="bild"><img src="bild/kopf.webp" alt=""></div>
    <span class="mono klein">Zeichnungen KI-generiert · Code mit KI erstellt</span></section>`;
}

zeige(0);
