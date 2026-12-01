/* Formularz „Zamów z 1688 / Taobao”: składa treść maila w przeglądarce.
   Nic nie jest wysyłane ani zapisywane przez stronę – brak serwera, cookies i localStorage. */
(function () {
  'use strict';
  var EMAIL = 'info@phdfurniture.co.uk';
  var SUBJECT = 'Chiński Agent – zamówienie z 1688 / Taobao';
  var MAX_ITEMS = 30;

  var form = document.getElementById('oform');
  var list = document.getElementById('items');
  var tpl = document.getElementById('item-tpl');
  var addBtn = document.getElementById('add-item');
  var preview = document.getElementById('preview');
  var previewText = document.getElementById('preview-text');
  var copyBtn = document.getElementById('copy');
  var copyStatus = document.getElementById('copy-status');
  var mailAgain = document.getElementById('mailto-again');
  if (!form || !list || !tpl) return;

  function renumber() {
    var items = list.querySelectorAll('.item');
    items.forEach(function (li, i) {
      li.querySelector('[data-no]').textContent = i + 1;
      li.querySelector('[data-remove]').hidden = items.length === 1;
    });
    addBtn.hidden = items.length >= MAX_ITEMS;
  }

  function addItem(focus) {
    var node = tpl.content.firstElementChild.cloneNode(true);
    list.appendChild(node);
    renumber();
    if (focus) node.querySelector('input[name="link"]').focus();
  }

  list.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-remove]');
    if (!btn) return;
    var li = btn.closest('.item');
    var next = li.nextElementSibling || li.previousElementSibling;
    li.remove();
    renumber();
    if (next) next.querySelector('input[name="link"]').focus();
  });
  addBtn.addEventListener('click', function () { addItem(true); });

  function isUrl(v) {
    try { var u = new URL(v); return u.protocol === 'https:' || u.protocol === 'http:'; } catch (e) { return false; }
  }

  function setError(input, bad) {
    var err = input.closest('.field').querySelector('.field__error');
    input.setAttribute('aria-invalid', bad ? 'true' : 'false');
    if (err) err.hidden = !bad;
    return bad;
  }

  function validate() {
    var firstBad = null;
    list.querySelectorAll('.item').forEach(function (li) {
      var link = li.querySelector('[name="link"]');
      var qty = li.querySelector('[name="qty"]');
      link.value = link.value.trim();
      if (setError(link, !isUrl(link.value)) && !firstBad) firstBad = link;
      var n = Number(qty.value);
      if (setError(qty, !(Number.isInteger(n) && n >= 1)) && !firstBad) firstBad = qty;
    });
    ['name', 'dest'].forEach(function (n) {
      var el = form.elements[n];
      if (setError(el, !el.value.trim()) && !firstBad) firstBad = el;
    });
    return firstBad;
  }

  function buildBody() {
    var lines = ['Dzień dobry,', '', 'proszę o wycenę zakupu poniższych produktów.', ''];
    list.querySelectorAll('.item').forEach(function (li, i) {
      var get = function (n) { return li.querySelector('[name="' + n + '"]').value.trim(); };
      lines.push('Produkt ' + (i + 1));
      lines.push('Link: ' + get('link'));
      lines.push('Ilość: ' + get('qty'));
      if (get('variant')) lines.push('Wariant: ' + get('variant'));
      if (get('item_notes')) lines.push('Uwagi: ' + get('item_notes'));
      lines.push('');
    });
    lines.push('Imię: ' + form.elements.name.value.trim());
    lines.push('Kraj dostawy: ' + form.elements.dest.value.trim());
    lines.push('Rodzaj zakupu: ' + form.querySelector('[name="who"]:checked').value);
    lines.push('', 'Pozdrawiam,', form.elements.name.value.trim());
    return lines.join('\r\n');
  }

  function mailto(body) {
    return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(SUBJECT) + '&body=' + encodeURIComponent(body);
  }

  form.addEventListener('input', function (e) {
    if (e.target.getAttribute('aria-invalid') === 'true') setError(e.target, false);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = validate();
    if (bad) { bad.focus(); return; }
    var body = buildBody();
    var href = mailto(body);
    previewText.value = 'Do: ' + EMAIL + '\r\nTemat: ' + SUBJECT + '\r\n\r\n' + body;
    mailAgain.href = href;
    copyStatus.textContent = '';
    preview.hidden = false;
    window.location.href = href;
    preview.focus({ preventScroll: true });
    preview.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  copyBtn.addEventListener('click', function () {
    var done = function () { copyStatus.textContent = 'Skopiowano.'; };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(previewText.value).then(done, function () { previewText.select(); copyStatus.textContent = 'Zaznaczono – naciśnij Ctrl+C.'; });
    } else {
      previewText.select();
      try { document.execCommand('copy'); done(); } catch (err) { copyStatus.textContent = 'Zaznaczono – naciśnij Ctrl+C.'; }
    }
  });

  addItem(false);
})();
