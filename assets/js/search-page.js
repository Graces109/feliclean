/* Search results page rendering (search.html). Uses the same index and scoring
 * as the header search box so results stay consistent. */
(function () {
  var DATA = window.FELI_SEARCH || [];
  var grid = document.getElementById('searchGrid');
  var meta = document.getElementById('searchMeta');
  var formInput = document.getElementById('searchPageInput');
  var empty = document.getElementById('searchEmpty');
  if (!grid) return;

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

  function card(it) {
    var a = document.createElement('a');
    a.className = 'prod-card';
    a.href = it.u;
    a.innerHTML =
      '<div class="prod-card-img"><img src="' + it.i + '" alt="' + it.n.replace(/"/g, '&quot;') + '" loading="lazy"></div>' +
      '<div class="prod-card-body"><span class="prod-model">' + it.m + '</span>' +
      '<div class="prod-name">' + it.n + '</div>' +
      (it.c ? '<div class="prod-cat">' + it.c + '</div>' : '') + '</div>';
    return a;
  }

  var q = (new URLSearchParams(location.search).get('q') || '').trim();
  if (formInput) formInput.value = q;

  var nq = norm(q);
  var matches = [];
  if (nq) {
    for (var i = 0; i < ITEMS.length; i++) {
      var s = score(ITEMS[i], nq);
      if (s > 0) matches.push({ item: ITEMS[i], s: s });
    }
    matches.sort(function (a, b) {
      if (b.s !== a.s) return b.s - a.s;
      return a.item.m < b.item.m ? -1 : 1;
    });
  }

  var title = document.getElementById('searchTitle');
  if (q) {
    if (title) title.textContent = 'Search results for \u201c' + q + '\u201d';
    if (meta) meta.textContent = matches.length + (matches.length === 1 ? ' product matched' : ' products matched');
    document.title = 'Search: ' + q + ' | Feliclean';
  } else {
    if (title) title.textContent = 'Search products';
    if (meta) meta.textContent = 'Type a model (for example SQ-101, WR-102A) or a keyword such as mop, squeegee, dustbin.';
  }

  if (matches.length) {
    var frag = document.createDocumentFragment();
    matches.forEach(function (r) { frag.appendChild(card(r.item)); });
    grid.appendChild(frag);
    grid.hidden = false;
  } else if (empty) {
    empty.hidden = false;
  }
})();