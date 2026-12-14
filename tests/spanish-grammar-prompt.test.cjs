const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({});
const dir = path.join(__dirname, '../public/spanisch');
for (const script of ['verb-data.js', 'conjugation.js', 'example-data.js', 'example.js', 'grammar-prompt.js']) {
  vm.runInContext(fs.readFileSync(path.join(dir, script), 'utf8'), context, {filename: script});
}
const create = vm.runInContext(`(verb, tenseKey, personIndex) => {
  const [[card]] = matchingCards(exerciseSettings({verbs: [verb], tenses: [tenseKey], persons: [personIndex]}));
  const prompt = grammarPrompt(card, cardExample(card));
  return {prompt, links: grammarProviderLinks(prompt)};
}`, context);

test('current exercise produces identical decoded prompts for both providers', () => {
  const {prompt, links} = create('haber', 'cmd', 6);
  assert.match(prompt, /\*\*Hayan por cierto ese rumor\.\*\*/);
  assert.match(prompt, /\*\*hayan\*\*, vom Verb \*\*haber\*\*, für \*\*ustedes\*\* im \*\*Imperativo\*\*/);
  assert.equal(new URL(links.chatgpt).origin, 'https://chatgpt.com');
  assert.equal(new URL(links.claude).protocol, 'claude:');
  assert.equal(new URL(links.claude).host, 'claude.ai');
  assert.equal(new URL(links.claude).pathname, '/new');
  for (const link of Object.values(links)) assert.equal(new URL(link).searchParams.get('q'), prompt);
  assert.match(prompt, /estés.*estás/);
});

test('second exercise keeps a lowercase mid-sentence verb and compound correct answer', () => {
  const {prompt, links} = create('estar', 'perfSubRa', 3);
  assert.match(prompt, /\*\*Si hubiera estado .*todo sería distinto\.\*\*/);
  assert.match(prompt, /\*\*hubiera estado\*\*, vom Verb \*\*estar\*\*/);
  assert.doesNotMatch(prompt, /Hayan|ese rumor/);
  for (const link of Object.values(links)) assert.equal(new URL(link).searchParams.get('q'), prompt);
});
