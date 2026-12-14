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

test('history persists, keeps latest 500, caps free text and can be deleted', () => {
  const storage = makeStorage();
  const now = Date.UTC(2026, 11, 14);
  for (let i=0; i<503; i++) trackFirstGrade(storage, () => now)({...example, versuch:String(i)+'x'.repeat(200)}, false);
  const list = readFirstErrors(storage, now);
  assert.equal(list.length, 500);
  assert.equal(list[0].versuch[0], '3');
  assert.equal(list[499].versuch.length, 160);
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

test('28-day retention expires before the boundary, keeps dates and migrates legacy dates only once', () => {
  const storage = makeStorage();
  const day = 864e5;
  const now = Date.UTC(2026, 11, 14, 12);
  const old = now - 28*day;
  storage.setItem('spanisch.first-errors.v1', JSON.stringify([
    {...example, versuch:'legacy'},
    {...example, versuch:'expired', recordedAt:old-1},
    {...example, versuch:'boundary', recordedAt:old},
    {...example, versuch:'newer', recordedAt:now-day}
  ]));
  const recent = readFirstErrors(storage, now);
  assert.equal(JSON.stringify(recent.map(x=>[x.versuch,x.recordedAt])),
    JSON.stringify([['boundary',old],['newer',now-day],['legacy',now]]));
  assert.equal(JSON.parse(storage.getItem('spanisch.first-errors.v1')).length, 3);
  assert.equal(readFirstErrors(storage, now+1).length, 2);
  assert.equal(readFirstErrors(storage, now+28*day)[0].recordedAt, now);
  assert.equal(readFirstErrors(storage, now+28*day+1).length, 0);
  assert.doesNotMatch(firstErrorAnalysisPrompt(recent), /recordedAt|expired/);
});
