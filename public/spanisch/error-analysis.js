const errorPromptField = document.getElementById('error-prompt');
const errorActions = document.getElementById('error-actions');
const errorCount = document.getElementById('error-count');
const errorStatus = document.getElementById('error-status');
const errorPreview = document.getElementById('error-preview');

function renderErrorHistory() {
  const history = readFirstErrors();
  errorCount.textContent = history.length
    ? history.length + (history.length === 1 ? ' falscher Erstversuch gespeichert.' : ' falsche Erstversuche gespeichert.')
    : 'Noch keine falschen Erstversuche gespeichert.';
  errorActions.hidden = errorPreview.hidden = !history.length;
  errorPromptField.value = history.length ? firstErrorAnalysisPrompt(history) : '';
}

document.getElementById('copy-error-prompt').addEventListener('click', async () => {
  renderErrorHistory();
  if (!errorPromptField.value) return;
  try {
    await navigator.clipboard.writeText(errorPromptField.value);
    errorStatus.textContent = 'Prompt kopiert. Öffne ChatGPT oder Claude und füge ihn dort ein.';
  } catch {
    errorPreview.open = true;
    errorPromptField.focus();
    errorPromptField.select();
    errorStatus.textContent = 'Kopiere den markierten Prompt über deine Tastatur oder das Auswahlmenü.';
  }
});

document.getElementById('clear-first-errors').addEventListener('click', () => {
  if (!window.confirm('Alle gespeicherten Fehlversuche auf diesem Gerät löschen?')) return;
  try {
    localStorage.removeItem(errorHistoryKey);
    errorStatus.textContent = 'Fehlerverlauf gelöscht.';
  } catch {
    errorStatus.textContent = 'Fehlerverlauf konnte nicht gelöscht werden.';
  }
  renderErrorHistory();
  errorCount.focus();
});

window.addEventListener('storage', event => {
  if (event.key === errorHistoryKey || event.key === null) renderErrorHistory();
});
errorPreview.addEventListener('toggle', () => {
  if (errorPreview.open) renderErrorHistory();
});
window.addEventListener('pageshow', renderErrorHistory);
window.addEventListener('focus', renderErrorHistory);
document.querySelector('[aria-controls="error-panel"]').addEventListener('click', renderErrorHistory);
renderErrorHistory();
