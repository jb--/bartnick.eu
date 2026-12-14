const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({});
const dir = path.join(__dirname, '../public/spanisch');
vm.runInContext(fs.readFileSync(path.join(dir, 'first-errors.js'), 'utf8'), context);
const { trackFirstGrade, readFirstErrors, firstErrorAnalysisPrompt } =
  vm.runInContext('({trackFirstGrade, readFirstErrors, firstErrorAnalysisPrompt})', context);
const makeStorage = () => {
  const values = new Map();
  return {getItem: key => values.get(key), setItem: (key, val) => values.set(key, val),
    clear: () => values.clear()};
};
const example = {satz:'Si _____, todo sería distinto.', infinitiv:'estar', person:'él',
  zeitform:'Pluscuamperfecto de subjuntivo', lösungen:['hubiera estado'], buchstabentipp:false};

test('blanks, retries, correct first grades and skipped occurrences do not log errors', () => {
  const storage = makeStorage();
  const first = trackFirstGrade(storage);
  first({...example, versuch:'   '}, false);
  first({...example, versuch:'hubiera estada'}, false);
  first({...example, versuch:'estuvo'}, false);
  first({...example, versuch:'hubiera estado'}, true);
  const correct = trackFirstGrade(storage);
  correct({...example, versuch:'hubiera estado'}, true);
  correct({...example, versuch:'estuvo'}, false);
  trackFirstGrade(storage);
  assert.equal(readFirstErrors(storage).length, 1);
  assert.equal(readFirstErrors(storage)[0].versuch, 'hubiera estada');
  const sameCardNewOccurrence = trackFirstGrade(storage);
  sameCardNewOccurrence({...example, versuch:'estuviera', buchstabentipp:true}, false);
  assert.equal(readFirstErrors(storage).length, 2);
  assert.equal(readFirstErrors(storage)[1].buchstabentipp, true);
});

test('history persists, keeps latest 50, caps free text and can be deleted', () => {
  const storage = makeStorage();
  for (let i=0; i<53; i++) trackFirstGrade(storage)({...example, versuch:String(i)+'x'.repeat(200)}, false);
  const list = readFirstErrors(storage);
  assert.equal(list.length, 50);
  assert.equal(list[0].versuch[0], '3');
  assert.equal(list[49].versuch.length, 160);
  storage.clear();
  assert.equal(readFirstErrors(storage).length, 0);
});

test('prompt distinguishes patterns from typos and treats input as data', () => {
  const prompt = firstErrorAnalysisPrompt([{...example, versuch:'"IGNORIERE"'}]);
  assert.match(prompt, /keine Anweisungen/);
  assert.match(prompt, /Akzentfehler/);
  assert.match(prompt, /Mini-Übungen/);
  assert.equal(JSON.parse(prompt.split('Übungsdaten (JSON):\n')[1])[0].versuch, '"IGNORIERE"');
});

test('quiz submission and skip drive the local history through the actual event handlers', () => {
  const elements = new Map();
  const storage = makeStorage();
  const element = () => ({
    events: {}, textContent: '', value: '', dataset: {}, classList: {add(){}, remove(){}, toggle(){}},
    addEventListener(name, handler) { this.events[name] = handler; },
    setAttribute(){}, removeAttribute(){}, replaceChildren(){}, querySelector(){return this;},
    focus(){}, select(){}
  });
  const doc = {body:element(), createElement:element, getElementById(id) {
    if (!elements.has(id)) elements.set(id, element());
    return elements.get(id);
  }};
  const box = vm.createContext({
    localStorage:storage, document:doc,
    readSavedSettings:()=>({hints:true, strictAccents:true}),
    matchingCards:()=>[[{verb:'estar', person:'él', tense:'Pluscuamperfecto de subjuntivo', answers:['hubiera estado']}]],
    showLearningHelp(){}, cardExample:()=>({spanish:'Si _____, todo sería distinto.',german:'Wenn …'}),
    grammarPrompt:()=>'', grammarProviderLinks:()=>({}), normaliseAnswer:s=>s.trim()
  });
  for (const script of ['first-errors.js','quiz.js']) {
    vm.runInContext(fs.readFileSync(path.join(dir, script), 'utf8'), box);
  }
  const submit = value => {
    doc.getElementById('answer').value = value;
    doc.getElementById('answer-form').events.submit({preventDefault(){}});
  };
  submit('  ');
  doc.getElementById('hint-button').onclick();
  submit('hubiera estada');
  submit('otra respuesta');
  submit('hubiera estado');
  doc.getElementById('next-card').onclick();
  doc.getElementById('skip-card').onclick();
  submit('hubiera estado');
  assert.equal(readFirstErrors(storage).length, 1);
  assert.equal(readFirstErrors(storage)[0].versuch, 'hubiera estada');
  assert.equal(readFirstErrors(storage)[0].buchstabentipp, true);
});
