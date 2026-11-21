// Builds the Haveli nutrition booklet (A4 PDF) from nutrition.txt.
//
//   npm run nutrition            → public/assets/docs/haveli-nutrition.pdf (the file the site links to)
//
// The year on the cover and footers is the current year; set NUTRITION_YEAR=2027 to override.
//
// Renders an HTML page in the site's brand (Rozha One + Mukta, crimson, brass, cream,
// the colour strips of the site intro and the seal) and prints it with headless Chrome.
// Set CHROME=/path/to/chrome if `google-chrome` isn't on the PATH. Works offline.

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const YEAR = Number(process.env.NUTRITION_YEAR) || new Date().getFullYear();
const NAME = 'Haveli Indian / Pakistan Restaurant';
const OUT_HTML = join(here, 'build', 'nutrition.html');
// No year in the file name, so the site's link never has to change.
const OUT_PDF = join(root, 'public', 'assets', 'docs', 'haveli-nutrition.pdf');

// ---------- Parse ----------

/** Label rows in print order: key → [label, level] (0 main, 1 indented, 2 twice). */
const ROWS = [
  ['fat', 'Total fat', 0],
  ['sat', 'Saturated', 1],
  ['trans', 'Trans', 1],
  ['poly', 'Polyunsaturated', 1],
  ['mono', 'Monounsaturated', 1],
  ['chol', 'Cholesterol', 0],
  ['sodium', 'Sodium', 0],
  ['carbs', 'Carbohydrates', 0],
  ['fiber', 'Dietary fibre', 1],
  ['sugars', 'Sugars', 1],
  ['added', 'Added sugars', 2],
  ['protein', 'Protein', 0],
  ['vitd', 'Vitamin D', 0, 'micro'],
  ['vita', 'Vitamin A', 0, 'micro'],
  ['vitc', 'Vitamin C', 0, 'micro'],
  ['calcium', 'Calcium', 0, 'micro'],
  ['iron', 'Iron', 0, 'micro'],
  ['potassium', 'Potassium', 0, 'micro'],
  ['caffeine', 'Caffeine', 0, 'micro'],
];
const KEYS = new Set([...ROWS.map((r) => r[0]), 'calfat']);

function parse(text) {
  const sections = [];
  let dish = null;
  text.split('\n').forEach((raw, i) => {
    const line = raw.trim();
    const where = `nutrition.txt line ${i + 1}`;
    if (!line || line.startsWith('#') && !line.startsWith('##')) {
      return;
    }
    if (line.startsWith('## ')) {
      sections.push({ name: line.slice(3).trim(), dishes: [] });
      return;
    }
    if (line.includes('|')) {
      const [name, serving, kcal] = line.split('|').map((s) => s.trim());
      if (!sections.length || !name || !serving || !kcal) {
        throw new Error(`${where}: expected "Name | serving | calories" under a ## section`);
      }
      dish = { name, serving, kcal, values: {} };
      sections.at(-1).dishes.push(dish);
      return;
    }
    if (!dish) {
      throw new Error(`${where}: values before any dish`);
    }
    for (const part of line.split(';').map((s) => s.trim()).filter(Boolean)) {
      const [key, amount, dv] = part.split(/\s+/);
      if (!KEYS.has(key)) {
        throw new Error(`${where}: unknown key "${key}"`);
      }
      dish.values[key] = { amount: amount === '-' ? '' : amount, dv: dv ?? '' };
    }
  });
  return sections;
}

// ---------- Render ----------

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** "17g" → "17 g", "0.2mcg" → "0.2 mcg". */
const unit = (s) => s.replace(/^([\d.]+)(mcg|mg|g)$/, '$1 $2');
const pct = (dv) => (dv ? parseFloat(dv) : null);
const slug = (s) => s.toLowerCase().replace(/[^a-z]+/g, '-');

function card(dish) {
  const v = dish.values;
  const macro = (key, label) =>
    `<div class="macro"><b>${v[key]?.amount ? esc(unit(v[key].amount)) : '–'}</b><span>${label}</span></div>`;
  const rows = ROWS.filter(([key]) => v[key])
    .map(([key, label, level, group]) => {
      const { amount, dv } = v[key];
      const p = pct(dv);
      const bar = p === null ? '' : `<i style="--w:${Math.min(p, 100)}%"${p >= 20 ? ' class="hi"' : ''}></i>`;
      return `<tr class="l${level}${group ? ` ${group}` : ''}"><th>${label}</th><td class="amt">${esc(unit(amount))}</td><td class="dv">${bar}${esc(dv)}</td></tr>`;
    })
    .join('');
  return `
  <article class="card">
    <header>
      <h3>${esc(dish.name)}</h3>
      <p class="serving">Per serving · ${esc(unit(dish.serving.replace(/(\d) g\b/, '$1g')))}</p>
    </header>
    <div class="kcal"><b>${esc(dish.kcal)}</b><span>kcal${v.calfat ? ` · ${esc(v.calfat.amount || v.calfat.dv)} from fat` : ''}</span></div>
    <div class="macros">${macro('protein', 'Protein')}${macro('carbs', 'Carbs')}${macro('fat', 'Fat')}</div>
    <table>
      <thead><tr><th></th><th class="amt">Amount</th><th class="dv">% DV*</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </article>`;
}

/** The site's self-hosted fonts (public/assets/fonts), so the build works offline. */
function fontFaces() {
  const face = (family, weight, file) =>
    `@font-face { font-family: '${family}'; font-weight: ${weight}; font-display: block; src: url('${pathToFileURL(join(root, 'public/assets/fonts', file)).href}') format('woff2'); }`;
  return [
    ...[400, 500, 600].flatMap((w) => [face('Mukta', w, `mukta-${w}-latin.woff2`), face('Mukta', w, `mukta-${w}-latin-ext.woff2`)]),
    face('Rozha One', 400, 'rozha-one-400-latin.woff2'),
    face('Rozha One', 400, 'rozha-one-400-latin-ext.woff2'),
  ].join('\n  ');
}

function render(sections) {
  const asset = (p) => pathToFileURL(join(root, 'public', p)).href;
  const total = sections.reduce((n, s) => n + s.dishes.length, 0);
  const contents = sections
    .map((s, i) => `<li><a href="#${slug(s.name)}"><span class="n">${String(i + 1).padStart(2, '0')}</span>${esc(s.name)}<span class="c">${s.dishes.length}</span></a></li>`)
    .join('');
  const body = sections
    .map(
      (s, i) => `
  <section class="course" id="${slug(s.name)}">
    <h2><span class="n">${String(i + 1).padStart(2, '0')}</span>${esc(s.name)}<span class="c">${s.dishes.length} ${s.dishes.length === 1 ? 'dish' : 'dishes'}</span></h2>
    <div class="grid">${s.dishes.map(card).join('')}</div>
  </section>`,
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${NAME} · Nutrition facts ${YEAR}</title>
<style>
  ${fontFaces()}
  :root {
    --crimson: #a61c2e; --crimson-hi: #c22a3e; --gold: #be9c63; --gold-hi: #d8bd8a;
    --gold-line: rgb(190 156 99 / 0.34); --night: #0b0e11; --yogurt: #f5efe6; --yogurt-hi: #fbf9f5;
    --ink: #0b0e11; --ink-2: #574e45; --ink-line: rgb(11 14 17 / 0.14);
    --display: 'Rozha One', Georgia, serif; --text: 'Mukta', system-ui, sans-serif;
  }
  @page {
    size: A4;
    margin: 14mm 13mm 16mm;
    background: var(--yogurt);
    @bottom-left { content: '${NAME} · Nutrition facts ${YEAR}'; font: 500 7.5pt var(--text); color: #8a7f73; }
    @bottom-right { content: counter(page) ' / ' counter(pages); font: 500 7.5pt var(--text); color: #8a7f73; }
  }
  @page cover { margin: 0; @bottom-left { content: none; } @bottom-right { content: none; } }
  * { box-sizing: border-box; }
  html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; background: var(--yogurt); color: var(--ink); font: 400 8pt/1.35 var(--text); }
  h1, h2, h3 { font-family: var(--display); font-weight: 400; margin: 0; }
  p { margin: 0; }
  a { color: inherit; text-decoration: none; }

  /* ---------- Cover ---------- */
  .cover {
    page: cover; position: relative; height: 297mm; overflow: hidden; padding: 42mm 20mm 20mm;
    display: flex; flex-direction: column; background: var(--night); color: #f5efe6;
  }
  /* The eight brand-colour strips of the site's intro, as a band across the top.
     Plain solid rectangles only: no patterns, masks or transparency, so viewers draw it instantly. */
  .cover .band { position: absolute; top: 0; left: 0; right: 0; height: 22mm; display: grid; grid-template-columns: repeat(8, 1fr); }
  .cover .band i { display: block; }
  .cover .band i + i { border-left: 0.3mm solid #8a6a45; }
  .cover::after { content: ''; position: absolute; inset: 29mm 7mm 7mm; border: 0.3mm solid #483e2d; pointer-events: none; }
  .cover > * { position: relative; }
  .cover .seal { width: 46mm; height: 46mm; }
  .cover .kicker { margin-top: auto; color: var(--gold); font: 500 8.5pt var(--text); letter-spacing: 0.22em; text-transform: uppercase; }
  .cover h1 { margin-top: 5mm; font-size: 58pt; line-height: 0.98; letter-spacing: -0.01em; }
  .cover h1 em { font-style: normal; color: var(--gold); }
  .cover .lead { max-width: 118mm; margin-top: 7mm; color: #c2bdb7; font-size: 11.5pt; line-height: 1.55; }
  .cover .contents { display: grid; grid-template-columns: 1fr 1fr; gap: 0 10mm; margin: 12mm 0 0; padding: 6mm 0 0; border-top: 0.3mm solid #483e2d; list-style: none; }
  .cover .contents a { display: flex; align-items: baseline; gap: 3mm; padding: 1.6mm 0; border-bottom: 0.2mm solid #2b2920; font: 400 13pt var(--display); }
  .cover .contents .n { color: var(--crimson-hi); font: 500 8pt var(--text); letter-spacing: 0.06em; }
  .cover .contents .c { margin-left: auto; color: #979591; font: 400 8.5pt var(--text); }
  .cover .foot { display: flex; justify-content: space-between; gap: 8mm; margin-top: 12mm; color: #a5a29e; font-size: 8.5pt; }
  .cover .foot b { display: block; color: var(--gold); font-weight: 500; }


  /* ---------- Sections ---------- */
  .course + .course { margin-top: 7mm; }
  .course h2 {
    display: flex; align-items: baseline; gap: 4mm; margin-bottom: 4mm; padding-bottom: 2.5mm;
    border-bottom: 0.4mm solid var(--ink); font-size: 22pt; line-height: 1.05; break-after: avoid;
  }
  .course h2 .n { color: var(--crimson); font: 500 9pt var(--text); letter-spacing: 0.06em; }
  .course h2 .c { margin-left: auto; color: var(--ink-2); font: 400 8.5pt var(--text); }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm; }

  /* ---------- Card ---------- */
  .card { display: flex; flex-direction: column; padding: 3.6mm 3.6mm 3mm; border: 0.25mm solid var(--ink-line); border-top: 0.9mm solid var(--crimson); background: var(--yogurt-hi); break-inside: avoid; }
  .card h3 { font-size: 12.5pt; line-height: 1.1; }
  .card .serving { margin-top: 0.8mm; color: var(--ink-2); font-size: 7.5pt; }
  .kcal { display: flex; align-items: baseline; gap: 1.6mm; margin-top: 2.6mm; }
  .kcal b { font: 400 22pt/1 var(--display); color: var(--crimson); }
  .kcal span { color: var(--ink-2); font-size: 7.5pt; }
  .macros { display: grid; grid-template-columns: repeat(3, 1fr); margin: 2.6mm 0 2mm; border-block: 0.25mm solid var(--ink-line); }
  .macro { display: flex; flex-direction: column; padding: 1.6mm 0 1.4mm; }
  .macro + .macro { padding-left: 2.4mm; border-left: 0.25mm solid var(--ink-line); }
  .macro b { font: 600 10pt/1.1 var(--text); }
  .macro span { color: var(--ink-2); font-size: 6.8pt; letter-spacing: 0.04em; text-transform: uppercase; }
  table { width: 100%; border-collapse: collapse; font-size: 7.2pt; font-variant-numeric: tabular-nums; }
  thead th { padding-bottom: 0.8mm; color: #8a7f73; font-size: 6.4pt; font-weight: 500; letter-spacing: 0.04em; text-transform: uppercase; }
  td, th { padding: 0.42mm 0; text-align: left; vertical-align: baseline; font-weight: 400; }
  tbody tr { border-top: 0.2mm solid rgb(11 14 17 / 0.07); }
  tbody tr.l0 th { font-weight: 600; }
  tbody tr.l1 th { padding-left: 2.6mm; color: var(--ink-2); }
  tbody tr.l2 th { padding-left: 5.2mm; color: var(--ink-2); }
  tbody tr.micro th { font-weight: 400; }
  tbody tr.micro:not(.micro + .micro) { border-top: 0.35mm solid rgb(11 14 17 / 0.22); }
  th { white-space: nowrap; }
  .amt { width: 14mm; text-align: right; white-space: nowrap; }
  .dv { width: 17mm; padding-left: 1.5mm; text-align: right; white-space: nowrap; }
  td.dv i { display: inline-block; width: 6.5mm; height: 0.7mm; margin-right: 1.4mm; vertical-align: 0.35mm; border-radius: 0.5mm; background: linear-gradient(90deg, var(--gold) var(--w), rgb(11 14 17 / 0.08) 0); }
  td.dv i.hi { background: linear-gradient(90deg, var(--crimson) var(--w), rgb(11 14 17 / 0.07) 0); }

  /* ---------- Notes ---------- */
  .notes { position: relative; overflow: hidden; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 7mm; margin-top: 8mm; padding: 7mm 8mm; background: var(--night); color: rgb(245 239 230 / 0.75); break-inside: avoid; }
  .notes::after { content: ''; position: absolute; inset: 2mm; border: 0.25mm solid var(--gold-line); }
  .notes h2 { color: var(--gold); font: 500 9pt var(--text); }
  .notes p { margin-top: 1.6mm; font-size: 7.6pt; line-height: 1.5; }
  .notes .key { display: flex; gap: 4mm; }
  .notes .key span { display: inline-flex; align-items: center; gap: 1.6mm; }
  .notes .key i { display: block; width: 8mm; height: 0.8mm; border-radius: 0.5mm; background: linear-gradient(90deg, var(--gold) var(--w), rgb(245 239 230 / 0.15) 0); }
  .notes .key i.hi { background: linear-gradient(90deg, var(--crimson-hi) var(--w), rgb(245 239 230 / 0.15) 0); }
</style>
</head>
<body>
  <section class="cover">
    <div class="band">${['#a61c2e', '#861525', '#6a0f1d', '#191c1e', '#191c1e', '#6a0f1d', '#861525', '#a61c2e'].map((c) => `<i style="background:${c}"></i>`).join('')}</div>
    <img class="seal" src="${asset('assets/logo/haveli-yogurt.svg')}" alt="Haveli">
    <p class="kicker">${NAME} · ${YEAR}</p>
    <h1>Nutrition <em>facts</em></h1>
    <p class="lead">Energy, macronutrients and minerals for ${total} dishes from our kitchen, per serving as we serve it. Spice levels and side orders change the numbers a little; ask your server if you need the detail.</p>
    <ol class="contents">${contents}</ol>
    <div class="foot">
      <p><b>Visit</b>Strada Episcopul Radu 3, Sector 2, Bucharest</p>
      <p><b>Call</b>021 211 03 90 · 0721 721 640</p>
      <p><b>Online</b>haveli.ro</p>
    </div>
  </section>

  <main>
    ${body}
    <aside class="notes">
      <div>
        <h2>How to read the cards</h2>
        <p>Each card is one serving: energy in kcal, protein, carbs and fat at a glance, then the full breakdown. % DV is the share of a day’s intake.</p>
        <p class="key"><span><i style="--w:30%"></i>under 20%</span><span><i class="hi" style="--w:70%"></i>20% or more</span></p>
      </div>
      <div>
        <h2>Allergens</h2>
        <p>Please tell your server about any allergies before you order. Our dishes may contain nuts, gluten, mustard, dairy or crustaceans, and everything is cooked in one kitchen.</p>
      </div>
      <div>
        <h2>About these numbers</h2>
        <p>Values are estimates per serving and vary with the batch, the spice level and anything added at the table. * The % Daily Value (DV) tells you how much a nutrient in a serving of food contributes to a daily diet; 2,000 kcal a day is used for general nutrition advice.</p>
      </div>
    </aside>
  </main>
</body>
</html>`;
}

// ---------- Build ----------

const sections = parse(readFileSync(join(here, 'nutrition.txt'), 'utf8'));
mkdirSync(dirname(OUT_HTML), { recursive: true });
writeFileSync(OUT_HTML, render(sections));
const chrome = process.env.CHROME || 'google-chrome';
execFileSync(chrome, [
  '--headless',
  '--disable-gpu',
  '--no-pdf-header-footer',
  '--allow-file-access-from-files',
  '--virtual-time-budget=15000',
  `--print-to-pdf=${OUT_PDF}`,
  pathToFileURL(OUT_HTML).href,
], { stdio: 'inherit' });
const count = sections.reduce((n, s) => n + s.dishes.length, 0);
console.log(`${count} dishes in ${sections.length} sections → ${OUT_PDF}`);
