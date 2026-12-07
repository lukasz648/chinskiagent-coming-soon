/* Śledzenie przesyłek: otwiera wynik w 17TRACK w nowej karcie.
   Strona nie osadza skryptów 17TRACK i nie zapisuje numerów. */
(function () {
  'use strict';
  var form = document.getElementById('track-form');
  if (!form) return;
  var input = form.querySelector('input[name="nums"]');
  var error = form.querySelector('.track__error');
  var lang = form.getAttribute('data-lang') || 'en';

  function parse(v) {
    return v.toUpperCase().split(/[\s,;]+/).map(function (s) { return s.replace(/[^A-Z0-9-]/g, ''); })
      .filter(function (s) { return s.length >= 5; }).slice(0, 40);
  }

  input.addEventListener('input', function () {
    if (!error.hidden) { error.hidden = true; input.removeAttribute('aria-invalid'); }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var nums = parse(input.value);
    if (!nums.length) {
      error.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    var url = 'https://t.17track.net/' + lang + '#nums=' + encodeURIComponent(nums.join(','));
    var w = window.open(url, '_blank', 'noopener');
    if (!w) window.location.href = url;
  });
})();
