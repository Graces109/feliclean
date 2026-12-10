/* Build sitemap.html (human + crawler friendly product index).
 * Source of truth: assets/js/products-data.js
 * Usage: node tools/build-html-sitemap.js
 * Re-run after adding products so every product keeps at least one static internal link.
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const write = (p, s) => fs.writeFileSync(path.join(root, p), s, 'utf8');

// ---- load product registry ----
const sandbox = {};
new Function('window', read('assets/js/products-data.js'))(sandbox);
const products = sandbox.FELI_PRODUCTS || [];
if (!products.length) throw new Error('no products loaded');

const GROUP_META = {
  eq: { label: 'Cleaning Equipment', page: 'cleaning-equipment.html' },
  pl: { label: 'Plastic', page: 'plastic.html' },
  sc: { label: 'Service Cart', page: 'service-cart.html' },
  ct: { label: 'Cleaning Tools', page: 'cleaning-tools.html' },
  mo: { label: 'Mop', page: 'mop.html' },
  hs: { label: 'Hotel Supplies', page: 'hotel-supplies.html' },
};
const GROUP_ORDER = ['eq', 'pl', 'sc', 'ct', 'mo', 'hs'];

const catLabel = (slug) =>
  slug
    .split('-')
    .map((w) => (/^\d/.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---- group products ----
const byGroup = new Map();
for (const p of products) {
  if (!byGroup.has(p.group)) byGroup.set(p.group, []);
  byGroup.get(p.group).push(p);
}

let sections = '';
let total = 0;
for (const g of GROUP_ORDER) {
  const list = byGroup.get(g);
  if (!list || !list.length) continue;
  const meta = GROUP_META[g] || { label: g, page: 'products.html' };
  const byCat = new Map();
  for (const p of list) {
    if (!byCat.has(p.cat)) byCat.set(p.cat, []);
    byCat.get(p.cat).push(p);
  }
  let blocks = '';
  for (const [cat, items] of byCat) {
    const li = items
      .map((p) => `            <li><a href="${esc(p.href)}">${esc(p.name)}</a></li>`)
      .join('\n');
    blocks += `          <div class="sitemap-cat">
            <h3>${esc(catLabel(cat))}</h3>
            <ul class="sitemap-list">
${li}
            </ul>
          </div>
`;
    total += items.length;
  }
  sections += `      <section class="sitemap-group">
        <h2><a href="${esc(meta.page)}">${esc(meta.label)}</a> <span class="sitemap-count">${list.length} models</span></h2>
${blocks}      </section>
`;
}

const title = 'Product Index | All FeliClean Cleaning Equipment, Plastic Products, Mop & Hotel Supplies';
const desc =
  'Complete index of FeliClean products: scrubber dryers, brush machines, vacuum cleaners, carpet machines, blowers, dustbins, service carts, mops, cleaning tools and hotel supplies. Find the model number you need.';

// ---- template: reuse header/footer from an existing inner page ----
let html = read('cleaning-equipment.html');
html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
html = html.replace(/<meta name="description" content="[\s\S]*?">/, `<meta name="description" content="${esc(desc)}">`);
html = html.replace(/<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="https://feliclean.com/sitemap.html">');
html = html.replace(/<meta property="og:title" content="[\s\S]*?">/, `<meta property="og:title" content="${esc(title)}">`);
html = html.replace(/<meta property="og:description" content="[\s\S]*?">/, `<meta property="og:description" content="${esc(desc)}">`);
html = html.replace(/<meta property="og:url" content="[^"]*">/, '<meta property="og:url" content="https://feliclean.com/sitemap.html">');
html = html.replace(/<meta name="twitter:title" content="[\s\S]*?">/, `<meta name="twitter:title" content="${esc(title)}">`);
html = html.replace(/<meta name="twitter:description" content="[\s\S]*?">/, `<meta name="twitter:description" content="${esc(desc)}">`);

const ld = `{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"https://feliclean.com/"},{"@type":"ListItem","position":2,"name":"Products","item":"https://feliclean.com/products.html"},{"@type":"ListItem","position":3,"name":"Product Index","item":"https://feliclean.com/sitemap.html"}]}`;
html = html.replace(/<script type="application\/ld\+json">\{"@context":"https:\/\/schema\.org","@type":"BreadcrumbList"[\s\S]*?<\/script>/, `<script type="application/ld+json">${ld}</script>`);

const main = `<main class="main">
    <section class="page-header">
      <div class="container" data-aos="fade-up">
        <h1>Product Index</h1>
        <p class="page-subtitle">Every FeliClean model in one place — ${total} products across cleaning equipment, plastic products, service carts, mops, cleaning tools and hotel supplies.</p>
        <div class="page-breadcrumb">
          <a href="index.html">Home</a> / <a href="products.html">Products</a> / Product Index
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="sitemap-intro" data-aos="fade-up">
          <p>Guangzhou Feliclean Co., Ltd manufactures and exports commercial cleaning equipment and plastic products for hotels, shopping malls, property management companies, hospitals, factories and cleaning contractors. Use this index to jump straight to the model you are looking for, or <a href="index.html#contact">send us your requirement</a> and we will recommend the right machine.</p>
        </div>
${sections}        <div class="sitemap-pages" data-aos="fade-up">
          <h2>Main pages</h2>
          <ul class="sitemap-list">
            <li><a href="index.html">Home</a></li>
            <li><a href="products.html">All Products</a></li>
            <li><a href="cleaning-equipment.html">Cleaning Equipment</a></li>
            <li><a href="plastic.html">Plastic Products</a></li>
            <li><a href="service-cart.html">Service Cart</a></li>
            <li><a href="cleaning-tools.html">Cleaning Tools</a></li>
            <li><a href="mop.html">Mop</a></li>
            <li><a href="hotel-supplies.html">Hotel Supplies</a></li>
            <li><a href="download.html">Download Catalogue</a></li>
            <li><a href="quote.html">Request a Quote</a></li>
          </ul>
        </div>
      </div>
    </section>
  </main>`;

html = html.replace(/<main class="main">[\s\S]*?<\/main>/, main);
html = html.replace(/\s*class="active"/g, '');

// extra styles for the index lists
const css = `
  <style>
    .sitemap-intro p{max-width:900px;margin-bottom:34px;color:#4a5560}
    .sitemap-group{margin-bottom:34px}
    .sitemap-group h2{font-size:22px;font-weight:700;color:#0f2b3d;margin-bottom:18px;padding-bottom:10px;border-bottom:2px solid #e6ecef}
    .sitemap-group h2 a{color:#0f2b3d}
    .sitemap-count{font-size:13px;font-weight:500;color:#7b8794;margin-left:8px}
    .sitemap-cat{margin-bottom:20px}
    .sitemap-cat h3{font-size:15px;font-weight:700;color:#14795a;text-transform:uppercase;letter-spacing:.04em;margin-bottom:10px}
    .sitemap-list{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:6px 24px}
    .sitemap-list li{font-size:14px;line-height:1.5}
    .sitemap-list a{color:#37505f}
    .sitemap-list a:hover{color:#14795a;text-decoration:underline}
    .sitemap-pages{margin-top:40px}
  </style>
</head>`;
html = html.replace('</head>', css);

write('sitemap.html', html);
console.log(`sitemap.html written: ${total} product links, ${byGroup.size} groups`);
