// Цайвар/бараан горим, текстийн хэмжээ
(function () {
  var root = document.documentElement, sizes = [87.5, 100, 112.5, 125, 140];
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var cur = parseFloat(get('fs')) || 100;
  document.querySelectorAll('[data-fs]').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = sizes.indexOf(cur); if (i < 0) i = 1;
      i = Math.max(0, Math.min(sizes.length - 1, i + parseInt(b.getAttribute('data-fs'), 10)));
      cur = sizes[i]; root.style.fontSize = cur + '%'; set('fs', String(cur));
    });
  });
  document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
    function label() { b.setAttribute('aria-pressed', root.getAttribute('data-theme') === 'dark' ? 'true' : 'false'); }
    label();
    b.addEventListener('click', function () {
      var t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', t); set('theme', t); label();
    });
  });
})();
