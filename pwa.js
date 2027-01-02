(function () {
  var box = document.getElementById('pwaBox');
  var btn = document.getElementById('installBtn');
  var hint = document.getElementById('iosHint');
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    if (!standalone) { box.hidden = false; btn.hidden = false; }
  });
  btn.addEventListener('click', function () {
    if (!deferred) return;
    var done = function () { deferred = null; box.hidden = true; };
    deferred.prompt();
    deferred.userChoice.then(done, done);
  });
  window.addEventListener('appinstalled', function () { box.hidden = true; });

  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios && !standalone) { box.hidden = false; hint.hidden = false; }
})();
