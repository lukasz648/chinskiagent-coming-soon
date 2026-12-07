/* Chiński Agent – śledzenie przesyłek przez 17TRACK.
   Strona niczego nie wysyła ani nie zapisuje: skrypt tylko składa link
   https://t.17track.net/<język>#nums=... i otwiera go w nowej karcie. */
(function () {
  var form = document.getElementById('tform');
  if (!form) return;

  var field = form.querySelector('textarea');
  var error = document.getElementById('tform-error');
  var LANGS = { pl: 'pl', de: 'de', en: 'en', ru: 'ru' };
  var lang = LANGS[(document.documentElement.lang || 'en').slice(0, 2)] || 'en';

  function parse(value) {
    return value
      .toUpperCase()
      .split(/[\s,;]+/)
      .map(function (s) { return s.replace(/[^A-Z0-9-]/g, ''); })
      .filter(function (s) { return s.length >= 6 && s.length <= 40; })
      .filter(function (s, i, all) { return all.indexOf(s) === i; })
      .slice(0, 40);
  }

  function setError(show) {
    error.hidden = !show;
    if (show) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }

  field.addEventListener('input', function () {
    if (!error.hidden && parse(field.value).length) setError(false);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var nums = parse(field.value);
    if (!nums.length) {
      setError(true);
      field.focus();
      return;
    }
    setError(false);
    var url = 'https://t.17track.net/' + lang + '#nums=' + nums.join(','); // numery zawierają tylko A–Z, 0–9 i „-”
    var win = window.open(url, '_blank', 'noopener');
    if (!win) window.location.href = url;
  });
})();
