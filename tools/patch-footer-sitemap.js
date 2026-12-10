/* Insert a "Product Index (Site Map)" link into the footer Products list of every page.
 * Idempotent: pages that already carry the link are skipped.
 * Usage: node tools/patch-footer-sitemap.js
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const files = fs.readdirSync(root).filter((f) => f.toLowerCase().endsWith('.html'));

let changed = 0;
let skipped = 0;

for (const file of files) {
  const p = path.join(root, file);
  let html = fs.readFileSync(p, 'utf8');

  const fStart = html.indexOf('<footer id="footer"');
  const fEnd = html.indexOf('</footer>', fStart);
  if (fStart < 0 || fEnd < 0) {
    console.log('no footer:', file);
    continue;
  }
  const footer = html.slice(fStart, fEnd);
  if (footer.includes('href="sitemap.html"')) {
    skipped++;
    continue;
  }

  const anchor = '<li><a href="hotel-supplies.html">Hotel Supplies</a></li>';
  const at = footer.indexOf(anchor);
  if (at < 0) {
    console.log('anchor missing:', file);
    continue;
  }
  // keep the same indentation as the anchor line
  const lineStart = footer.lastIndexOf('\n', at) + 1;
  const indent = footer.slice(lineStart, at).replace(/[^\s]/g, ' ');
  const newFooter =
    footer.slice(0, at + anchor.length) +
    '\n' +
    indent +
    '<li><a href="sitemap.html">Product Index (Site Map)</a></li>' +
    footer.slice(at + anchor.length);

  html = html.slice(0, fStart) + newFooter + html.slice(fEnd);
  fs.writeFileSync(p, html, 'utf8');
  changed++;
}

console.log(`footer patched: ${changed}, already had link: ${skipped}, total html: ${files.length}`);
