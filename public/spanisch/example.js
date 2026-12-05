const exampleGap = '___';
const haberAuxiliaryExample = ['perdido las llaves', 'die Schlüssel verlieren'];

const germanSubjects = ['ich', 'du', 'du', 'er', 'wir', 'ihr', 'sie'];
const germanReflexives = ['mich', 'dich', 'dich', 'sich', 'uns', 'euch', 'sich'];
const germanDatives = ['mir', 'dir', 'dir', 'sich', 'uns', 'euch', 'sich'];
const germanPersonSlots = [0, 1, 1, 2, 3, 4, 3];

// Strong and irregular forms used by the German phrases, keyed by the verb without a separable prefix.
// The second entry holds singular present forms where they differ from the regular endings.
const germanVerbs = {
  beginnen: ['begonnen'],
  bekommen: ['bekommen'],
  besitzen: ['besessen'],
  biegen: ['gebogen'],
  bieten: ['geboten', [], 'biete'],
  bitten: ['gebeten'],
  bleiben: ['geblieben'],
  brechen: ['gebrochen', ['breche', 'brichst', 'bricht'], 'brich'],
  bringen: ['gebracht'],
  denken: ['gedacht'],
  entkommen: ['entkommen'],
  erhalten: ['erhalten', ['erhalte', 'erhältst', 'erhält'], 'erhalte'],
  erkennen: ['erkannt'],
  erstehen: ['erstanden'],
  erweisen: ['erwiesen'],
  erziehen: ['erzogen'],
  essen: ['gegessen', ['esse', 'isst', 'isst'], 'iss'],
  fahren: ['gefahren', ['fahre', 'fährst', 'fährt'], 'fahr'],
  fallen: ['gefallen', ['falle', 'fällst', 'fällt'], 'fall'],
  fangen: ['gefangen', ['fange', 'fängst', 'fängt'], 'fang'],
  finden: ['gefunden'],
  fliegen: ['geflogen'],
  fliehen: ['geflohen'],
  geben: ['gegeben', ['gebe', 'gibst', 'gibt'], 'gib'],
  gefallen: ['gefallen', ['gefalle', 'gefällst', 'gefällt'], 'gefall'],
  gehen: ['gegangen'],
  genießen: ['genossen'],
  geschehen: ['geschehen', ['geschehe', 'geschiehst', 'geschieht']],
  gestehen: ['gestanden'],
  gewinnen: ['gewonnen'],
  haben: ['gehabt', ['habe', 'hast', 'hat'], 'hab'],
  halten: ['gehalten', ['halte', 'hältst', 'hält'], 'halte'],
  heben: ['gehoben'],
  helfen: ['geholfen', ['helfe', 'hilfst', 'hilft'], 'hilf'],
  kommen: ['gekommen'],
  können: ['gekonnt', ['kann', 'kannst', 'kann'], 'kann'],
  laden: ['geladen', ['lade', 'lädst', 'lädt'], 'lade'],
  laufen: ['gelaufen', ['laufe', 'läufst', 'läuft'], 'lauf'],
  leiden: ['gelitten'],
  leihen: ['geliehen'],
  lesen: ['gelesen', ['lese', 'liest', 'liest'], 'lies'],
  lügen: ['gelogen'],
  meiden: ['gemieden'],
  messen: ['gemessen', ['messe', 'misst', 'misst'], 'miss'],
  müssen: ['gemusst', ['muss', 'musst', 'muss'], 'musst'],
  nehmen: ['genommen', ['nehme', 'nimmst', 'nimmt'], 'nimm'],
  raten: ['geraten', ['rate', 'rätst', 'rät'], 'rate'],
  rufen: ['gerufen'],
  schaffen: ['geschafft'],
  schieben: ['geschoben'],
  schlafen: ['geschlafen', ['schlafe', 'schläfst', 'schläft'], 'schlaf'],
  schlagen: ['geschlagen', ['schlage', 'schlägst', 'schlägt'], 'schlag'],
  schließen: ['geschlossen'],
  schneiden: ['geschnitten'],
  schreiben: ['geschrieben'],
  schweigen: ['geschwiegen'],
  schwimmen: ['geschwommen'],
  sehen: ['gesehen', ['sehe', 'siehst', 'sieht'], 'sieh'],
  sein: ['gewesen', ['bin', 'bist', 'ist', 'sind', 'seid'], 'sei'],
  singen: ['gesungen'],
  sprechen: ['gesprochen', ['spreche', 'sprichst', 'spricht'], 'sprich'],
  springen: ['gesprungen'],
  steigen: ['gestiegen'],
  stoßen: ['gestoßen', ['stoße', 'stößt', 'stößt'], 'stoß'],
  streichen: ['gestrichen'],
  streiten: ['gestritten'],
  tragen: ['getragen', ['trage', 'trägst', 'trägt'], 'trag'],
  treffen: ['getroffen', ['treffe', 'triffst', 'trifft'], 'triff'],
  trinken: ['getrunken'],
  tun: ['getan', ['tue', 'tust', 'tut', 'tun', 'tut'], 'tu'],
  unterhalten: ['unterhalten', ['unterhalte', 'unterhältst', 'unterhält'], 'unterhalte'],
  unterscheiden: ['unterschieden'],
  unterschreiben: ['unterschrieben'],
  verbinden: ['verbunden'],
  vergessen: ['vergessen', ['vergesse', 'vergisst', 'vergisst'], 'vergiss'],
  vergleichen: ['verglichen'],
  verlassen: ['verlassen', ['verlasse', 'verlässt', 'verlässt'], 'verlass'],
  verlieren: ['verloren'],
  verschwinden: ['verschwunden'],
  versprechen: ['versprochen', ['verspreche', 'versprichst', 'verspricht'], 'versprich'],
  verstehen: ['verstanden'],
  vertreten: ['vertreten', ['vertrete', 'vertrittst', 'vertritt'], 'vertritt'],
  wachsen: ['gewachsen', ['wachse', 'wächst', 'wächst'], 'wachs'],
  waschen: ['gewaschen', ['wasche', 'wäschst', 'wäscht'], 'wasch'],
  wenden: ['gewandt'],
  werden: ['worden', ['werde', 'wirst', 'wird', 'werden', 'werdet'], 'werde'],
  werfen: ['geworfen', ['werfe', 'wirfst', 'wirft'], 'wirf'],
  wiegen: ['gewogen'],
  wissen: ['gewusst', ['weiß', 'weißt', 'weiß'], 'wisse'],
  wollen: ['gewollt', ['will', 'willst', 'will'], 'wolle'],
  ziehen: ['gezogen'],
  zwingen: ['gezwungen']
};

const germanPast = {
  sein: ['war', 'warst', 'war', 'waren', 'wart'],
  haben: ['hatte', 'hattest', 'hatte', 'hatten', 'hattet'],
  können: ['konnte', 'konntest', 'konnte', 'konnten', 'konntet'],
  müssen: ['musste', 'musstest', 'musste', 'mussten', 'musstet'],
  wissen: ['wusste', 'wusstest', 'wusste', 'wussten', 'wusstet'],
  wollen: ['wollte', 'wolltest', 'wollte', 'wollten', 'wolltet']
};

const germanConditional = {
  sein: ['wäre', 'wärst', 'wäre', 'wären', 'wärt'],
  haben: ['hätte', 'hättest', 'hätte', 'hätten', 'hättet'],
  können: ['könnte', 'könntest', 'könnte', 'könnten', 'könntet'],
  müssen: ['müsste', 'müsstest', 'müsste', 'müssten', 'müsstet'],
  wollen: ['wollte', 'wolltest', 'wollte', 'wollten', 'wolltet'],
  werden: ['würde', 'würdest', 'würde', 'würden', 'würdet']
};

const germanPerfectWithSein = new Set([
  'abbiegen', 'ankommen', 'aufbrechen', 'auffallen', 'auftauchen', 'aufwachsen',
  'bleiben', 'entkommen', 'entlangfahren', 'entlanggehen', 'entlangreisen', 'fahren',
  'fallen', 'fliegen', 'fliehen', 'folgen', 'gehen', 'geschehen', 'hereinkommen',
  'hinuntergehen', 'joggen', 'kommen', 'laufen', 'nachfolgen', 'schwimmen',
  'segeln', 'sein', 'spazieren', 'springen', 'steigen', 'verschwinden', 'vorbeikommen',
  'weitergehen', 'werden', 'wiedererstehen', 'zurückkehren'
]);
const germanModals = new Set(['können', 'müssen', 'wollen']);

function germanForms(base, slot) {
  const [participle, present, imperative] = germanVerbs[base] ?? [];
  const stem = base.replace(/(?:en|n)$/u, '');
  const needsE = /(?:[dt]|chn|[^aeiouäöühlrmn][mn])$/u.test(stem);
  const secondEnding = needsE ? 'est' : /[sxzß]$/u.test(stem) ? 't' : 'st';
  const thirdEnding = needsE ? 'et' : 't';
  const firstStem = /eln$/u.test(base) ? stem.replace(/el$/u, 'l') : stem;
  const endings = [firstStem + 'e', stem + secondEnding, stem + thirdEnding, base, stem + thirdEnding];
  const withoutGe = /^(?:be|emp|ent|er|ge|ver|zer)|ieren$/u.test(base);
  return {
    present: present?.[slot] ?? endings[slot],
    imperative: imperative ?? (needsE ? stem + 'e' : stem),
    participle: participle ?? (withoutGe ? '' : 'ge') + stem + thirdEnding
  };
}

function germanClause(phrase, person, mode, { subject = germanSubjects[person], lead = '', subordinate = false,
  negative = false, aspect = '' } = {}) {
  const [, middle, infinitive, tail = ''] = phrase.match(/^([^,]*?)([^\s,]+)(, .+)?$/u);
  const parts = infinitive.split('|');
  const base = parts.pop();
  const separable = parts.join('');
  const verb = separable + base;
  const slot = germanPersonSlots[person];
  const forms = germanForms(base, slot);
  let complement = middle.replace(/@dat/gu, germanDatives[person]).replace(/@/gu, germanReflexives[person]);
  if (negative && !complement.includes('!')) complement += ' !';
  complement = complement.replace('!', negative ? 'nicht' : '').replace(/\s+/gu, ' ').trim();

  const modal = germanModals.has(base);
  const auxiliary = germanPerfectWithSein.has(verb) ? 'sein' : 'haben';
  const participle = separable + forms.participle;
  let finite = forms.present;
  let end = separable;

  switch (mode) {
    case 'command':
      if (person === 1 || person === 2) {
        subject = '';
        finite = forms.imperative;
      } else if (person === 5) {
        subject = '';
      } else {
        subject = person === 4 ? 'wir' : 'Sie';
        finite = base === 'sein' ? 'seien' : base;
      }
      break;
    case 'past':
      if (germanPast[base]) finite = germanPast[base][slot];
      else {
        finite = germanForms(auxiliary, slot).present;
        end = participle;
      }
      break;
    case 'future':
      finite = germanForms('werden', slot).present;
      end = verb;
      break;
    case 'conditional':
      if (base !== 'werden' && germanConditional[base]) finite = germanConditional[base][slot];
      else {
        finite = germanConditional.werden[slot];
        end = verb;
      }
      break;
    case 'perfect':
    case 'pastPerfect':
    case 'wouldHave':
    case 'futurePerfect': {
      const auxiliaryForms = { perfect: germanForms(auxiliary, slot).present,
        pastPerfect: germanPast[auxiliary][slot], wouldHave: germanConditional[auxiliary][slot],
        futurePerfect: germanForms('werden', slot).present };
      finite = auxiliaryForms[mode];
      end = modal ? verb : participle;
      if (mode === 'futurePerfect') end += ' ' + auxiliary;
      break;
    }
  }

  if (aspect === 'ongoing') {
    const ongoingFinite = { present: germanForms('sein', slot).present, past: germanPast.sein[slot],
      future: germanForms('werden', slot).present, conditional: germanConditional.sein[slot] };
    const zuInfinitive = separable ? separable + 'zu' + base : 'zu ' + base;
    const ongoingEnd = mode === 'future' ? 'dabei sein' : 'dabei';
    return [lead, ...(lead ? [ongoingFinite[mode], subject] : [subject, ongoingFinite[mode]]),
      'gerade ' + ongoingEnd + ',', complement, zuInfinitive].filter(Boolean).join(' ') + tail;
  }

  if (aspect === 'currently') complement = ['gerade', complement].filter(Boolean).join(' ');

  let words;
  if (subordinate) {
    const modalPerfect = modal && ['perfect', 'pastPerfect', 'wouldHave'].includes(mode);
    if (modalPerfect) {
      // The finite auxiliary precedes both infinitives in subordinate clauses.
      const lastSpace = complement.lastIndexOf(' ');
      words = [subject, complement.slice(0, lastSpace), finite, complement.slice(lastSpace + 1), end];
    } else {
      words = end === separable ? [subject, complement, end + finite] : [subject, complement, end, finite];
    }
  } else if (mode === 'command' || lead) {
    words = [lead, finite, subject, complement, end];
  } else {
    words = [subject, finite, complement, end];
  }
  return words.filter(Boolean).join(' ') + tail;
}

function exampleEnding(sentence) {
  return sentence[0].toUpperCase() + sentence.slice(1) + '.';
}

function exampleContext(card) {
  const { verb, tenseKey, personIndex: person } = card;
  const command = tenseKey === 'cmd' || tenseKey === 'cmdNeg';
  const progressive = tenseKey.startsWith('prog');

  switch (verb) {
    case 'estar':
      if (tenseKey === 'cmd') return ['aquí a las ocho, por favor', 'bitte um acht hier sein'];
      if (tenseKey === 'cmdNeg') return ['al sol al mediodía', 'mittags ! in der Sonne sein'];
      if (progressive) return ['más tiempo en casa de lo habitual', 'öfter als sonst zu Hause sein'];
      break;
    case 'ser':
      if (command || progressive) {
        return [person >= 4 ? 'amables con los vecinos' : 'amable con los vecinos',
          'zu den Nachbarn ! freundlich sein'];
      }
      break;
    case 'llover':
      if (person === 3 && !command) return ['a cántaros', 'in Strömen regnen', 'es'];
      break;
    case 'nacer':
      if (command) return ['de las cenizas', '! aus der Asche wieder|erstehen'];
      break;
    case 'ocurrir':
      if (person === 3 && !command) return ['sin previo aviso', 'ohne Vorwarnung geschehen', 'das'];
      if (person === 6 && !command) return ['sin previo aviso', 'ohne Vorwarnung geschehen', 'diese Vorfälle'];
      break;
    case 'haber':
      if (command) return ['por cierto ese rumor', 'das Gerücht ! für wahr halten'];
      if (person === 3 && (progressive || tenses.get(tenseKey)[2])) {
        return ['problemas con el agua', 'Probleme mit dem Wasser geben', 'es'];
      }
      if (!progressive && !tenses.get(tenseKey)[2]) return haberAuxiliaryExample;
      break;
    case 'poder':
      if (command) return ['abrir la ventana sin ayuda', 'es schaffen, das Fenster ohne Hilfe zu öffnen'];
      break;
    case 'querer':
      if (command) return ['a los amigos de verdad', 'die wahren Freunde lieb|haben'];
      break;
  }
  return verbExamples[verb];
}

function cardExample(card) {
  const { verb, tenseKey, personIndex: person } = card;
  const context = exampleContext(card);
  const [suffix, phrase, subject] = context;
  const slot = exampleGap + ' ' + suffix;
  const german = (mode, options) => germanClause(phrase, person, mode, { subject, ...options });
  const dependent = (mode) => german(mode, { subordinate: true });

  const auxiliaryHaber = context === haberAuxiliaryExample;
  const progressive = tenseKey.startsWith('prog');
  let aspect = '';
  if (progressive && verb !== 'estar') {
    aspect = ['haber', 'llover', 'ocurrir', 'poder', 'querer', 'ser', 'soler'].includes(verb) ? 'currently' : 'ongoing';
  }

  let spanish = slot;
  let translation;
  switch (tenseKey) {
    case 'cmd':
    case 'cmdNeg':
      translation = german('command', { negative: tenseKey === 'cmdNeg' });
      break;
    case 'pret':
    case 'perfPret':
      if (auxiliaryHaber || tenseKey === 'perfPret') {
        spanish = 'Apenas ' + slot + ', sonó el teléfono';
        translation = 'Sobald ' + dependent('pastPerfect') + ', klingelte das Telefon';
      } else {
        translation = german('past');
      }
      break;
    case 'imp':
    case 'progImp':
      spanish = 'En aquella época, ' + slot;
      translation = german(auxiliaryHaber ? 'pastPerfect' : 'past', { lead: 'Damals', aspect });
      break;
    case 'progPret':
      spanish = 'En ese momento, ' + slot;
      translation = german('past', { lead: 'In dem Moment', aspect });
      break;
    case 'cond':
    case 'progCond':
    case 'perfCond':
      spanish = 'En ese caso, ' + slot;
      translation = german(tenseKey === 'perfCond' || auxiliaryHaber ? 'wouldHave' : 'conditional',
        { lead: 'In dem Fall', aspect });
      break;
    case 'fut':
    case 'progFut':
    case 'perfFut':
      spanish = (tenseKey === 'progFut' ? 'A esa hora, ' : 'Para entonces, ') + slot;
      translation = german(tenseKey === 'perfFut' || auxiliaryHaber ? 'futurePerfect' : 'future',
        { lead: tenseKey === 'progFut' ? 'Um diese Zeit' : tenseKey === 'perfFut' || auxiliaryHaber ? 'Bis dahin' : 'Dann',
          aspect });
      break;
    case 'sub':
    case 'perfSub':
      spanish = 'Es posible que ' + slot;
      translation = 'Es ist möglich, dass ' + dependent(tenseKey === 'perfSub' || auxiliaryHaber ? 'perfect' : 'present');
      break;
    case 'subRa':
    case 'subSe':
    case 'perfSubRa':
    case 'perfSubSe':
      spanish = 'Si ' + slot + ', todo sería distinto';
      translation = 'Wenn ' + dependent(auxiliaryHaber || tenseKey.startsWith('perf') ? 'wouldHave' : 'conditional')
        + ', wäre alles anders';
      break;
    case 'subFut':
    case 'perfSubFut':
      spanish = 'Si ' + slot + ', habrá consecuencias';
      translation = 'Falls ' + dependent(auxiliaryHaber || tenseKey === 'perfSubFut' ? 'perfect' : 'present')
        + ', wird das Folgen haben';
      break;
    case 'perfImp':
      translation = german('pastPerfect');
      break;
    case 'perfPres':
      translation = german('perfect');
      break;
    default:
      translation = german(auxiliaryHaber ? 'perfect' : 'present', { aspect });
  }

  return { spanish: exampleEnding(spanish), german: exampleEnding(translation) };
}
