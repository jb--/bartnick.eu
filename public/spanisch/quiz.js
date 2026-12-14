const settings = readSavedSettings();
const cardsByVerb = matchingCards(settings);
const form = document.getElementById('answer-form');
const answer = document.getElementById('answer');
const question = document.getElementById('question');
const tense = document.getElementById('tense');
const grammarInfo = document.getElementById('grammar-info');
const grammarDialog = document.getElementById('grammar-dialog');
const feedback = document.getElementById('feedback');
const hint = document.getElementById('hint');
const hintButton = document.getElementById('hint-button');
const skipButton = document.getElementById('skip-card');
const nextButton = document.getElementById('next-card');
const submit = form.querySelector('button[type="submit"]');
let card;
let aiPrompt = '';
let remainingVerbs = [];
let hintLetters;
let hintUsed;
let gradeFirst;
let currentExample;

answer.addEventListener('focus', () => {
  if (!answer.readOnly) document.body.classList.add('is-answering');
});
form.addEventListener('focusout', event => {
  if (!grammarDialog.open && event.relatedTarget !== grammarInfo && !form.contains(event.relatedTarget)) {
    document.body.classList.remove('is-answering');
  }
});
// Keep touch controls in place until their click has been handled.
form.addEventListener('pointerdown', event => {
  if (event.target.closest('button') && document.activeElement === answer) event.preventDefault();
});

// Keep the compact answering layout in place when opening the help.
grammarInfo.addEventListener('pointerdown', event => {
  if (document.activeElement === answer) event.preventDefault();
});
grammarInfo.addEventListener('blur', event => {
  if (!grammarDialog.open && !form.contains(event.relatedTarget)) {
    document.body.classList.remove('is-answering');
  }
});
grammarInfo.addEventListener('click', () => grammarDialog.showModal());
grammarDialog.addEventListener('close', () => grammarInfo.focus({ preventScroll: true }));

const aiChatgpt = document.getElementById('grammar-chatgpt');
const aiClaude = document.getElementById('grammar-claude');
const aiStatus = document.getElementById('grammar-copy-status');
document.getElementById('grammar-copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(aiPrompt);
    aiStatus.textContent = 'Prompt kopiert.';
  } catch {
    aiStatus.textContent = 'Kopieren nicht möglich. Verwende den Claude-Desktop-Link oder erlaube den Zugriff auf die Zwischenablage.';
  }
  aiStatus.hidden = false;
});

function chooseCard() {
  if (!remainingVerbs.length) remainingVerbs = [...cardsByVerb];
  const candidates = remainingVerbs.length > 1
    ? remainingVerbs.filter(cards => cards[0].verb !== card?.verb)
    : remainingVerbs;
  const cards = candidates[Math.floor(Math.random() * candidates.length)];
  remainingVerbs.splice(remainingVerbs.indexOf(cards), 1);
  const choices = cards.length > 1 ? cards.filter(choice => choice !== card) : cards;
  card = choices[Math.floor(Math.random() * choices.length)];

  const verb = document.createElement('span');
  verb.textContent = card.verb;
  verb.classList.toggle('long-verb', card.verb.length >= 9);
  const person = document.createElement('small');
  person.textContent = card.person;
  question.replaceChildren(verb, person);
  tense.textContent = card.tense;
  showLearningHelp(card);
  const example = currentExample = cardExample(card);
  aiPrompt = grammarPrompt(card, example);
  const providerLinks = grammarProviderLinks(aiPrompt);
  aiChatgpt.href = providerLinks.chatgpt;
  aiClaude.href = providerLinks.claude;
  aiStatus.hidden = true;
  document.getElementById('example-spanish').textContent = example.spanish;
  document.getElementById('example-german').textContent = example.german;

  form.removeAttribute('data-result');
  feedback.textContent = '';
  hint.textContent = '';
  hintLetters = 0;
  hintUsed = false;
  gradeFirst = trackFirstGrade();
  answer.value = '';
  answer.readOnly = false;
  answer.removeAttribute('aria-invalid');
  submit.hidden = false;
  skipButton.hidden = false;
  nextButton.hidden = true;
  hintButton.hidden = !settings.hints;
  hintButton.textContent = 'Tipp';
  hintButton.disabled = false;
}

function finishCard(result, message) {
  form.dataset.result = result;
  feedback.textContent = message;
  hint.textContent = '';
  answer.removeAttribute('aria-invalid');
  answer.readOnly = true;
  hintButton.hidden = true;
  submit.hidden = true;
  skipButton.hidden = true;
  nextButton.hidden = false;
  nextButton.focus({ preventScroll: true });
  document.body.classList.remove('is-answering');
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (answer.readOnly || !answer.value.trim()) return;
  const guess = normaliseAnswer(answer.value, settings.strictAccents);
  const correct = card.answers.some(form => guess === normaliseAnswer(form, settings.strictAccents));
  gradeFirst({
    satz: currentExample.spanish,
    infinitiv: card.verb,
    person: card.person,
    zeitform: card.tense,
    versuch: answer.value,
    lösungen: card.answers,
    buchstabentipp: hintUsed
  }, correct);
  if (correct) {
    finishCard('correct', '¡Bien! Richtig.');
    return;
  }

  const loose = normaliseAnswer(answer.value, false);
  const onlyAccents = settings.strictAccents && card.answers.some(form => loose === normaliseAnswer(form, false));
  form.dataset.result = 'retry';
  answer.setAttribute('aria-invalid', 'true');
  feedback.textContent = onlyAccents ? 'Die Form stimmt. Prüfe noch die Akzente.' : 'Versuch es noch einmal.';
  answer.focus();
  answer.select();
});

hintButton.onclick = () => {
  const firstAnswer = card.answers[0];
  const letterCount = firstAnswer.replace(/ /g, '').length;
  if (hintLetters === letterCount) {
    hint.textContent = '';
    hintLetters = 0;
    hintButton.textContent = 'Tipp';
    answer.focus();
    return;
  }
  hintUsed = true;
  hintLetters++;
  let remaining = hintLetters;
  const pattern = firstAnswer.split(' ').map(word => {
    const visible = word.slice(0, remaining);
    remaining = Math.max(0, remaining - word.length);
    return visible + '·'.repeat(word.length - visible.length);
  }).join(' ');
  const fullyShown = pattern === firstAnswer;
  hint.textContent = fullyShown
    ? 'Lösung: ' + firstAnswer + '. Mit „OK“ ausblenden und selbst eingeben.'
    : 'Tipp: ' + pattern;
  hintButton.textContent = fullyShown ? 'OK' : 'Mehr zeigen';
};

skipButton.onclick = () => {
  chooseCard();
  answer.focus();
};

nextButton.onclick = () => {
  chooseCard();
  answer.focus();
};

if (cardsByVerb.length) {
  chooseCard();
  form.hidden = false;
} else {
  document.getElementById('tense-line').hidden = true;
  question.textContent = 'Keine passenden Karten';
  document.getElementById('empty').hidden = false;
  document.getElementById('configure').hidden = false;
}
