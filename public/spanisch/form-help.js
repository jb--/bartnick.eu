// A regular model supplies the endings for all seven person slots, including vos.
const regularModels = { ar: 'hablar', er: 'comer', ir: 'vivir' };
const pastSubEndings = {
  subRa: ['ra', 'ras', 'ras', 'ra', 'ramos', 'rais', 'ran'],
  subSe: ['se', 'ses', 'ses', 'se', 'semos', 'seis', 'sen'],
  subFut: ['re', 'res', 'res', 're', 'remos', 'reis', 'ren']
};
const tenseUsage = {
  pres: ['Für Gegenwärtiges und Gewohnheiten.', 'Trabajo aquí todos los días.'],
  pret: ['Für abgeschlossene Ereignisse in einem begrenzten Zeitraum.', 'Ayer vendí mi coche.'],
  imp: ['Für Gewohnheiten oder Hintergrundsituationen in der Vergangenheit.', 'De niño vivía en Sevilla.'],
  cond: ['Für eine hypothetische Folge oder eine höfliche Bitte.', 'Con más tiempo viajaría a Perú.'],
  fut: ['Für Vorhersagen oder Vermutungen.', 'Mañana llegará Ana.'],
  sub: ['Nach Ausdrücken des Wunsches oder Zweifels.', 'Espero que llegues pronto.'],
  subRa: ['Für eine vorgestellte Bedingung in der Gegenwart.', 'Si estuviera en casa, todo sería distinto.'],
  subSe: ['Für eine vorgestellte Bedingung, gleichbedeutend mit der Form auf -ra.', 'Si estuviese en casa, todo sería distinto.'],
  cmd: ['Für direkte Aufforderungen.', 'Abre la ventana, por favor.'],
  cmdNeg: ['Für Verbote und verneinte Aufforderungen.', 'No abras la ventana.'],
  progPres: ['Für einen gerade laufenden Vorgang.', 'Estoy leyendo un libro.'],
  progPret: ['Für einen laufenden Vorgang in einem abgeschlossenen Zeitraum.', 'Estuve trabajando toda la tarde.'],
  progImp: ['Für einen Vorgang, der zu einem vergangenen Zeitpunkt gerade lief.', 'Estaba leyendo cuando sonó el teléfono.'],
  progCond: ['Für einen unter einer Bedingung laufenden Vorgang.', 'Sin tu ayuda, todavía estaría buscando.'],
  progFut: ['Für einen Vorgang, der zu einem zukünftigen Zeitpunkt gerade läuft.', 'Mañana a esta hora estaré viajando.'],
  perfPres: ['Für Vergangenes mit Gegenwartsbezug.', 'Esta semana he leído dos libros.'],
  perfImp: ['Für etwas, das vor einem anderen vergangenen Ereignis geschehen war.', 'Cuando llegué, Ana ya había salido.'],
  perfCond: ['Für eine hypothetische Folge in der Vergangenheit.', 'Con más tiempo habría terminado.'],
  perfFut: ['Für etwas, das bis zu einem zukünftigen Zeitpunkt abgeschlossen sein wird.', 'Para el lunes habré terminado.'],
  perfSub: ['Für ein abgeschlossenes Geschehen nach Ausdrücken etwa der Freude oder des Zweifels.', 'Me alegra que hayas venido.'],
  perfSubRa: ['Für eine unerfüllte vergangene Bedingung. Die Folge im Beispiel betrifft die Gegenwart.', 'Si hubiera estado en casa, todo sería distinto.'],
  perfSubSe: ['Für eine unerfüllte vergangene Bedingung, auch mit gegenwärtiger Folge.', 'Si hubiese estado en casa, todo sería distinto.'],
  perfPret: ['Literarisch für ein Ereignis unmittelbar vor einem anderen vergangenen Ereignis.', 'Cuando hubo terminado, salió.'],
  subFut: ['Heute vor allem in festen Wendungen und älterer Rechtssprache für einen möglichen künftigen Fall.', 'Sea lo que fuere, seguiremos.'],
  perfSubFut: ['In älterer Rechtssprache für ein im angenommenen Fall bereits abgeschlossenes Geschehen.', 'Quien hubiere cometido el delito responderá ante el juez.']
};

function bareForm(form) {
  return form.replace(/^(me|te|se|nos|os) /u, '');
}

function stemChange(stem, actual) {
  if (normaliseAnswer(stem, false) === normaliseAnswer(actual, false)) return 'Akzent im Stamm';
  for (const [from, to] of [['c', 'qu'], ['g', 'gu'], ['z', 'c'], ['g', 'j'], ['gu', 'g'], ['c', 'z']]) {
    if (stem.endsWith(from) && stem.slice(0, -from.length) + to === actual) return 'Schreibänderung';
  }
  for (const [from, to] of [['e', 'ie'], ['e', 'i'], ['o', 'ue'], ['o', 'u'], ['u', 'ue']]) {
    const pos = stem.lastIndexOf(from);
    if (pos >= 0 && stem.slice(0, pos) + to + stem.slice(pos + 1) === actual) return 'Stammwechsel';
  }
  return 'Abweichender Stamm';
}

function simpleFormation(verb, key, person, surface) {
  const infinitive = verb.replace(/se$/u, '');
  const group = infinitive.slice(-2).replace('ír', 'ir');
  const model = regularModels[group];
  const stem = infinitive.slice(0, -2);
  const word = bareForm(surface);
  if (pastSubEndings[key]) {
    const source = bareForm(verbData[verb][1].pret[6]);
    const base = source.slice(0, -3);
    const ending = pastSubEndings[key][person];
    const regular = stem + (group === 'ar' ? 'aron' : 'ieron');
    return {
      rule: 'Nimm die ellos-Form des Indefinido, streiche -ron und ergänze -' + ending + '.',
      detail: (source === regular ? 'Regelmäßige Ausgangsform' : 'Besondere Ausgangsform') + ': ' +
        source + ' → ' + base + '- + -' + ending + ' → ' + word + '.' +
        (person === 4 ? ' Bei nosotros trägt der letzte Stammvokal einen Akzent.' : '')
    };
  }
  const future = key === 'fut' || key === 'cond';
  const base = future ? infinitive : stem;
  const modelForm = verbData[model][1][key][person];
  const ending = modelForm.slice(future ? model.length : model.length - 2);
  const rule = {
    pres: 'Im Präsens erhält der Verbstamm die Personenendung',
    pret: 'Im Indefinido erhält der Stamm die Vergangenheitsendung',
    imp: 'Im Imperfecto erhält der Stamm die Endung der Konjugationsgruppe',
    fut: 'Im Futuro erhält der Infinitiv die Personenendung',
    cond: 'Im Condicional erhält der Infinitiv die Personenendung',
    sub: 'Im Subjuntivo erhält der Präsensstamm die Endung der jeweils anderen Konjugationsgruppe',
    cmd: person === 5 ? 'Für vosotros ersetze das -r des Infinitivs durch -d. Die regelmäßige Form endet auf' :
      person === 2 ? 'Beim regelmäßigen vos-Befehl entfällt -r und die letzte Silbe wird betont. Die Form endet auf' :
      person === 1 ? 'Für tú entspricht der regelmäßige Befehl der él-Form im Präsens mit der Endung' :
      'Verwende die entsprechende Person des Presente de subjuntivo mit der regulären Endung'
  }[key] + ' -' + ending + '.';
  let detail;
  if (word === base + ending) detail = 'Regelmäßig: ' + base + '- + -' + ending + ' → ' + word + '.';
  else if (key === 'cmd' && verb.endsWith('se')) detail = 'Beim bejahten Befehl hängt das Reflexivpronomen direkt am Verb: ' + word + '.';
  else if (word.endsWith(ending) && word.length > ending.length) {
    const actual = word.slice(0, -ending.length);
    detail = stemChange(base, actual) + ': ' + base + '- → ' + actual + '-. Mit -' + ending + ' ergibt das ' + word + '.';
  } else if (key === 'pret') {
    const pastStem = verbData[verb][1].pret[1].replace(/^(me|te|se) /u, '').replace(/iste$/u, '');
    if (pastStem && word.startsWith(pastStem) && word.length > pastStem.length) {
      detail = 'Besonderer Indefinido-Stamm ' + pastStem + '- + -' + word.slice(pastStem.length) + ' → ' + word + '.';
    } else detail = 'Besondere Indefinido-Form für diese Person: ' + word + '.';
  } else detail = 'Besondere Personenform von ' + infinitive + ': ' + word + '.';
  return {rule, detail};
}

function formHelp(card) {
  const { verb, tenseKey: key, personIndex: person, answers } = card;
  const [, , aux, baseKey] = tenses.get(key);
  const forms = verbData[verb][1];
  let result;
  if (aux) {
    const perfect = aux === 'haber';
    const label = perfect ? 'Partizip' : 'Gerundium';
    const helper = verbData[aux][1][baseKey][person].split('/')[0];
    const inf = verb.replace(/se$/u, '');
    const ending = inf.endsWith('ar') ? (perfect ? 'ado' : 'ando') : (perfect ? 'ido' : 'iendo');
    const participles = forms[perfect ? 'part' : 'ger'].split('/');
    const parts = participles.map(part => {
      const regular = inf.slice(0, -2) + ending;
      if (part === regular) return 'regelmäßiges ' + label + ' ' + part + ' (' + inf.slice(0, -2) + '- + -' + ending + ')';
      if (normaliseAnswer(part, false) === regular) return label + ' mit Akzent: ' + part;
      if (!perfect && part.endsWith('iendo')) {
        const actual = part.slice(0, -5);
        return stemChange(inf.slice(0, -2), actual) + ' im Gerundium: ' + actual + '- + -iendo → ' + part;
      }
      if (!perfect && part.endsWith('yendo')) return 'Gerundium mit -yendo: ' + part;
      return 'besonderes ' + label + ': ' + part;
    });
    result = {
      rule: aux + ' im ' + tenses.get(baseKey)[1] + ' + unverändertes ' + label + '.',
      detail: aux + ': ' + simpleFormation(aux, baseKey, person, helper).detail + ' Dazu kommt: ' + parts.join(' oder ') + '.'
    };
  } else {
    const negative = key === 'cmdNeg';
    const alternatives = answers.map(answer => simpleFormation(verb, negative ? 'sub' : key, person, answer.replace(/^no /u, '')));
    result = { rule: alternatives[0].rule, detail: alternatives.map(item => item.detail).join(' Alternativ: ') };
    if (negative) result.rule = 'Setze no vor den Presente de subjuntivo. ' + result.rule;
  }
  if (verb.endsWith('se')) result.detail += ' Reflexivpronomen für diese Person: ' + ['me', 'te', 'te', 'se', 'nos', 'os', 'se'][person] + '.';
  result.rule = card.person + ': ' + result.rule;
  result.detail += ' ' + answers.join(' / ');
  return result;
}

function showLearningHelp(card) {
  const formation = document.getElementById('formation');
  document.getElementById('usage').open = formation.open = false;
  const [description, sample] = tenseUsage[card.tenseKey];
  const help = formHelp(card);
  document.getElementById('formation-rule').textContent = help.rule;
  document.getElementById('formation-detail').textContent = help.detail;
  document.getElementById('usage-text').textContent = description;
  function updateExample() {
    let visible = sample;
    if (!formation.open) {
      for (const answer of card.answers) {
        const words = new RegExp('(?<![a-záéíóúüñ])' + answer + '(?![a-záéíóúüñ])', 'giu');
        visible = visible.replace(words, '___');
      }
    }
    document.getElementById('usage-example').textContent = visible;
  }
  formation.ontoggle = updateExample;
  updateExample();
}
