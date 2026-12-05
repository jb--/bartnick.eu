const settingsForm = document.getElementById('settings');
const settingsFeedback = document.getElementById('feedback');
const available = document.getElementById('availability');
const saveButton = document.querySelector('[form="settings"]');
const searchField = document.getElementById('verb-search');
const searchResults = document.getElementById('verb-results');
const selectedOnly = document.getElementById('selected-only');
const emptyVerbList = document.getElementById('verb-list-empty');
const allVerbsField = document.getElementById('all-verbs');
const cancelButton = document.getElementById('cancel');
const rankStart = document.getElementById('rank-start');
const rankEnd = document.getElementById('rank-end');
const rankFeedback = document.getElementById('rank-feedback');

function checkbox(name, value, text, checked, language) {
  const label = document.createElement('label');
  label.className = 'choice';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.name = name;
  input.value = value;
  input.checked = checked;
  const span = document.createElement('span');
  if (language) span.lang = language;
  span.textContent = text;
  label.append(input, span);
  return label;
}

function showSettings(initial) {
  const editing = new Set(initial.verbs);
  const fields = {
    allVerbs: allVerbsField,
    formal: document.getElementById('formal'),
    strictAccents: document.getElementById('strict-accents'),
    hints: document.getElementById('hints-enabled')
  };
  Object.entries(fields).forEach(([key, field]) => { field.checked = initial[key]; });
  const navButtons = [...settingsForm.querySelectorAll('.preferences-nav button')];
  const catalog = document.getElementById('verb-catalog');
  const detail = document.getElementById('verb-detail');
  let catalogScroll = 0;
  let detailOrigin;
  catalog.hidden = false;
  detail.hidden = true;
  document.getElementById('back-to-list').onclick = () => {
    detail.hidden = true;
    catalog.hidden = false;
    window.scrollTo(0, catalogScroll);
    (detailOrigin?.isConnected ? detailOrigin : searchField).focus({ preventScroll: true });
  };
  for (const button of navButtons) {
    button.onclick = () => {
      for (const tab of navButtons) {
        const active = tab === button;
        if (active) tab.setAttribute('aria-current', 'true');
        else tab.removeAttribute('aria-current');
        document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
      }
    };
  }
  navButtons[0].click();

  function fillOptions(key, options, language) {
    const container = document.getElementById(key);
    container.querySelectorAll('.choice').forEach(label => label.remove());
    container.append(...options.map(([value, name]) => checkbox(key, value, name, initial[key].includes(value), language)));
  }

  fillOptions('endings', endings.map(ending => [ending, '–' + ending]));
  fillOptions('categories', Object.entries(categories));
  fillOptions('persons', persons.map((name, i) => [i, name]), 'es');

  document.getElementById('tense-groups').replaceChildren(...tenseGroups.map(([group, list], index) => {
    const details = document.createElement('details');
    const historical = index === tenseGroups.length - 1;
    details.open = index < 3 || list.some(([key]) => initial.tenses.includes(key));
    const title = document.createElement('summary');
    title.textContent = group;
    if (!historical) title.lang = 'es';
    const choices = document.createElement('div');
    choices.className = 'tense-options';
    choices.append(...list.map(([key, name]) => checkbox('tenses', key, name, initial.tenses.includes(key), 'es')));
    details.append(title, choices);
    return details;
  }));

  function readSettings() {
    const values = new FormData(settingsForm);
    return {
      verbs: [...editing],
      allVerbs: fields.allVerbs.checked,
      tenses: values.getAll('tenses'),
      endings: values.getAll('endings'),
      categories: values.getAll('categories'),
      persons: values.getAll('persons').map(Number),
      formal: fields.formal.checked,
      strictAccents: fields.strictAccents.checked,
      hints: fields.hints.checked
    };
  }

  function updateCount() {
    const settings = readSettings();
    const matches = matchingCards(settings);
    const total = matches.reduce((count, cards) => count + cards.length, 0);
    available.textContent = matches.length
      ? [matches.length + (matches.length === 1 ? ' Verb' : ' Verben'), total + (total === 1 ? ' Karte' : ' Karten')].join(' · ')
      : 'Keine passenden Karten. Prüfe die ausgewählten Verben, Zeitformen und Pronomen.';
    saveButton.disabled = total === 0;
    document.getElementById('rank-selection').hidden = fields.allVerbs.checked;
  }

  const initialRanks = [...editing].map(verb => verbRanks.get(verb) ?? 0).sort((a, b) => a - b);
  const firstRank = initialRanks[0];
  const lastRank = initialRanks.at(-1);
  const contiguous = firstRank > 0 && lastRank - firstRank + 1 === initialRanks.length;
  rankStart.value = contiguous ? firstRank : '';
  rankEnd.value = contiguous ? lastRank : '';
  rankStart.placeholder = '1';
  rankEnd.placeholder = '20';
  const rankHint = 'Ränge 1 bis ' + rankedVerbNames.length + ' aus der Häufigkeitsliste.';
  function resetRankFeedback() {
    rankFeedback.textContent = rankHint;
    rankStart.removeAttribute('aria-invalid');
    rankEnd.removeAttribute('aria-invalid');
  }
  function applyRanks() {
    const [from, to] = [rankStart, rankEnd].map(input => /^\d+$/.test(input.value.trim()) ? Number(input.value) : NaN);
    if (!(1 <= from && from <= to && to <= rankedVerbNames.length)) {
      rankFeedback.textContent = 'Gib zwei aufsteigende Ränge von 1 bis ' + rankedVerbNames.length + ' ein.';
      rankStart.setAttribute('aria-invalid', 'true');
      rankEnd.setAttribute('aria-invalid', 'true');
      return;
    }

    resetRankFeedback();
    editing.clear();
    rankedVerbNames.slice(from - 1, to).forEach(verb => editing.add(verb));
    renderVerbList();
    updateCount();
    rankFeedback.textContent = editing.size === 1 ? 'Rang ' + from + ' übernommen.'
      : 'Ränge ' + from + ' bis ' + to + ' übernommen.';
  }
  for (const input of [rankStart, rankEnd]) {
    input.oninput = resetRankFeedback;
    input.onkeydown = event => {
      if (event.key === 'Enter' && !event.isComposing) {
        event.preventDefault();
        applyRanks();
      }
    };
  }
  document.getElementById('apply-ranks').onclick = applyRanks;
  resetRankFeedback();

  function renderVerbList() {
    const query = normaliseAnswer(searchField.value, false);
    const useAll = fields.allVerbs.checked;
    selectedOnly.disabled = useAll;
    const onlySelected = selectedOnly.checked && !useAll;
    const matches = orderedVerbs.filter(verb =>
      (!onlySelected || editing.has(verb)) && normaliseAnswer(verb, false).includes(query)
    );
    searchResults.hidden = matches.length === 0;
    emptyVerbList.hidden = matches.length !== 0;
    emptyVerbList.textContent = query ? 'Keine passenden Verben.' : 'Keine Verben ausgewählt.';
    searchResults.replaceChildren(...matches.map((verb, index) => {
      const row = document.createElement('li');
      const label = checkbox('verb', verb, verb, useAll || editing.has(verb), 'es');
      const input = label.querySelector('input');
      input.disabled = useAll;
      input.onchange = () => {
        if (input.checked) editing.add(verb);
        else editing.delete(verb);
        if (onlySelected && !input.checked) {
          renderVerbList();
          const next = searchResults.children[Math.min(index, searchResults.children.length - 1)];
          (next?.querySelector('input') ?? searchField).focus();
        }
      };
      if (verbRanks.has(verb)) {
        const rank = document.createElement('small');
        rank.textContent = 'Rang ' + verbRanks.get(verb);
        label.append(rank);
      }
      const lookup = document.createElement('button');
      lookup.type = 'button';
      lookup.className = 'verb-lookup';
      lookup.textContent = 'Konjugation';
      lookup.setAttribute('aria-label', 'Konjugation von ' + verb);
      lookup.onclick = () => {
        catalogScroll = window.scrollY;
        detailOrigin = lookup;
        renderConjugation(verb, detail, true);
        catalog.hidden = true;
        detail.hidden = false;
        detail.scrollIntoView({ block: 'start' });
        detail.querySelector('#verb-name').focus({ preventScroll: true });
      };
      row.append(label, lookup);
      return row;
    }));
  }

  searchField.oninput = () => {
    renderVerbList();
    searchResults.scrollTop = 0;
  };
  searchField.onkeydown = event => {
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      searchResults.querySelector('input:not(:disabled)')?.focus();
    }
  };
  selectedOnly.onchange = () => {
    renderVerbList();
    searchResults.scrollTop = 0;
  };
  allVerbsField.onchange = renderVerbList;
  settingsForm.onchange = updateCount;
  settingsForm.onsubmit = event => {
    event.preventDefault();
    if (saveButton.disabled) return;
    try {
      localStorage.setItem(settingsKey, JSON.stringify(readSettings()));
      location.assign('./');
    } catch {
      settingsFeedback.textContent = 'Die Einstellungen konnten auf diesem Gerät nicht gespeichert werden.';
    }
  };
  cancelButton.onclick = () => location.assign('./');

  renderVerbList();
  updateCount();
}

showSettings(readSavedSettings());
