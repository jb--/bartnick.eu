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

const introKey = 'spanisch.intro-dismissed.v1';
const intro = document.getElementById('intro-dialog');
const appMenu = document.getElementById('app-menu');
let introDismissed = false;
try {
  introDismissed = localStorage.getItem(introKey) === 'true';
} catch {
  // The introduction remains available even without browser storage.
}

function dismissIntro() {
  try {
    localStorage.setItem(introKey, 'true');
  } catch {
    // Continue learning even if the preference cannot be saved.
  }
  intro.close();
}

document.getElementById('dismiss-intro').onclick = dismissIntro;
intro.addEventListener('cancel', event => {
  event.preventDefault();
  dismissIntro();
});
document.getElementById('show-intro').onclick = () => {
  appMenu.open = false;
  intro.showModal();
};
document.addEventListener('pointerdown', event => {
  if (!appMenu.contains(event.target)) appMenu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && appMenu.open) {
    appMenu.open = false;
    appMenu.querySelector('summary').focus();
  }
});
if (!introDismissed) intro.showModal();

const offlineStatus = document.getElementById('offline-status');
const standaloneDisplay = matchMedia('(display-mode: standalone)');
const offlineNoticeKey = 'spanisch.offline-notice.v1';
let offlineAnnounced = false;
let hideOfflineNotice;
try {
  offlineAnnounced = sessionStorage.getItem(offlineNoticeKey) === 'true';
} catch {
  // The notice is still limited to one appearance on this page.
}

function isInstalledApp() {
  return standaloneDisplay.matches || navigator.standalone === true;
}

function showOfflineStatus(message, ready = false) {
  if (!isInstalledApp() || (ready && (offlineAnnounced || intro.open))) return;
  clearTimeout(hideOfflineNotice);
  offlineStatus.textContent = message;
  offlineStatus.dataset.ready = String(ready);
  offlineStatus.hidden = false;
  offlineAnnounced = ready;
  try {
    if (ready) sessionStorage.setItem(offlineNoticeKey, 'true');
    else sessionStorage.removeItem(offlineNoticeKey);
  } catch {
    // Keep the current page usable when session storage is unavailable.
  }
  if (ready) {
    hideOfflineNotice = window.setTimeout(() => {
      offlineStatus.hidden = true;
    }, 4000);
  }
}

if ('serviceWorker' in navigator) {
  if (!offlineAnnounced) showOfflineStatus('Offline-Speicher wird vorbereitet');
  const readyTimeout = window.setTimeout(() => {
    showOfflineStatus('Offline noch nicht bereit');
  }, 15000);
  navigator.serviceWorker.addEventListener('message', event => {
    if (event.data?.type !== 'spanisch-cache-status') return;
    clearTimeout(readyTimeout);
    showOfflineStatus(event.data.ready ? 'Offline bereit' : 'Offline noch nicht bereit', event.data.ready);
  });

  function checkOfflineCache() {
    navigator.serviceWorker.controller?.postMessage({ type: 'spanisch-check-cache' });
  }

  function registerWhenOnline() {
    if (!navigator.onLine) {
      checkOfflineCache();
      return;
    }
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
      .then(checkOfflineCache)
      .catch(() => {
        if (navigator.serviceWorker.controller) {
          checkOfflineCache();
        } else {
          clearTimeout(readyTimeout);
          showOfflineStatus('Offline noch nicht bereit');
        }
      });
  }

  navigator.serviceWorker.addEventListener('controllerchange', checkOfflineCache);
  window.addEventListener('online', registerWhenOnline);
  registerWhenOnline();

  window.addEventListener('pageshow', checkOfflineCache);
  intro.addEventListener('close', checkOfflineCache);
  standaloneDisplay.addEventListener('change', () => {
    offlineStatus.hidden = true;
    checkOfflineCache();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkOfflineCache();
  });
} else {
  showOfflineStatus('Offline-Speicher nicht verfügbar');
}
