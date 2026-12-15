/* Site search: header search box (desktop) + full-screen search overlay (mobile).
 * Data comes from search-index.js (window.FELI_SEARCH), a compact list of
 * [model, name, href, img, categoryLabel] built from products-data.js. */
(function () {
  var DATA = window.FELI_SEARCH || [];
  var MAX = 8;

  function norm(s) {
    return (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  }

  var ITEMS = DATA.map(function (r) {
    return { m: r[0], n: r[1], u: r[2], i: r[3], c: r[4], km: norm(r[0]), kn: norm(r[1]), kc: norm(r[4]) };
  });

  function score(it, q) {
    if (!q) return 0;
    var s = 0;
    if (it.km === q) s = 100;
    else if (it.km.indexOf(q) === 0) s = 88;
    else if (it.km.indexOf(q) > 0) s = 70;
    var inName = it.kn.indexOf(q);
    if (inName === 0) s = Math.max(s, 62);
    else if (inName > 0) s = Math.max(s, 45);
    if (it.kc && it.kc.indexOf(q) > -1) s = Math.max(s, 36);
    return s;
  }

  function search(query) {
    var q = norm(query);
    if (q.length < 1) return [];
    var out = [];
    for (var i = 0; i < ITEMS.length; i++) {
      var s = score(ITEMS[i], q);
      if (s > 0) out.push({ item: ITEMS[i], s: s });
    }
    out.sort(function (a, b) {
      if (b.s !== a.s) return b.s - a.s;
      return a.item.m < b.item.m ? -1 : 1;
    });
    return out;
  }

  function build() {
    var host = document.getElementById('siteSearch');
    if (!host) return;

    host.innerHTML =
      '<button class="site-search-toggle" type="button" aria-label="Search products" aria-expanded="false">' +
      '<i class="bi bi-search"></i></button>' +
      '<form class="site-search-form" role="search" action="search.html" method="get" autocomplete="off">' +
      '<i class="bi bi-search site-search-icon" aria-hidden="true"></i>' +
      '<input class="site-search-input" type="search" name="q" placeholder="Search model or keyword" aria-label="Search products by model or keyword" autocomplete="off" spellcheck="false">' +
      '<button class="site-search-clear" type="button" aria-label="Clear search" hidden><i class="bi bi-x-lg"></i></button>' +
      '</form>' +
      '<div class="site-search-panel" hidden>' +
      '<div class="site-search-list" role="listbox" aria-label="Search suggestions"></div>' +
      '<a class="site-search-all" href="search.html">See all results <i class="bi bi-arrow-right"></i></a>' +
      '</div>';

    var toggle = host.querySelector('.site-search-toggle');
    var form = host.querySelector('.site-search-form');
    var input = host.querySelector('.site-search-input');
    var clear = host.querySelector('.site-search-clear');
    var panel = host.querySelector('.site-search-panel');
    var list = host.querySelector('.site-search-list');
    var allLink = host.querySelector('.site-search-all');

    var active = -1;
    var results = [];

    function closePanel() {
      panel.hidden = true;
      active = -1;
    }

    function highlight() {
      var nodes = list.querySelectorAll('.site-search-item');
      for (var i = 0; i < nodes.length; i++) {
        nodes[i].classList.toggle('is-active', i === active);
      }
    }

    function render(q) {
      results = search(q);
      list.innerHTML = '';
      active = -1;
      if (!results.length) {
        list.innerHTML = '<div class="site-search-empty">No product matched &ldquo;' +
          q.replace(/[<>&]/g, '') + '&rdquo;. Try a model such as SQ-101 or a keyword such as squeegee.</div>';
        panel.hidden = false;
        clear.hidden = !q;
        return;
      }
      var frag = document.createDocumentFragment();
      results.slice(0, MAX).forEach(function (r) {
        var a = document.createElement('a');
        a.className = 'site-search-item';
        a.href = r.item.u;
        a.setAttribute('role', 'option');
        a.innerHTML = '<img src="' + r.item.i + '" alt="" loading="lazy">' +
          '<span class="site-search-item-txt"><span class="site-search-model">' + r.item.m + '</span>' +
          '<span class="site-search-name">' + r.item.n + '</span></span>';
        frag.appendChild(a);
      });
      list.appendChild(frag);
      allLink.href = 'search.html?q=' + encodeURIComponent(input.value.trim());
      panel.hidden = false;
      clear.hidden = !q;
    }

    function goAll() {
      var q = input.value.trim();
      if (!q) return;
      location.href = 'search.html?q=' + encodeURIComponent(q);
    }

    input.addEventListener('input', function () {
      var v = input.value.trim();
      if (!v) { closePanel(); clear.hidden = true; return; }
      render(v);
    });

    input.addEventListener('keydown', function (e) {
      var nodes = list.querySelectorAll('.site-search-item');
      if (e.key === 'ArrowDown' && nodes.length) {
        e.preventDefault();
        active = (active + 1) % nodes.length;
        highlight();
      } else if (e.key === 'ArrowUp' && nodes.length) {
        e.preventDefault();
        active = (active - 1 + nodes.length) % nodes.length;
        highlight();
      } else if (e.key === 'Enter') {
        if (active > -1 && nodes[active]) {
          e.preventDefault();
          location.href = nodes[active].getAttribute('href');
        }
      } else if (e.key === 'Escape') {
        closePanel();
        input.blur();
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (active > -1) {
        var n = list.querySelectorAll('.site-search-item')[active];
        if (n) { location.href = n.getAttribute('href'); return; }
      }
      goAll();
    });

    clear.addEventListener('click', function () {
      input.value = '';
      closePanel();
      clear.hidden = true;
      input.focus();
    });

    toggle.addEventListener('click', function () {
      var open = host.classList.toggle('is-open');
      document.body.classList.toggle('site-search-lock', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.innerHTML = open ? '<i class="bi bi-x-lg"></i>' : '<i class="bi bi-search"></i>';
      if (open) {
        setTimeout(function () { input.focus(); }, 60);
      } else {
        closePanel();
      }
    });

    document.addEventListener('click', function (e) {
      if (!host.contains(e.target)) {
        closePanel();
        if (host.classList.contains('is-open')) {
          host.classList.remove('is-open');
          document.body.classList.remove('site-search-lock');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.innerHTML = '<i class="bi bi-search"></i>';
        }
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1200 && host.classList.contains('is-open')) {
        host.classList.remove('is-open');
        document.body.classList.remove('site-search-lock');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.innerHTML = '<i class="bi bi-search"></i>';
      }
    });

    // Deep link: search.html?q=... keeps the term in the header box on search page
    var params = new URLSearchParams(location.search);
    if (params.get('q') && document.getElementById('searchPageInput')) {
      input.value = params.get('q');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();