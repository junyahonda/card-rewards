const connectionNotice = document.createElement('p');
connectionNotice.className = 'notice connection-notice';
connectionNotice.setAttribute('role', 'status');
connectionNotice.textContent = 'You’re offline. Saved pages and calculators still work. Issuer links need a connection; rates were last checked Dec 6, 2026.';
document.querySelector('main').prepend(connectionNotice);
function updateConnection() { connectionNotice.hidden = navigator.onLine; }
window.addEventListener('online', updateConnection);
window.addEventListener('offline', updateConnection);
updateConnection();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Online pages remain usable when the browser does not allow offline storage.
    });
  });
}
