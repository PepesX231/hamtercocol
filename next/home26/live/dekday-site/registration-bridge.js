(function () {
  // The campaign runs in its own document; the host (/dekday) owns login, the
  // registration form and the payment page. Application links only tell the
  // host to open its registration dialog.
  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a[data-dekday-register]');
    if (!link) return;
    if (window.parent === window) return; // opened on its own: follow the link to /dekday#register
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    window.parent.postMessage({ type: 'hh-dekday:register' }, window.location.origin);
  }, true);
})();
