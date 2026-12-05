const persons = [
  'yo', 'tú', 'vos', 'él / ella', 'nosotros', 'vosotros', 'ellos / ellas'
];
const categories = {
  regular: 'Regelmäßig',
  orthographic: 'Mit Schreibänderung',
  stem: 'Mit Stammwechsel',
  irregular: 'Unregelmäßig'
};
const endings = ['ar', 'er', 'ir'];
const starterVerbs = rankedVerbNames.slice(0, 3);

const tenseGroups = [
  ['Indicativo', [
    ['pres', 'Presente'],
    ['pret', 'Pretérito indefinido'],
    ['imp', 'Pretérito imperfecto'],
    ['cond', 'Condicional'],
    ['fut', 'Futuro']
  ]],
  ['Subjuntivo', [
    ['sub', 'Presente de subjuntivo'],
    ['subRa', 'Imperfecto de subjuntivo (-ra)'],
    ['subSe', 'Imperfecto de subjuntivo (-se)']
  ]],
  ['Imperativo', [
    ['cmd', 'Imperativo'],
    ['cmdNeg', 'Imperativo negativo']
  ]],
  ['Progresivo', [
    ['progPres', 'Presente progresivo', 'estar', 'pres'],
    ['progPret', 'Pretérito indefinido progresivo', 'estar', 'pret'],
    ['progImp', 'Pretérito imperfecto progresivo', 'estar', 'imp'],
    ['progCond', 'Condicional progresivo', 'estar', 'cond'],
    ['progFut', 'Futuro progresivo', 'estar', 'fut']
  ]],
  ['Indicativo perfecto', [
    ['perfPres', 'Pretérito perfecto', 'haber', 'pres'],
    ['perfImp', 'Pretérito pluscuamperfecto', 'haber', 'imp'],
    ['perfCond', 'Condicional perfecto', 'haber', 'cond'],
    ['perfFut', 'Futuro perfecto', 'haber', 'fut']
  ]],
  ['Subjuntivo perfecto', [
    ['perfSub', 'Pretérito perfecto de subjuntivo', 'haber', 'sub'],
    ['perfSubRa', 'Pluscuamperfecto de subjuntivo (-ra)', 'haber', 'subRa'],
    ['perfSubSe', 'Pluscuamperfecto de subjuntivo (-se)', 'haber', 'subSe']
  ]],
  ['Seltene historische Formen', [
    ['perfPret', 'Pretérito anterior', 'haber', 'pret'],
    ['subFut', 'Futuro de subjuntivo'],
    ['perfSubFut', 'Futuro perfecto de subjuntivo', 'haber', 'subFut']
  ]]
];
const tenses = new Map(tenseGroups.flatMap(([, forms]) => forms.map(form => [form[0], form])));
const verbNames = Object.keys(verbData).sort((a, b) => a.localeCompare(b, 'es'));
const verbRanks = new Map(rankedVerbNames.map((verb, index) => [verb, index + 1]));
const orderedVerbs = [...rankedVerbNames, ...verbNames.filter(verb => !verbRanks.has(verb))];

function validSelection(value, allowed, fallback) {
  return Array.isArray(value)
    ? [...new Set(value.filter(item => allowed.includes(item)))]
    : [...fallback];
}

function exerciseSettings(value = {}) {
  const settings = value ?? {};
  return {
    verbs: validSelection(settings.verbs, verbNames, starterVerbs),
    allVerbs: settings.allVerbs === true,
    tenses: validSelection(settings.tenses, [...tenses.keys()], ['sub', 'cmd', 'cmdNeg']),
    endings: validSelection(settings.endings, endings, endings),
    categories: validSelection(settings.categories, Object.keys(categories), Object.keys(categories)),
    persons: validSelection(settings.persons, [0, 1, 2, 3, 4, 5, 6], [0, 1, 3, 4, 5, 6]),
    formal: settings.formal !== false,
    strictAccents: settings.strictAccents !== false,
    hints: settings.hints !== false
  };
}

function normaliseAnswer(value, strictAccents) {
  const normalised = value.trim().replace(/\s+/gu, ' ').toLocaleLowerCase('es').normalize('NFC');
  return strictAccents ? normalised : normalised.normalize('NFD').replace(/\u0301/gu, '').normalize('NFC');
}

function formsFor(verb, [key, , auxiliary, baseTense], person) {
  const [, forms] = verbData[verb];
  if (key === 'cmdNeg') {
    return forms.cmd[person] ? forms.sub[person].split('/').filter(Boolean).map(form => 'no ' + form) : [];
  }
  if (!auxiliary) return forms[key][person].split('/').filter(Boolean);

  const baseForm = forms[auxiliary === 'haber' ? 'part' : 'ger'];
  const helper = verbData[auxiliary][1][baseTense][person];
  if (!forms[baseTense][person] || !baseForm || !helper) return [];
  if (!verb.endsWith('se')) {
    return helper.split('/').flatMap(prefix => baseForm.split('/').map(form => prefix + ' ' + form));
  }

  const clitic = ['me', 'te', 'te', 'se', 'nos', 'os', 'se'][person];
  const standard = clitic + ' ' + helper + ' ' + baseForm;
  return auxiliary === 'haber'
    ? [standard]
    : [standard, helper + ' ' + baseForm.replace(/ando$/u, 'ándo') + clitic];
}

function pronoun(person, formal = true, imperative = false) {
  if (person === 3) return imperative ? 'usted' : formal ? 'él / ella / usted' : persons[person];
  if (person === 6) return imperative ? 'ustedes' : formal ? 'ellos / ellas / ustedes' : persons[person];
  return persons[person];
}

function matchingCards(settings) {
  const matches = [];
  const selected = settings.allVerbs ? verbNames : settings.verbs;
  for (const verb of selected) {
    const ending = verb.replace(/se$/u, '').slice(-2);
    if (!settings.endings.includes(ending) || !settings.categories.includes(verbData[verb][0])) continue;

    const cards = [];
    for (const key of settings.tenses) {
      const tense = tenses.get(key);
      const imperative = key === 'cmd' || key === 'cmdNeg';
      for (const person of settings.persons) {
        if (imperative && !settings.formal && (person === 3 || person === 6)) continue;
        const answers = formsFor(verb, tense, person);
        if (answers.length) {
          cards.push({
            verb,
            tenseKey: key,
            tense: tense[1],
            personIndex: person,
            person: pronoun(person, settings.formal, imperative),
            answers
          });
        }
      }
    }
    if (cards.length) matches.push(cards);
  }
  return matches;
}
