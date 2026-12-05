const settingsKey = 'spanisch.settings.v1';

function readSavedSettings() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(settingsKey));
  } catch {
    // Use the starter set when browser storage is unavailable or invalid.
  }
  return exerciseSettings(saved);
}

const offlineStatus = document.getElementById('offline-status');

function showOfflineStatus(message, ready = false) {
  offlineStatus.textContent = message;
  offlineStatus.dataset.ready = String(ready);
  offlineStatus.hidden = false;
}

if ('serviceWorker' in navigator) {
  function markOfflineReady() {
    showOfflineStatus('Offline bereit', true);
  }

  showOfflineStatus('Offline-Speicher wird vorbereitet');
  const readyTimeout = window.setTimeout(() => {
    showOfflineStatus('Offline noch nicht bereit');
  }, 15000);
  navigator.serviceWorker.addEventListener('message', event => {
    if (event.data?.type !== 'spanisch-cache-status') return;
    clearTimeout(readyTimeout);
    if (event.data.ready) markOfflineReady();
    else showOfflineStatus('Offline noch nicht bereit');
  });

  function checkOfflineCache() {
    navigator.serviceWorker.controller?.postMessage({ type: 'spanisch-check-cache' });
  }

  navigator.serviceWorker.addEventListener('controllerchange', checkOfflineCache);
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
    .then(checkOfflineCache)
    .catch(() => {
      clearTimeout(readyTimeout);
      showOfflineStatus('Offline noch nicht bereit');
    });

  window.addEventListener('pageshow', checkOfflineCache);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkOfflineCache();
  });
} else {
  showOfflineStatus('Offline-Speicher nicht verfügbar');
}

if (navigator.standalone) {
  document.querySelector('.install-help')?.setAttribute('hidden', '');
}
