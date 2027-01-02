(function () {
  var $ = function (id) { return document.getElementById(id); };
  var bar = $('installBar'), box = $('pwaBox'), btn = $('installBtn'), how = $('howInstall');
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
  if (standalone) return;   // déjà installée : rien à proposer

  var KEY = 'wt-install-later';
  function isLater() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function rememberLater() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }

  box.hidden = false;   // le bouton du pied de page est toujours là
  var deferred = null;

  // Chrome et Edge préviennent la page quand l'installation est possible
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    if (!isLater()) bar.hidden = false;
  });

  function install() {
    if (!deferred) {   // pas d'installation directe : on montre comment faire
      how.hidden = !how.hidden;
      btn.setAttribute('aria-expanded', String(!how.hidden));
      return;
    }
    var ev = deferred;
    deferred = null;
    bar.hidden = true;
    ev.prompt();
    ev.userChoice.then(function () {}, function () {});
  }
  btn.addEventListener('click', install);
  $('installNow').addEventListener('click', install);
  $('installLater').addEventListener('click', function () { bar.hidden = true; rememberLater(); });
  window.addEventListener('appinstalled', function () { bar.hidden = true; box.hidden = true; });
})();
