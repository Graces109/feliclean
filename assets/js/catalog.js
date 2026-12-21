/* Product catalog: central data registry + sidebar category filter + 12-per-page pagination (static, no backend).
 * Cards are rendered from window.FELI_PRODUCTS (products-data.js). A page with
 * data-scope-group="eq" shows only that first-level group; products.html (no scope)
 * shows every product. Add a record to products-data.js and it appears automatically. */
(function () {
  var PAGE_SIZE = 12;

  document.addEventListener('DOMContentLoaded', function () {
    var grid = document.getElementById('prodGrid');
    if (!grid) return;

    // The grid is pre-rendered in the static HTML (so crawlers see every link
    // without JavaScript); rebuild it from the registry for filtering/paging.
    grid.innerHTML = '';

    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.cat-nav-link'));
    var pagination = document.getElementById('prodPagination');
    // Older markup nested id="prodEmpty" inside class, so fall back to the class selector
    var emptyNote = document.getElementById('prodEmpty') || document.querySelector('.cat-empty-note');

    var scope = grid.getAttribute('data-scope-group') || 'all';
    // First-level group -> its dedicated list page (used when a sidebar category
    // from another product line is clicked on a scoped page).
    var GROUP_PAGES = {
      eq: 'cleaning-equipment.html',
      pl: 'plastic.html',
      sc: 'service-cart.html',
      ct: 'cleaning-tools.html',
      mo: 'mop.html',
      hs: 'hotel-supplies.html'
    };
    var allProducts = window.FELI_PRODUCTS || [];
    var scoped = scope === 'all'
      ? allProducts.slice()
      : allProducts.filter(function (p) { return p.group === scope; });

    // Render cards from the central registry
    scoped.forEach(function (p) {
      var card = document.createElement('a');
      card.className = 'prod-card';
      card.href = p.href;
      card.setAttribute('data-cat', p.cat);
      card.setAttribute('data-parent', p.parent || p.cat);
      card.setAttribute('data-group', p.group);

      var imgWrap = document.createElement('div');
      imgWrap.className = 'prod-card-img';
      var img = document.createElement('img');
      img.src = p.img;
      img.alt = p.alt || p.name;
      img.setAttribute('loading', 'lazy');
      imgWrap.appendChild(img);

      var body = document.createElement('div');
      body.className = 'prod-card-body';
      var name = document.createElement('div');
      name.className = 'prod-name';
      name.textContent = p.name;
      body.appendChild(name);

      card.appendChild(imgWrap);
      card.appendChild(body);
      grid.appendChild(card);
    });

    var cards = Array.prototype.slice.call(grid.querySelectorAll('.prod-card'));

    var currentFilter = 'all';
    var currentPage = 1;

    // Initial filter from location hash (e.g. page.html#scrubber-dryer)
    var initHash = (location.hash || '').replace('#', '');
    if (initHash && navLinks.some(function (l) { return l.getAttribute('data-filter') === initHash; })) {
      currentFilter = initHash;
    }

    function matches(c) {
      if (currentFilter === 'all') return true;
      if (currentFilter.indexOf('group:') === 0) {
        return c.getAttribute('data-group') === currentFilter.slice(6);
      }
      return c.getAttribute('data-cat') === currentFilter ||
             c.getAttribute('data-parent') === currentFilter;
    }

    function filteredCards() {
      return cards.filter(matches);
    }

    function render() {
      // Sync active highlight
      navLinks.forEach(function (l) {
        l.classList.toggle('active', l.getAttribute('data-filter') === currentFilter);
      });
      document.querySelectorAll('.cat-group').forEach(function (g) {
        var gb = g.querySelector('.cat-toggle');
        if (!gb) return;
        var grp = g.getAttribute('data-group');
        var active = currentFilter === 'group:' + grp ||
                     (scope !== 'all' && grp === scope && currentFilter === 'all');
        gb.classList.toggle('group-active', active);
      });
      var list = filteredCards();
      var totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
      if (currentPage > totalPages) currentPage = totalPages;

      var start = (currentPage - 1) * PAGE_SIZE;
      var pageItems = list.slice(start, start + PAGE_SIZE);

      cards.forEach(function (c) { c.style.display = 'none'; });
      pageItems.forEach(function (c) { c.style.display = ''; });

      // Empty state
      if (emptyNote) emptyNote.style.display = list.length ? 'none' : '';

      // Pagination
      if (!pagination) return;
      pagination.innerHTML = '';
      if (totalPages <= 1) return;

      var info = document.createElement('div');
      info.className = 'pager-info';
      var shownEnd = Math.min(start + PAGE_SIZE, list.length);
      info.textContent = 'Showing ' + (start + 1) + '–' + shownEnd + ' of ' + list.length + ' products';
      pagination.appendChild(info);

      function btn(label, page, opts) {
        opts = opts || {};
        var b = document.createElement('button');
        b.className = 'page-num' + (opts.active ? ' active' : '') + (opts.disabled ? ' disabled' : '');
        b.innerHTML = label;
        if (opts.disabled) {
          b.setAttribute('disabled', 'disabled');
        } else {
          b.addEventListener('click', function () {
            currentPage = page;
            render();
            grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        }
        return b;
      }

      pagination.appendChild(btn('<span class="pg-arrow">&laquo;</span> Prev', currentPage - 1, { disabled: currentPage === 1 }));
      for (var p = 1; p <= totalPages; p++) {
        pagination.appendChild(btn(String(p), p, { active: p === currentPage }));
      }
      pagination.appendChild(btn('Next <span class="pg-arrow">&raquo;</span>', currentPage + 1, { disabled: currentPage === totalPages }));
    }

    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        var filter = link.getAttribute('data-filter');
        // On a scoped list page (e.g. cleaning-equipment.html) the sidebar still
        // lists categories of every product line. Cards are only rendered for the
        // current line, so filtering another line's category here would show an
        // empty grid. Jump to that line's list page with the category anchor instead.
        if (scope !== 'all') {
          var grpEl = link.closest('.cat-group');
          var grp = grpEl ? grpEl.getAttribute('data-group') : null;
          if (grp && grp !== scope && GROUP_PAGES[grp]) {
            location.href = GROUP_PAGES[grp] + '#' + filter;
            return;
          }
        }
        navLinks.forEach(function (l) { l.classList.remove('active'); });
        link.classList.add('active');
        currentFilter = filter;
        currentPage = 1;
        render();
      });
    });

    render();

    // Accordion: expand one first-level group at a time; click again to collapse
    document.querySelectorAll('.cat-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = btn.closest('.cat-group');
        var willOpen = !group.classList.contains('open');
        document.querySelectorAll('.cat-group').forEach(function (g) {
          g.classList.remove('open');
          var t = g.querySelector('.cat-toggle');
          if (t) t.setAttribute('aria-expanded', 'false');
        });
        if (willOpen) {
          group.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        }
        // Clicking a first-level product line shows every product in that line:
        // on another line's page, jump to that line's dedicated list page;
        // on products.html, filter the grid to that group; on its own page, clear sub-filters.
        var grp = group.getAttribute('data-group');
        if (!grp) return;
        if (scope !== 'all' && grp !== scope && GROUP_PAGES[grp]) {
          location.href = GROUP_PAGES[grp];
          return;
        }
        currentFilter = scope === 'all' ? 'group:' + grp : 'all';
        currentPage = 1;
        render();
      });
    });
  });
})();
