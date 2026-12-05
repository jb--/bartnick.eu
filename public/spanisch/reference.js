function tableFor(verb, [group, forms], expandAll) {
  const section = document.createElement('details');
  section.open = expandAll || group === 'Indicativo' || group === 'Subjuntivo' || group === 'Imperativo';
  const title = document.createElement('summary');
  title.textContent = group;
  if (group !== 'Seltene historische Formen') title.lang = 'es';

  const wrap = document.createElement('div');
  wrap.className = 'table-wrap';
  wrap.tabIndex = 0;
  wrap.setAttribute('role', 'region');
  wrap.setAttribute('aria-label', group);
  const table = document.createElement('table');
  table.setAttribute('aria-label', group);
  const heading = table.createTHead().insertRow();
  const pronounTitle = document.createElement('th');
  pronounTitle.scope = 'col';
  pronounTitle.textContent = 'Pronomen';
  heading.append(pronounTitle);
  for (const [, name] of forms) {
    const cell = document.createElement('th');
    cell.scope = 'col';
    cell.lang = 'es';
    cell.textContent = name;
    heading.append(cell);
  }

  const imperative = group === 'Imperativo';
  const body = table.createTBody();
  for (let person = 0; person < persons.length; person++) {
    const row = body.insertRow();
    const label = document.createElement('th');
    label.scope = 'row';
    label.lang = 'es';
    label.textContent = pronoun(person, true, imperative);
    row.append(label);
    for (const form of forms) {
      const cell = row.insertCell();
      cell.lang = 'es';
      cell.textContent = formsFor(verb, form, person).join(' / ') || '—';
    }
  }
  wrap.append(table);
  section.append(title, wrap);
  return section;
}

function renderConjugation(verb, detail, expandAll = false) {
  const verbName = detail.querySelector('#verb-name');
  const nonfinite = detail.querySelector('#nonfinite');
  const tables = detail.querySelector('#conjugation-tables');
  const [, forms] = verbData[verb];
  verbName.textContent = verb;
  const gerund = document.createElement('span');
  gerund.lang = 'es';
  gerund.textContent = verb.endsWith('se') ? forms.ger.replace(/ando$/u, 'ándose') : forms.ger || '—';
  const participle = document.createElement('span');
  participle.lang = 'es';
  participle.textContent = forms.part || '—';
  nonfinite.replaceChildren('Gerundium ', gerund, ' · Partizip ', participle);
  tables.replaceChildren(...tenseGroups.map(group => tableFor(verb, group, expandAll)));
}
