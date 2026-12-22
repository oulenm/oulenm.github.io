var FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSfCDBDKTJdJ67o1AiZcYhblDi2uDb1HhDs43CrSSR7CHuLBdw/formResponse';
var PUB = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vT2BmKK6K-OdlJzqhfe65rifECJaZ0QJ6ugiYPXqsZEc8yxa6gHaJexuorr7fzkRYN7enjRwbDIb7hH/pub?single=true&output=csv&gid=';
var PDF = 'gereesee-avch-yavsan-zuils.pdf';
function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
var toastEl = document.getElementById('toast'), toastT;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2600); }
function post(name, text) {
  var body = new URLSearchParams(); body.append('entry.1889881657', name); body.append('entry.1371180405', text);
  return fetch(FORM, { method: 'POST', mode: 'no-cors', body: body });
}

// texts.txt файлаас текстийг уншиж вэб дээр тавина
(function () {
  function apply(txt) {
    txt.split(/\r?\n/).forEach(function (line) {
      if (!line.trim() || line.trim().charAt(0) === '#') return;
      var k = line.indexOf(':'); if (k < 1) return;
      var key = line.slice(0, k).trim(), val = line.slice(k + 1).trim();
      document.querySelectorAll('[data-t="' + key + '"]').forEach(function (el) {
        el.textContent = '';
        val.split('\\n').forEach(function (part, n) {
          if (n) el.appendChild(document.createElement('br'));
          el.appendChild(document.createTextNode(part));
        });
      });
    });
  }
  try { fetch('texts.txt', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : ''; }).then(apply).catch(function () {}); } catch (e) {}
})();

// Гарч ирэх хөдөлгөөн
(function () {
  var els = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px' });
  els.forEach(function (e) { io.observe(e); });
})();

// Татах: эхлээд кофены хэсэг рүү очиж, сонголт хийсний дараа татагдана
(function () {
  var choose = document.getElementById('choose');
  function pulse() { choose.classList.remove('pulse'); setTimeout(function () { choose.classList.add('pulse'); }, 450); setTimeout(function () { choose.classList.remove('pulse'); }, 2800); }
  document.querySelectorAll('a.dl').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); choose.scrollIntoView({ behavior: 'smooth', block: 'center' }); pulse(); });
  });
  document.querySelectorAll('[data-get]').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = document.createElement('a'); a.href = PDF; a.download = 'Гэрээсээ авч явсан зүйлс.pdf';
      document.body.appendChild(a); a.click(); a.remove();
      toast(b.getAttribute('data-get') === 'paid' ? 'Баярлалаа! ☕ Дэвтэр татагдаж эхэллээ.' : 'Итгэлд чинь баярлалаа! Дэвтэр татагдаж эхэллээ.');
    });
  });
  if (location.hash === '#coffee') setTimeout(function () { choose.scrollIntoView({ block: 'center' }); pulse(); }, 400);
})();

// Данс хуулах
document.querySelectorAll('button.copy').forEach(function (b) {
  b.addEventListener('click', function () {
    var src = document.querySelector('[data-t="' + b.getAttribute('data-copy-from') + '"]');
    var v = src ? src.textContent.replace(/\s+/g, '') : '';
    function done() { b.classList.add('done'); toast('Хуулагдлаа: ' + v); setTimeout(function () { b.classList.remove('done'); }, 1800); }
    function fallback() {
      try { var ta = document.createElement('textarea'); ta.value = v; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); done(); } catch (e) {}
    }
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, fallback); else fallback(); } catch (e) { fallback(); }
  });
});

// Удахгүй гарах дэвтрийн санал
(function () {
  var ids = ['soon1', 'soon2', 'soon3'], counts = { soon1: 0, soon2: 0, soon3: 0 };
  function mine(id) { return store('voted_' + id) && !store('counted_' + id) ? 1 : 0; }
  function render() { ids.forEach(function (id) { var el = document.querySelector('[data-cnt="' + id + '"] b'); if (el) el.textContent = counts[id] + mine(id); }); }
  document.querySelectorAll('[data-vote]').forEach(function (b) {
    var id = b.getAttribute('data-vote');
    if (store('voted_' + id)) b.classList.add('on');
    b.addEventListener('click', function () {
      if (store('voted_' + id)) { toast('Чи энэ дэвтэрт аль хэдийн санал өгсөн байна ♥'); return; }
      post('санал', '#vote:' + id).catch(function () {});
      store('voted_' + id, String(Date.now()));
      b.classList.add('on', 'pop'); render();
      var badge = document.querySelector('[data-cnt="' + id + '"]'); badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump');
      toast('Баярлалаа! Санал чинь бүртгэгдлээ ♥');
    });
  });
  render();
  fetch(PUB + '241252883&t=' + Date.now()).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
    t.split(/\r?\n/).forEach(function (line) { var p = line.split(','); if (p.length >= 2 && counts.hasOwnProperty(p[0].trim())) counts[p[0].trim()] = parseInt(p[1], 10) || 0; });
    ids.forEach(function (id) { var v = store('voted_' + id); if (v && Date.now() - Number(v) > 10 * 60 * 1000) store('counted_' + id, '1'); });
    render();
  }).catch(function () {});
})();

// Сэтгэгдэл
(function () {
  var list = document.getElementById('clist'), empty = document.getElementById('cempty');
  var colors = ['#C2643F', '#7E9A6B', '#C9934A', '#5F78B0', '#A8708F'];
  function parseCSV(s) {
    var rows = [], row = [], f = '', q = false;
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  function when(ts) { var m = /^(\d+)\/(\d+)\/(\d{4})/.exec(ts || ''); return m ? m[3] + '.' + ('0' + m[1]).slice(-2) + '.' + ('0' + m[2]).slice(-2) : ''; }
  fetch(PUB + '1072840808&t=' + Date.now()).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
    var rows = parseCSV(t).filter(function (r) { return r.length >= 3 && r[2].trim(); }).slice(0, 100);
    list.textContent = '';
    rows.forEach(function (r) {
      var name = r[1].trim() || 'Нэргүй', li = document.createElement('li');
      var av = document.createElement('span'); av.className = 'av'; av.textContent = name.charAt(0).toUpperCase(); av.style.background = colors[name.charCodeAt(0) % colors.length];
      var who = document.createElement('span'); who.className = 'who'; who.textContent = name;
      var w = document.createElement('span'); w.className = 'when'; w.textContent = when(r[0]);
      var p = document.createElement('p'); p.textContent = r[2];
      li.appendChild(av); li.appendChild(who); li.appendChild(w); li.appendChild(p); list.appendChild(li);
    });
    empty.style.display = rows.length ? 'none' : '';
  }).catch(function () {});
  var form = document.getElementById('cform');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = form.elements['text'].value.trim(); if (!text) return;
    var btn = form.querySelector('button'); btn.disabled = true;
    post(form.elements['name'].value.trim() || 'Нэргүй', text).then(function () { form.reset(); toast('Баярлалаа! Сэтгэгдэл чинь хэдэн минутын дараа гарч ирнэ.'); })
      .catch(function () { toast('Илгээж чадсангүй. Дахин оролдоно уу.'); }).then(function () { btn.disabled = false; });
  });
})();
