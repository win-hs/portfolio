/* QGIS 課程：手機分類抽屜、課程首頁依分類篩選、站內搜尋 */
(function () {
  var main = document.querySelector('.course-main');
  if (!main) return;
  var body = document.body;
  var side = document.getElementById('course-side');
  var navBtn = document.querySelector('.mbar-btn');
  var where = document.querySelector('.mbar-where');

  /* ---------- 手機：分類抽屜 ---------- */
  function setNav(open) {
    body.classList.toggle('nav-open', open);
    navBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  navBtn.addEventListener('click', function () { setNav(true); });
  document.querySelector('.scrim').addEventListener('click', function () { setNav(false); });
  side.querySelector('.drawer-x').addEventListener('click', function () { setNav(false); });
  side.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });

  /* ---------- 課程首頁：#分類 只顯示那一類 ---------- */
  var panels = Array.prototype.slice.call(document.querySelectorAll('.panel[data-unit]'));
  var h1 = document.getElementById('course-h1');
  var sub = document.getElementById('course-sub');
  var notice = document.querySelector('.notice');
  var h1Text = h1 ? h1.textContent : '';
  var subText = sub ? sub.textContent : '';

  function applyUnit() {
    if (!panels.length) return;
    var key = decodeURIComponent(location.hash.slice(1));
    var hit = panels.filter(function (p) { return p.dataset.unit === key; })[0];
    panels.forEach(function (p) { p.hidden = !!hit && p !== hit; });
    main.classList.toggle('solo', !!hit);
    if (notice) notice.hidden = !!hit;
    h1.textContent = hit ? hit.dataset.name : h1Text;
    sub.textContent = hit ? '共 ' + hit.dataset.count + ' 篇' : subText;
    where.textContent = hit ? hit.dataset.name : '全部內容';
    side.querySelector('.side-item.all').classList.toggle('on', !hit);
    Array.prototype.forEach.call(side.querySelectorAll('.unit'), function (u) {
      var on = !!hit && u.dataset.unit === key;
      u.classList.toggle('open', on);
      u.querySelector('.side-item').classList.toggle('on', on);
    });
  }
  if (panels.length) {
    window.addEventListener('hashchange', function () { clearSearch(); applyUnit(); window.scrollTo(0, 0); });
    applyUnit();
    if (location.hash) window.scrollTo(0, 0);
  }

  /* ---------- 搜尋：課名、簡介、內文 ---------- */
  var box = main.querySelector('.search');
  var input = document.getElementById('course-q');
  var clr = box.querySelector('.clr');
  var content = document.getElementById('course-content');
  var results = document.getElementById('search-results');
  var ttl = main.querySelector('.ttl');
  var head = document.createElement('div');
  head.className = 'search-head';
  head.hidden = true;
  ttl.appendChild(head);
  box.hidden = false;

  var data = null, loading = null, timer = null;
  function load() {
    if (!loading) {
      loading = fetch(main.dataset.search).then(function (r) { return r.json(); })
        .then(function (d) { data = d; return d; });
    }
    return loading;
  }
  input.addEventListener('focus', load, { once: true });

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function mark(s, q) {
    var re = new RegExp(esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    return esc(s).replace(re, function (m) { return '<mark>' + m + '</mark>'; });
  }
  var DOC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/></svg>';
  var GO = '<svg class="go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  function run() {
    var q = input.value.trim();
    box.classList.toggle('has', q.length > 0);
    if (!q) { clearSearch(); return; }
    load().then(function () {
      if (input.value.trim() !== q) return;
      var lq = q.toLowerCase();
      var hits = data.filter(function (l) { return (l.t + ' ' + l.d + ' ' + l.x).toLowerCase().indexOf(lq) > -1; });
      head.innerHTML = '<h1>搜尋「' + esc(q) + '」</h1><p>找到 ' + hits.length + ' 篇</p>';
      results.innerHTML = '<section class="panel">' + (hits.length ? hits.map(function (l) {
        var line = l.d;
        if ((l.t + l.d).toLowerCase().indexOf(lq) < 0) {          // 只在內文找到：秀出那一段
          var i = l.x.toLowerCase().indexOf(lq);
          line = '…' + l.x.slice(Math.max(0, i - 24), i + q.length + 50).trim() + '…';
        }
        var num = l.n ? '<span class="num">' + l.n + '</span>' : '<span class="num plain">' + DOC + '</span>';
        return '<a class="row" href="' + esc(l.u) + '">' + num + '<span class="txt"><b>' + mark(l.t, q) +
          '</b><small>' + mark(line, q) + '</small></span><span class="chip">' + esc(l.k) + '</span>' + GO + '</a>';
      }).join('') : '<div class="empty">沒有符合的課程，換個關鍵字試試</div>') + '</section>';
      main.classList.add('searching');
      head.hidden = false;
      content.hidden = true;
      results.hidden = false;
    }).catch(function () {
      results.innerHTML = '<section class="panel"><div class="empty">搜尋暫時無法使用，請稍後再試</div></section>';
      content.hidden = true;
      results.hidden = false;
    });
  }
  function clearSearch() {
    main.classList.remove('searching');
    head.hidden = true;
    content.hidden = false;
    results.hidden = true;
  }
  input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 120); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && input.value) { e.stopPropagation(); input.value = ''; run(); }
  });
  clr.addEventListener('click', function () { input.value = ''; run(); input.focus(); });
})();
