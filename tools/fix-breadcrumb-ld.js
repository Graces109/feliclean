/* Give the last BreadcrumbList item on each product page the canonical
 * "MODEL + Product Name" from the registry (assets/js/products-data.js).
 * If the crumb shows a variant model that differs from the registry model
 * (a-101-154rpm-floor-brush-a-101.html shows A-101B), the variant is kept and the registry name's model
 * prefix is swapped for it, e.g. "A-101B 154rpm Floor Brush".
 * Idempotent. Usage: node tools/fix-breadcrumb-ld.js
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const sandbox = {};
new Function('window', fs.readFileSync(path.join(root, 'assets/js/products-data.js'), 'utf8'))(sandbox);
const products = sandbox.FELI_PRODUCTS || [];

const BLOCK = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
const MODEL_RE = /^[A-Z]{1,3}-\d{3}[A-Z]?$/;

let changed = 0;
const kept = [];

for (const prod of products) {
  const p = path.join(root, prod.href);
  if (!fs.existsSync(p)) continue;
  let html = fs.readFileSync(p, 'utf8');

  let updated = false;
  html = html.replace(BLOCK, (match, body) => {
    let data;
    try {
      data = JSON.parse(body);
    } catch (e) {
      kept.push(`${prod.href}: invalid JSON-LD`);
      return match;
    }
    if (!data || data['@type'] !== 'BreadcrumbList') return match;
    const last = data.itemListElement && data.itemListElement[data.itemListElement.length - 1];
    if (!last) return match;

    const current = String(last.name || '').trim();
    let target = null;

    if (current === prod.model) {
      target = prod.name;
    } else if (MODEL_RE.test(current) && current !== prod.model) {
      const tail = prod.name.startsWith(prod.model)
        ? prod.name.slice(prod.model.length).trim()
        : prod.name;
      target = `${current} ${tail}`;
    } else {
      kept.push(`${prod.href}: crumb "${current}" left as-is`);
      return match;
    }

    if (current === target) return match;
    last.name = target;
    updated = true;
    return `<script type="application/ld+json">${JSON.stringify(data, null, 2)}</script>`;
  });

  if (updated) {
    fs.writeFileSync(p, html, 'utf8');
    changed++;
  }
}

console.log('breadcrumb ld updated:', changed, '| untouched:', kept.length);
if (kept.length) console.log(kept.slice(0, 10).join('\n'));
