/* Remove the Product JSON-LD block from product detail pages.
 *
 * Why: Google's product snippet requires at least one of offers / review /
 * aggregateRating. Feliclean is a quote-only B2B supplier with no public price,
 * so the Product markup is permanently "invalid item" in Search Console and can
 * never produce a rich result. BreadcrumbList stays, so breadcrumbs still show.
 * Keeping a per-product `@type: Product` object with `offers` and no price only
 * generates the same error.
 *
 * To re-enable later (when a public FOB price exists), add back a Product object
 * that includes:
 *   "offers": { "@type": "Offer", "url": "<page>", "priceCurrency": "USD",
 *               "price": "<number>", "availability": "https://schema.org/InStock",
 *               "priceValidUntil": "YYYY-MM-DD" }
 *
 * Usage: node tools/strip-product-schema.js            (apply)
 *        node tools/strip-product-schema.js --dry-run  (report only)
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dry = process.argv.includes('--dry-run');
const files = fs.readdirSync(root).filter((f) => f.toLowerCase().endsWith('.html'));

const BLOCK = /<script type="application\/ld\+json">([\s\S]*?)<\/script>\s*/g;

let touched = 0;
let removedBlocks = 0;
const problems = [];

for (const file of files) {
  const p = path.join(root, file);
  let html = fs.readFileSync(p, 'utf8');
  let localRemoved = 0;

  html = html.replace(BLOCK, (match, body) => {
    let data;
    try {
      data = JSON.parse(body);
    } catch (e) {
      problems.push(`${file}: invalid JSON-LD (${e.message})`);
      return match;
    }
    if (data && data['@type'] === 'Product') {
      localRemoved++;
      return '';
    }
    return match;
  });

  if (localRemoved) {
    touched++;
    removedBlocks += localRemoved;
    if (!dry) fs.writeFileSync(p, html, 'utf8');
  }
}

console.log(`${dry ? '[dry-run] ' : ''}pages with Product markup: ${touched}, blocks removed: ${removedBlocks}`);
if (problems.length) console.log('problems:\n' + problems.join('\n'));
