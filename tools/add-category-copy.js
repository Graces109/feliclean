/* Add unique category copy to the four category pages that currently have no
 * registered models (Service Cart, Cleaning Tools, Mop, Hotel Supplies), so they
 * are useful landing pages instead of thin pages.
 * Idempotent: pages that already contain the block are skipped.
 * Usage: node tools/add-category-copy.js
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

const COPY = {
  'cleaning-tools.html': {
    heading: 'Commercial Cleaning Tools for Hotels, Malls and Contract Cleaners',
    paras: [
      'Feliclean supplies the hand tools that cleaning teams reach for every day: brooms and shovels, pick-up tools, brushes, squeegees, glass scrapes and aluminium telescopic poles. They are the accessories that decide how fast a lobby, corridor or washroom can be turned around, so we focus on solid joints, straight edges and handles that stay tight after months of daily use.',
      'The range covers both wet and dry work. Soft and stiff brushes handle dusting, scrubbing and grout cleaning; stainless steel and plastic squeegees clear water from tile, stone and glass without streaking; telescopic poles extend the reach for high windows, ceilings and glass curtain walls. Because these items are usually bought together, we can quote them as a mixed set with your mops, carts and chemicals, which keeps your container load balanced and your landed cost down.',
      'Tell us the surfaces you clean and the working width you prefer, and we will recommend the right combination. Samples can be sent before you commit to a full order, spare heads and blades are available for repeat orders, and export packing is strengthened for long sea freight.',
    ],
  },
  'mop.html': {
    heading: 'Commercial Mops and Mop Heads for Professional Floor Care',
    paras: [
      'Mopping is still the most common way to clean hard floors, and the mop decides the result. Feliclean offers lobby mops, flat mops, pressing mops, floor mops, replacement mop heads and clips, so a facility can standardise on one system across guest rooms, corridors, restaurants and back-of-house areas.',
      'Flat mops are the practical choice for large open floors and quick spill response; lobby mops and string mops carry more water for entrance areas and rough tile; pressing mops let the operator wring without bending, which reduces strain during long shifts. Heads are available in microfiber and cotton blends, and the handles are matched to the head so the mop does not twist or loosen in use.',
      'We supply hotels, property management companies, hospitals and contract cleaning firms, and we understand that mops are consumables: what matters is consistent quality at a repeatable price. Send us the head size, yarn type and handle length you use today, and we will quote against your current specification. Mixed orders with buckets, carts and cleaning tools are welcome, and replacement heads can be shipped separately so you are never short.',
    ],
  },
  'service-cart.html': {
    heading: 'Hotel and Janitorial Service Carts Built for Daily Housekeeping',
    paras: [
      'A service cart carries everything a housekeeper or cleaner needs in one trip, so it has to be stable, quiet and easy to steer in narrow corridors. Feliclean supplies multipurpose cleaning carts, restaurant service carts, guest room service carts and medical cleaning carts, all designed around the way housekeeping and janitorial teams actually work.',
      'The bodies are moulded in engineering plastic with reinforced ribs, which keeps them light enough for one person to push while staying rigid when loaded with linen, amenities, chemicals and waste bags. Swivel castors make tight turns in guest room corridors manageable, and the shelves and bins are arranged so wet and dry items stay apart. Restaurant carts are configured for tray and table service, while medical carts add closed storage for cleaning in wards and clinics.',
      'Carts ship knocked down or assembled depending on the container plan, and we can match colours and add your logo for hotel groups and distributors. Tell us the room count, the items your team carries and the aisle width you work with, and we will propose a layout. Spare castors and shelves are available for long-term maintenance.',
    ],
  },
  'hotel-supplies.html': {
    heading: 'Hotel Supplies: Tissue Boxes, Dispensers and Guest Room Essentials',
    paras: [
      'Hotel supplies are the small items guests notice. Feliclean supplies tissue boxes and dispensers for guest rooms, lobbies and public washrooms, in finishes that stay presentable after daily cleaning and refilling.',
      'Tissue boxes are selected for rigidity so the box does not collapse when the last tissues are pulled, and dispensers are built for one-hand operation with a lockable body that keeps refills secure in public areas. Surface finishes are chosen to resist moisture and cleaning chemicals, which matters in bathrooms and poolside washrooms. Sizes suit standard facial tissue and roll tissue formats, and colours can be matched to the room scheme.',
      'We work with hotel groups, serviced apartments, distributors and purchasing agents. Because these items are usually ordered together with dustbins, service carts and cleaning tools, we can combine them into one shipment and one set of documents. Send us your current specification or a sample photo, and we will confirm the closest match, the packing and the lead time before you order.',
    ],
  },
};

const STYLE = `
  <style>
    .cat-copy{max-width:960px;margin:44px auto 0}
    .cat-copy h2{font-size:24px;font-weight:700;color:#0f2b3d;margin-bottom:16px}
    .cat-copy p{color:#4a5560;margin-bottom:14px}
  </style>
</head>`;

let changed = 0;
for (const [file, data] of Object.entries(COPY)) {
  const p = path.join(root, file);
  let html = fs.readFileSync(p, 'utf8');
  if (html.includes('class="cat-copy"')) {
    console.log('already has copy:', file);
    continue;
  }
  const paras = data.paras.map((t) => `          <p>${t}</p>`).join('\n');
  const block = `        <div class="cat-copy" data-aos="fade-up">
          <h2>${data.heading}</h2>
${paras}
        </div>
`;

  const marker = '        <div class="text-center mt-5" data-aos="fade-up">';
  const at = html.lastIndexOf(marker);
  if (at < 0) {
    console.log('marker missing:', file);
    continue;
  }
  html = html.slice(0, at) + block + html.slice(at);

  // add the small style block once, right before </head>
  if (!html.includes('.cat-copy{max-width')) {
    html = html.replace('</head>', STYLE);
  }

  fs.writeFileSync(p, html, 'utf8');
  changed++;
}
console.log('category copy added to', changed, 'pages');
