/* Home page: keep the About stats, the six product-line cards and the featured
 * grid in sync with the live catalogue (window.FELI_SEARCH, built from
 * products-data.js). Nothing here is hard-coded twice: add a product to the
 * registry, rebuild the search index, and the home page numbers follow. */
(function () {
  'use strict';

  // Category label (from the products sidebar) -> first-level product line
  var GROUP_OF = {
    'Scrubber Dryer': 'eq', 'Sweeping Machine': 'eq', 'Brush Machine': 'eq',
    'Vacuum Cleaner': 'eq', 'Sofa Maintainer': 'eq', 'Carpet Machine': 'eq',
    'Blower': 'eq', 'Equipment Accessories': 'eq',

    'Wringer Trolley': 'pl', 'Pedal Garbage Bin': 'pl', 'Turning Cover Dustbin': 'pl',
    'Classification Dustbin': 'pl', 'Bathroom Dustbin': 'pl', 'Outdoor Garbage Cart': 'pl',
    'Tool Bucket': 'pl', 'Stainless Steel Dustbin': 'pl', 'Storage Bin': 'pl',
    'Caution Board': 'pl', 'Dustbin': 'pl',

    'Multipurpose Cleaning Cart': 'sc', 'Restaurant Service Cart': 'sc',
    'Guest Room Service Cart': 'sc', 'Medical Cleaning Cart': 'sc',

    'Broom & Shovel': 'ct', 'Pick Up Tools': 'ct', 'Brush': 'ct',
    'Stainless Steel Squeegee': 'ct', 'Plastic Squeegee': 'ct', 'Squeegee': 'ct', 'Glass Scrape': 'ct',
    'Aluminum Telescopic Pole': 'ct', 'Others': 'ct',

    'Lobby Mop': 'mo', 'Flat Mop': 'mo', 'Pressing Mop': 'mo', 'Mop Head': 'mo',
    'Floor Mop': 'mo', 'Clip': 'mo',

    'Tissue Box': 'hs', 'Dispenser': 'hs', 'Umbrella Stand': 'hs', 'Shoe Shine Machine': 'hs'
  };

  // Curated models shown on the home page (newest / most representative)
  var FEATURED = ['SD-102', 'SW-107', 'VA-105', 'WR-102A / WR-102B / WR-102C',
                  'MU-106A to MU-106E', 'PG-101', 'LO-107', 'PR-101'];

  document.addEventListener('DOMContentLoaded', function () {
    var idx = window.FELI_SEARCH || [];
    if (!idx.length) return;

    // ---- counts: per line, per category ----
    var perGroup = {}, catsPerGroup = {}, perCat = {};
    idx.forEach(function (row) {
      var label = row[4] || '';
      var g = GROUP_OF[label] || 'ct';
      perGroup[g] = (perGroup[g] || 0) + 1;
      perCat[label] = (perCat[label] || 0) + 1;
    });
    Object.keys(perCat).forEach(function (label) {
      var g = GROUP_OF[label] || 'ct';
      catsPerGroup[g] = (catsPerGroup[g] || 0) + 1;
    });

    // Line meta under each product-line card: "65 models in the catalogue"
    document.querySelectorAll('.line-meta[data-group]').forEach(function (el) {
      var g = el.getAttribute('data-group');
      el.innerHTML = '<strong>' + (perGroup[g] || 0) + '</strong> models in the catalogue';
    });

    // About stats: plain text numbers in the static HTML (no count-up animation,
    // so search engines and no-JS visitors always read the real values)
    var totalEl = document.querySelector('[data-stat="models"]');
    if (totalEl) totalEl.textContent = idx.length;
    var catEl = document.querySelector('[data-stat="categories"]');
    if (catEl) catEl.textContent = Object.keys(perCat).length;

    // Inline mentions like "234 models"
    document.querySelectorAll('[data-count="models"]').forEach(function (el) {
      el.textContent = idx.length;
    });
    document.querySelectorAll('[data-count="categories"]').forEach(function (el) {
      el.textContent = Object.keys(perCat).length;
    });

    // ---- featured grid ----
    var grid = document.getElementById('featuredGrid');
    if (!grid) return;

    var byModel = {};
    idx.forEach(function (row) { byModel[row[0]] = row; });

    FEATURED.forEach(function (key) {
      var row = byModel[key];
      if (!row) {
        // fall back to the first model that starts with the base code
        var base = key.split(' ')[0];
        row = idx.filter(function (r) { return r[0].indexOf(base) === 0; })[0];
      }
      if (!row) return;

      var a = document.createElement('a');
      a.className = 'prod-card';
      a.href = row[2];

      var wrap = document.createElement('div');
      wrap.className = 'prod-card-img';
      var img = document.createElement('img');
      img.src = row[3];
      img.alt = row[1];
      img.loading = 'lazy';
      wrap.appendChild(img);

      var body = document.createElement('div');
      body.className = 'prod-card-body';
      var model = document.createElement('div');
      model.className = 'prod-model';
      model.textContent = row[0];
      var name = document.createElement('div');
      name.className = 'prod-name';
      name.textContent = row[1];
      var cat = document.createElement('div');
      cat.className = 'prod-cat';
      cat.textContent = row[4] || '';

      body.appendChild(model);
      body.appendChild(name);
      body.appendChild(cat);
      a.appendChild(wrap);
      a.appendChild(body);
      grid.appendChild(a);
    });
  });
})();