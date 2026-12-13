const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const pack = path.join(__dirname, '../public/spanisch');
const context = vm.createContext({});
for (const script of ['verb-data.js', 'conjugation.js', 'form-help.js']) {
  vm.runInContext(fs.readFileSync(path.join(pack, script), 'utf8'), context, {filename: script});
}
const {verbNames, tenses, persons, formsFor, formHelp, tenseUsage} = vm.runInContext(
  '({verbNames, tenses, persons, formsFor, formHelp, tenseUsage})', context);

function card(verb, key, p) {
  return {verb, tenseKey: key, personIndex: p, person: persons[p], answers: formsFor(verb, tenses.get(key), p)};
}

test('every catalogued person, form and alternative has formation and usage help', t => {
  let cards = 0, alternatives = 0;
  for (const verb of verbNames) for (const key of tenses.keys()) for (const p of persons.keys()) {
    const current = card(verb, key, p);
    if (!current.answers.length) continue;
    cards++;
    alternatives += current.answers.length;
    const help = formHelp(current);
    assert.ok(help.rule.includes(persons[p]));
    assert.ok(tenseUsage[key].every(text => text.length > 12));
    assert.doesNotMatch(help.rule + help.detail, /undefined|null|:  →/);
    for (const answer of current.answers) assert.ok(help.detail.includes(answer));
  }
  t.diagnostic([verbNames.length, tenses.size, persons.length, cards, alternatives].join(' / '));
});

test('explanations distinguish source form, written accent, auxiliary and lexical exceptions', () => {
  function detail(v, key, p) { return formHelp(card(v, key, p)).detail; }
  assert.match(detail('estar','subRa',3), /estuvieron → estuvie- \+ -ra → estuviera/);
  assert.match(detail('estar','subRa',4), /estuviéramos.*Akzent/);
  assert.match(detail('estar','perfSubRa',3), /hubieron → hubie- \+ -ra → hubiera.*regelmäßiges Partizip estado/);
  assert.match(detail('escribir','perfPres',0), /besonderes Partizip: escrito/);
  assert.match(detail('pensar','pres',3), /Stammwechsel: pens- → piens-/);
  assert.match(detail('buscar','pret',0), /Schreibänderung/);
});

test('compound answers accept the displayed spelling and preserve accent settings', () => {
  const normalize = vm.runInContext('normaliseAnswer', context);
  function accepts(v, key, p, answer, strict = true) {
    return card(v, key, p).answers.some(form => normalize(form, strict) === normalize(answer, strict));
  }
  assert.ok(accepts('estar', 'perfSubRa', 3, 'hubiera estado'));
  assert.ok(accepts('estar', 'perfSubRa', 3, ' HUBIERA  ESTADO '));
  assert.ok(accepts('estar', 'subRa', 4, 'estuviéramos'.normalize('NFD')));
  assert.equal(accepts('estar', 'subRa', 4, 'estuvieramos'), false);
  assert.ok(accepts('estar', 'subRa', 4, 'estuvieramos', false));
});
