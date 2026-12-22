#!/usr/bin/env node
// Generates the pixel-art SVGs used in the profile README.
//
//   node scripts/generate.mjs static assets   -> header, footer and section titles (committed)
//   node scripts/generate.mjs cards  dist     -> project cards and stats (built daily by the workflow)
//
// The cards mode needs GITHUB_TOKEN. Use --mock to preview them with fake data.

import fs from 'node:fs';
import path from 'node:path';

const USER = process.env.GH_USER || 'DiasDias106';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
const PINNED = [
  'Planet_Hunter',
  'F1_Website_and_Dashboard',
  'Fallout_Forum_and_Store',
  'Fallout-WPF-Multi-Purpose-Themed-Application',
  'Warehouse_Management_System',
  'Multiplayer_Dice_Game',
];
// Only programming languages: notebooks, markup, styling and config files are left out.
const EXCLUDED_LANGS = ['Jupyter Notebook', 'TeX', 'BibTeX Style', 'HTML', 'CSS', 'SCSS', 'Dockerfile', 'Makefile', 'CMake', 'Batchfile', 'Hack'];

const C = {
  bg: '#0d1117',
  panel: '#161b22',
  border: '#30363d',
  orange: '#F38020',
  orangeDark: '#8a4310',
  yellow: '#ffd166',
  white: '#e6edf3',
  gray: '#8b949e',
  dim: '#484f58',
  green: '#3fb950',
};

// ---------------------------------------------------------------- bitmap font (5x7)

const FONT_SRC = {
  A: '.###.|#...#|#...#|#####|#...#|#...#|#...#',
  B: '####.|#...#|#...#|####.|#...#|#...#|####.',
  C: '.###.|#...#|#....|#....|#....|#...#|.###.',
  D: '####.|#...#|#...#|#...#|#...#|#...#|####.',
  E: '#####|#....|#....|####.|#....|#....|#####',
  F: '#####|#....|#....|####.|#....|#....|#....',
  G: '.###.|#...#|#....|#.###|#...#|#...#|.####',
  H: '#...#|#...#|#...#|#####|#...#|#...#|#...#',
  I: '###|.#.|.#.|.#.|.#.|.#.|###',
  J: '..###|...#.|...#.|...#.|...#.|#..#.|.##..',
  K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#',
  L: '#....|#....|#....|#....|#....|#....|#####',
  M: '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#',
  N: '#...#|#...#|##..#|#.#.#|#..##|#...#|#...#',
  O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.',
  P: '####.|#...#|#...#|####.|#....|#....|#....',
  Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#',
  R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#',
  S: '.####|#....|#....|.###.|....#|....#|####.',
  T: '#####|..#..|..#..|..#..|..#..|..#..|..#..',
  U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.',
  V: '#...#|#...#|#...#|#...#|#...#|.#.#.|..#..',
  W: '#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.',
  X: '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
  Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..',
  Z: '#####|....#|...#.|..#..|.#...|#....|#####',
  0: '.###.|#...#|#..##|#.#.#|##..#|#...#|.###.',
  1: '.#.|##.|.#.|.#.|.#.|.#.|###',
  2: '.###.|#...#|....#|...#.|..#..|.#...|#####',
  3: '####.|....#|....#|.###.|....#|....#|####.',
  4: '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.',
  5: '#####|#....|####.|....#|....#|#...#|.###.',
  6: '.###.|#....|#....|####.|#...#|#...#|.###.',
  7: '#####|....#|...#.|..#..|.#...|.#...|.#...',
  8: '.###.|#...#|#...#|.###.|#...#|#...#|.###.',
  9: '.###.|#...#|#...#|.####|....#|....#|.###.',
  ' ': '...|...|...|...|...|...|...',
  '.': '.|.|.|.|.|.|#',
  ',': '..|..|..|..|..|.#|#.',
  '!': '#|#|#|#|#|.|#',
  '?': '.###.|#...#|....#|...#.|..#..|.....|..#..',
  ':': '.|.|#|.|.|#|.',
  ';': '..|..|.#|..|..|.#|#.',
  "'": '#|#|.|.|.|.|.',
  '"': '#.#|#.#|...|...|...|...|...',
  '-': '....|....|....|####|....|....|....',
  '+': '.....|..#..|..#..|#####|..#..|..#..|.....',
  '=': '....|....|####|....|####|....|....',
  '/': '....#|...#.|...#.|..#..|.#...|.#...|#....',
  '\\': '#....|.#...|.#...|..#..|...#.|...#.|....#',
  '_': '#####|.....|.....|.....|.....|.....|.....'.split('|').reverse().join('|'),
  '#': '.#.#.|.#.#.|#####|.#.#.|#####|.#.#.|.#.#.',
  '@': '.###.|#...#|#.###|#.#.#|#.###|#....|.###.',
  '&': '.##..|#..#.|#.#..|.#...|#.#.#|#..#.|.##.#',
  '%': '##..#|##..#|...#.|..#..|.#...|#..##|#..##',
  '*': '.....|#.#.#|.###.|#####|.###.|#.#.#|.....',
  '(': '..#|.#.|#..|#..|#..|.#.|..#',
  ')': '#..|.#.|..#|..#|..#|.#.|#..',
  '[': '###|#..|#..|#..|#..|#..|###',
  ']': '###|..#|..#|..#|..#|..#|###',
  '<': '...#|..#.|.#..|#...|.#..|..#.|...#',
  '>': '#...|.#..|..#.|...#|..#.|.#..|#...',
  '|': '#|#|#|#|#|#|#',
  '•': '...|...|.#.|###|.#.|...|...',
};
const FONT = Object.fromEntries(
  Object.entries(FONT_SRC).map(([ch, src]) => {
    const rows = src.split('|');
    return [ch, { rows, w: rows[0].length }];
  }),
);

function prep(str) {
  const out = [];
  const plain = String(str).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  for (const ch of plain) {
    if (ch === '·') out.push('•');
    else if (ch === '–' || ch === '—') out.push('-');
    else if (FONT[ch]) out.push(ch);
    else if (/\s/.test(ch)) out.push(' ');
    // anything else (emoji, symbols) is dropped
  }
  return out.join('').replace(/ +/g, ' ').trim();
}

function measure(str, s) {
  const chars = [...prep(str)];
  if (!chars.length) return 0;
  return chars.reduce((w, ch) => w + (FONT[ch].w + 1) * s, 0) - s;
}

function textPath(str, x, y, s, fill, extra = '') {
  let d = '';
  let cx = x;
  for (const ch of prep(str)) {
    const g = FONT[ch];
    g.rows.forEach((row, ry) => {
      let rx = 0;
      while (rx < row.length) {
        if (row[rx] !== '#') { rx++; continue; }
        const start = rx;
        while (rx < row.length && row[rx] === '#') rx++;
        const w = (rx - start) * s;
        d += `M${cx + start * s} ${y + ry * s}h${w}v${s}h-${w}z`;
      }
    });
    cx += (g.w + 1) * s;
  }
  return d ? `<path fill="${fill}" d="${d}"${extra}/>` : '';
}

// align: left | center | right; shadow: colour of a 1-pixel drop shadow
function text(str, x, y, s, fill, { align = 'left', shadow = null, shadowOffset = s, extra = '' } = {}) {
  const w = measure(str, s);
  const x0 = align === 'center' ? Math.round(x - w / 2) : align === 'right' ? x - w : x;
  let out = '';
  if (shadow) out += textPath(str, x0 + shadowOffset, y + shadowOffset, s, shadow, extra);
  return out + textPath(str, x0, y, s, fill, extra);
}

function fit(str, s, maxW) {
  let t = prep(str);
  if (measure(t, s) <= maxW) return t;
  while (t.length && measure(t + '...', s) > maxW) t = t.slice(0, -1);
  return t.trimEnd() + '...';
}

function wrap(str, s, maxW, maxLines) {
  const words = prep(str).split(' ').filter(Boolean);
  const lines = [];
  let cur = '';
  for (const word of words) {
    const next = cur ? cur + ' ' + word : word;
    if (measure(next, s) <= maxW) { cur = next; continue; }
    if (cur) lines.push(cur);
    cur = word;
    if (lines.length === maxLines) break;
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  const used = lines.join(' ').split(' ').length;
  if (used < words.length || lines.some((l) => measure(l, s) > maxW)) {
    lines[lines.length - 1] = fit(lines[lines.length - 1] + ' ' + words.slice(used).join(' '), s, maxW);
    for (let i = 0; i < lines.length - 1; i++) lines[i] = fit(lines[i], s, maxW);
  }
  return lines;
}

// ---------------------------------------------------------------- sprites and shapes

// rows: array of strings, each char a palette key ('.' = transparent)
function sprite(rows, pal, x, y, s, extra = '') {
  const byColor = {};
  rows.forEach((row, ry) => {
    [...row].forEach((ch, rx) => {
      if (ch === '.' || !pal[ch]) return;
      (byColor[pal[ch]] ||= []).push(`M${x + rx * s} ${y + ry * s}h${s}v${s}h-${s}z`);
    });
  });
  const paths = Object.entries(byColor).map(([fill, d]) => `<path fill="${fill}" d="${d.join('')}"/>`).join('');
  return extra ? `<g${extra}>${paths}</g>` : paths;
}

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;

// Box with a 1-unit border and notched (pixel) corners.
function panel(x, y, w, h, u, { fill = C.panel, border = C.border, shadow = null } = {}) {
  const shape = (ox, oy, col) =>
    rect(ox + u, oy, w - 2 * u, h, col) + rect(ox, oy + u, w, h - 2 * u, col);
  let out = '';
  if (shadow) out += shape(x + u, y + u, shadow);
  out += shape(x, y, border);
  out += rect(x + 2 * u, y + u, w - 4 * u, h - 2 * u, fill) + rect(x + u, y + 2 * u, w - 2 * u, h - 4 * u, fill);
  return out;
}

function svg(w, h, body, { title = '', style = '' } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" role="img"${title ? ` aria-label="${esc(title)}"` : ''}>
${title ? `<title>${esc(title)}</title>\n` : ''}${style ? `<style>${style}</style>\n` : ''}${body}
</svg>
`;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ICONS = {
  star: ['...#...', '..###..', '#######', '.#####.', '..###..', '.##.##.', '##...##'],
  fork: ['##.##', '##.##', '.#.#.', '..#..', '..#..', '.###.', '.###.'],
  folder: ['###.....', '#..####.', '#......#', '#......#', '#......#', '#......#', '########'],
  commit: ['..###..', '.#...#.', '#.....#', '#.....#', '#.....#', '.#...#.', '..###..'],
  pr: ['##...#.', '##..##.', '#..#.#.', '#...#.#', '#.....#', '##...##', '##...##'],
  issue: ['.#####.', '#.....#', '#..#..#', '#..#..#', '#.....#', '#..#..#', '.#####.'],
  repo: ['#####..', '#...#..', '#...###', '#...#.#', '#####.#', '..#...#', '..#####'],
  heart: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
  fire: ['...o....', '..oo....', '..ooo.o.', '.oooooo.', 'ooyyoooo', 'oyyyyooo', 'oyywyyoo', '.oyyyyo.'],
  case: ['..####..', '..#..#..', '########', '#oooooo#', '########', '#oooooo#', '########'],
  sword: ['.......#', '......##', '.....##.', '#...##..', '.#.##...', '..##....', '.#.#....', '#.......'],
  disk: ['#######.', '#.www.##', '#.www.##', '########', '#oooooo#', '#o####o#', '#oooooo#', '########'],
  chart: ['......##', '......##', '...##.##', '...##.##', '##.##.##', '##.##.##', '##.##.##', '########'],
};

// ---------------------------------------------------------------- static: header

function header() {
  const W = 1000, H = 240, u = 4;
  const r = rng(1066);
  let body = '';

  // sky: bands joined by a dithered row
  const bands = ['#05070c', '#080b12', '#0b0f18', '#0f1420', '#141a29'];
  const bandH = 12;
  bands.forEach((col, i) => { body += rect(0, i * bandH * u, W, bandH * u, col); });
  for (let i = 1; i < bands.length; i++) {
    let d = '';
    for (let x = 0; x < W / u; x += 2) d += `M${(x + (i % 2)) * u} ${(i * bandH - 1) * u}h${u}v${u}h-${u}z`;
    body += `<path fill="${bands[i]}" d="${d}"/>`;
  }

  // stars
  const starCols = [C.white, C.gray, C.yellow, '#ffb26b'];
  for (let i = 0; i < 90; i++) {
    const x = Math.floor(r() * (W / u)) * u;
    const y = Math.floor(r() * 36) * u;
    if (y > 24 && y < 160 && x > 230 && x < 960) continue; // keep the text area clean
    const col = starCols[Math.floor(r() * starCols.length)];
    const cls = r() < 0.45 ? ` class="tw t${1 + Math.floor(r() * 3)}"` : '';
    if (r() < 0.08) {
      body += sprite(['.#.', '###', '.#.'], { '#': col }, x - u, y - u, u, cls);
    } else {
      body += rect(x, y, u, u, col, cls);
    }
  }

  // moon
  const mx = 230, my = 10, mr = 7;
  let moon = '';
  for (let yy = -mr; yy <= mr; yy++) {
    for (let xx = -mr; xx <= mr; xx++) {
      if (xx * xx + yy * yy > mr * mr + 2) continue;
      const crater = (xx - 2) ** 2 + (yy + 2) ** 2 < 4 || (xx + 3) ** 2 + (yy - 3) ** 2 < 3 || (xx - 3) ** 2 + (yy - 4) ** 2 < 2;
      const shade = xx + yy > 7;
      moon += rect((mx + xx) * u, (my + yy) * u, u, u, crater ? '#cdb991' : shade ? '#e0cfa6' : '#f5e6c8');
    }
  }
  body += moon;

  // shooting star
  body += `<g class="shoot">${sprite(['#....', '.#...', '..#..', '...#.', '....#'].map((row, i) => row.replace('#', i < 2 ? 'a' : i < 4 ? 'b' : 'c')), { a: C.dim, b: C.gray, c: C.white }, 120, 20, u)}</g>`;

  // server racks along the bottom, with blinking status LEDs
  const racks = (yBase, minH, maxH, col, line, seed) => {
    const rr = rng(seed);
    let out = '';
    let x = -3;
    while (x < W / u) {
      const bw = 9 + Math.floor(rr() * 5);
      const bh = minH + Math.floor(rr() * (maxH - minH));
      const top = yBase - bh;
      out += rect(x * u, top * u, bw * u, bh * u, col);
      out += rect(x * u, top * u, bw * u, u, line);
      for (let ry = top + 2; ry < yBase - 1; ry += 2) {
        out += rect((x + 1) * u, ry * u, (bw - 2) * u, 1, line);
        if (rr() < 0.75) {
          const led = rr() < 0.6 ? C.green : rr() < 0.7 ? C.orange : C.yellow;
          const blink = rr() < 0.35 ? ` class="tw t${1 + Math.floor(rr() * 3)}"` : '';
          out += rect((x + 1) * u, (ry + 1) * u - 2, u, u - 1, led, blink);
          if (rr() < 0.5) out += rect((x + 3) * u, (ry + 1) * u - 2, u, u - 1, C.green, rr() < 0.5 ? ' class="tw t2"' : '');
        }
        if (rr() < 0.5) out += rect((x + bw - 4) * u, (ry + 1) * u - 1, 2 * u, 2, line);
      }
      x += bw + 1 + Math.floor(rr() * 3);
    }
    return out;
  };
  body += racks(60, 12, 22, '#161c29', '#222a3b', 7);
  body += racks(60, 5, 12, '#0c1019', '#171d2a', 99);

  // desk setup on the left: monitor with code being typed, keyboard and a mug of coffee
  const wood = '#6b4a2b', woodLight = '#8a6238', woodDark = '#3d2a18';
  body += rect(2 * u, 47 * u, 52 * u, 2 * u, woodLight) + rect(2 * u, 49 * u, 52 * u, u, wood) + rect(2 * u, 50 * u, 52 * u, u, woodDark);
  body += rect(5 * u, 51 * u, 2 * u, 9 * u, woodDark) + rect(49 * u, 51 * u, 2 * u, 9 * u, woodDark);
  // monitor
  body += panel(8 * u, 10 * u, 40 * u, 31 * u, u, { fill: '#0b1220', border: '#3a4358', shadow: '#000000' });
  body += rect(26 * u, 41 * u, 4 * u, 4 * u, '#2b3245') + rect(21 * u, 45 * u, 14 * u, 2 * u, '#3a4358');
  body += rect(43 * u, 38 * u, u, u, C.green, ' class="tw t3"');
  // code lines (they appear one by one, then the screen clears)
  const cr = rng(5);
  const tokenCols = [C.orange, C.yellow, C.white, C.gray, '#79c0ff', '#d2a8ff', C.green];
  const nLines = 12;
  const lineStyles = [];
  let indent = 0;
  for (let i = 0; i < nLines; i++) {
    const y = (13 + i * 2) * u;
    let lx = 11 + indent * 2;
    let line = rect(10 * u, y, u, u, C.dim);
    const tokens = 1 + Math.floor(cr() * 3);
    for (let t = 0; t < tokens && lx < 43; t++) {
      const tw = Math.min(43 - lx, 2 + Math.floor(cr() * 6));
      line += rect(lx * u, y, tw * u, u, tokenCols[Math.floor(cr() * tokenCols.length)]);
      lx += tw + 1;
    }
    const start = (i / nLines) * 80;
    lineStyles.push(`.cl${i}{animation:cl${i} 9s steps(1) infinite}@keyframes cl${i}{0%,${start.toFixed(1)}%{opacity:0}${(start + 0.1).toFixed(1)}%,92%{opacity:1}92.1%,100%{opacity:0}}`);
    body += `<g class="cl${i}">${line}</g>`;
    indent = Math.max(0, Math.min(3, indent + (cr() < 0.4 ? 1 : cr() < 0.5 ? -1 : 0)));
  }
  // keyboard
  body += rect(8 * u, 45 * u, 12 * u, 2 * u, '#3a4358');
  for (let k = 0; k < 5; k++) body += rect((9 + k * 2) * u, 45 * u, u, u, '#5b6578');
  // mug with steam
  body += rect(39 * u, 42 * u, 5 * u, 5 * u, C.orange) + rect(44 * u, 43 * u, u, 3 * u, C.orange) + rect(40 * u, 42 * u, 3 * u, u, '#4a2a12');
  body += `<g class="steam">${rect(40 * u, 38 * u, u, 2 * u, C.gray)}${rect(42 * u, 36 * u, u, 2 * u, C.gray)}</g>`;

  // name, cursor and subtitle
  const cx = 610;
  const name = 'FRANCISCO DIAS';
  const ns = 6;
  const nw = measure(name, ns);
  body += text(name, cx, 48, ns, C.white, { align: 'center', shadow: C.orangeDark, shadowOffset: u });
  body += rect(Math.round(cx + nw / 2) + 12, 48, 4 * u, 7 * ns, C.orange, ' class="blink"');
  body += text('COMPUTER ENGINEER', cx, 108, 3, C.orange, { align: 'center', shadow: '#000000', shadowOffset: 3 });
  body += text('BACKEND • CLOUD • CYBERSECURITY', cx, 138, 3, C.orange, { align: 'center', shadow: '#000000', shadowOffset: 3 });

  const style = `
.tw{animation:tw 3s steps(1) infinite}.t2{animation-duration:4.2s;animation-delay:-1.3s}.t3{animation-duration:5.6s;animation-delay:-2.9s}
@keyframes tw{0%,60%{opacity:1}70%{opacity:.25}85%{opacity:.6}}
.blink{animation:bl 1s steps(1) infinite}@keyframes bl{50%{opacity:0}}
.shoot{opacity:0;animation:sh 9s steps(24) infinite}
@keyframes sh{0%{opacity:1;transform:translate(0,0)}12%{opacity:1;transform:translate(240px,96px)}12.1%,100%{opacity:0;transform:translate(240px,96px)}}
.steam{animation:st 2s steps(4) infinite}@keyframes st{0%{opacity:.9;transform:translateY(0)}100%{opacity:0;transform:translateY(-12px)}}
${lineStyles.join('\n')}`;
  return svg(W, H, body, { title: 'Francisco Dias - Computer Engineer', style });
}

// ---------------------------------------------------------------- static: footer

function footer() {
  const W = 1000, H = 190, u = 4;
  const T = 7; // seconds per loop
  const speed = W / T;
  const groundY = 150;
  const r = rng(42);
  let body = '';

  body += text('THANKS FOR VISITING!', W / 2, 14, 4, C.white, { align: 'center', shadow: C.orangeDark, shadowOffset: 4 });
  body += text('PRESS STAR TO CONTINUE', W / 2, 54, 2, C.orange, { align: 'center', extra: ' class="blink"' });
  body += text('HI 01337', W - 24, 14, 2, C.gray, { align: 'right' });

  // clouds (slow layer)
  const cloud = ['..####..', '.######.', '########'];
  let clouds = '';
  for (const [cx, cy] of [[140, 92], [520, 80], [860, 100]]) {
    clouds += sprite(cloud, { '#': '#1f2633' }, cx, cy, u) + sprite(cloud, { '#': '#1f2633' }, cx + W, cy, u);
  }
  body += `<g class="clouds">${clouds}</g>`;

  // scrolling layer: ground texture and code obstacles, drawn twice for a seamless loop
  const obstacles = [
    { x: 330, str: '</>', s: 3, col: C.orange },
    { x: 560, str: ';', s: 5, col: C.yellow },
    { x: 760, str: '404', s: 3, col: C.white },
    { x: 960, str: '[]', s: 4, col: C.orange },
  ];
  let scroll = '';
  for (let rep = 0; rep < 2; rep++) {
    const off = rep * W;
    for (let i = 0; i < 60; i++) {
      const x = Math.floor(r() * W / u) * u + off;
      scroll += rect(x, groundY + 6 + Math.floor(r() * 4) * u, u * (r() < 0.3 ? 2 : 1), u, C.dim);
    }
    for (const o of obstacles) {
      scroll += text(o.str, o.x + off, groundY - 7 * o.s, o.s, o.col, { shadow: C.orangeDark, shadowOffset: Math.max(2, o.s - 1) });
    }
  }
  body += rect(0, groundY, W, u, C.gray);
  body += `<g class="scroll">${scroll}</g>`;

  // runner robot: jumps whenever an obstacle reaches it
  const rx = 120, rw = 10 * u;
  const pal = { o: C.orange, d: '#1a0f05', w: C.white };
  const top = ['....o.....', '....o.....', '.oooooooo.', '.owdoowdo.', '.oooooooo.', '.ooodddoo.', '..oooooo..', 'oooooooooo', '.oooooooo.'];
  const ry = groundY - 11 * u;
  const f1 = sprite([...top, '.o.o..o.o.', 'o......o..'], pal, rx, ry, u);
  const f2 = sprite([...top, '..oo..oo..', '..o....o..'], pal, rx, ry, u);
  const jumps = [];
  for (const o of obstacles) {
    const ow = measure(o.str, o.s);
    // time when the obstacle's left edge reaches the robot's right edge, and when it clears the robot
    let t1 = (o.x - (rx + rw)) / speed - 0.12;
    let t2 = (o.x + ow - rx) / speed + 0.12;
    if (t1 < 0) { t1 += T; t2 += T; }
    jumps.push([t1 / T * 100, t2 / T * 100]);
  }
  jumps.sort((p, q) => p[0] - q[0]);
  let kf = '0%{transform:translateY(0)}';
  for (const [p1, p2] of jumps) {
    const mid = (p1 + p2) / 2;
    kf += `${p1.toFixed(2)}%{transform:translateY(0);animation-timing-function:ease-out}${mid.toFixed(2)}%{transform:translateY(-72px);animation-timing-function:ease-in}${p2.toFixed(2)}%{transform:translateY(0)}`;
  }
  kf += '100%{transform:translateY(0)}';
  body += `<g class="jump"><g class="fa">${f1}</g><g class="fb">${f2}</g></g>`;

  const style = `
.blink{animation:bl 1.2s steps(1) infinite}@keyframes bl{50%{opacity:0}}
.scroll{animation:sc ${T}s linear infinite}@keyframes sc{from{transform:translateX(0)}to{transform:translateX(-${W}px)}}
.clouds{animation:sc ${T * 4}s linear infinite}
.jump{animation:jp ${T}s linear infinite}@keyframes jp{${kf}}
.fa{animation:fa .3s steps(1) infinite}.fb{animation:fb .3s steps(1) infinite}
@keyframes fa{0%{opacity:1}50%{opacity:0}}@keyframes fb{0%{opacity:0}50%{opacity:1}}`;
  return svg(W, H, body, { title: 'Thanks for visiting!', style });
}

// ---------------------------------------------------------------- static: section titles

function sectionTitle(label, icon) {
  const s = 3;
  const iconRows = ICONS[icon];
  const iconW = iconRows[0].length * s;
  const tw = measure(label, s);
  const W = iconW + 14 + tw + s + 2;
  const H = 8 * s + 2;
  const pal = { '#': C.orange, o: C.orangeDark, w: C.white, y: C.yellow };
  let body = sprite(iconRows, pal, 0, Math.round((H - iconRows.length * s) / 2), s);
  body += text(label, iconW + 14, Math.round((H - 7 * s) / 2), s, C.white, { shadow: C.orangeDark });
  return svg(W, H, body, { title: label });
}

// ---------------------------------------------------------------- data

async function gql(query, variables = {}) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-readme-generator' },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GraphQL error: ${JSON.stringify(json.errors || json)}`);
  return json.data;
}

async function fetchData() {
  const repoFields = 'name description stargazerCount forkCount primaryLanguage { name color }';
  const pinnedQuery = PINNED.map((n, i) => `r${i}: repository(owner: $login, name: ${JSON.stringify(n)}) { ${repoFields} }`).join('\n');
  const main = await gql(`query($login: String!) {
    user(login: $login) {
      createdAt
      followers { totalCount }
      pullRequests { totalCount }
      issues { totalCount }
      repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
        totalCount
        nodes { stargazerCount languages(first: 10, orderBy: {field: SIZE, direction: DESC}) { edges { size node { name color } } } }
      }
    }
    ${pinnedQuery}
  }`, { login: USER });

  const u = main.user;
  const now = new Date();
  const firstYear = new Date(u.createdAt).getUTCFullYear();
  const years = [];
  for (let y = firstYear; y <= now.getUTCFullYear(); y++) years.push(y);
  const yearQuery = years.map((y) => {
    const to = y === now.getUTCFullYear() ? now.toISOString() : `${y}-12-31T23:59:59Z`;
    return `y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${to}") {
      totalCommitContributions
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
    }`;
  }).join('\n');
  const cal = (await gql(`query($login: String!) { user(login: $login) { ${yearQuery} } }`, { login: USER })).user;

  let commits = 0, contributions = 0;
  const days = [];
  for (const y of years) {
    const c = cal[`y${y}`];
    commits += c.totalCommitContributions;
    contributions += c.contributionCalendar.totalContributions;
    for (const w of c.contributionCalendar.weeks) days.push(...w.contributionDays);
  }

  const langs = {};
  for (const repo of u.repositories.nodes) {
    for (const e of repo.languages.edges) {
      if (EXCLUDED_LANGS.includes(e.node.name)) continue;
      langs[e.node.name] ||= { name: e.node.name, color: e.node.color || C.gray, size: 0 };
      langs[e.node.name].size += e.size;
    }
  }

  return {
    stats: {
      stars: u.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0),
      commits,
      prs: u.pullRequests.totalCount,
      issues: u.issues.totalCount,
      followers: u.followers.totalCount,
      repos: u.repositories.totalCount,
    },
    langs: Object.values(langs),
    streak: { ...streaks(days), contributions, since: firstYear },
    pinned: PINNED.map((n, i) => main[`r${i}`]).filter(Boolean),
  };
}

function streaks(days) {
  const today = new Date().toISOString().slice(0, 10);
  const list = days.filter((d) => d.date <= today).sort((a, b) => a.date.localeCompare(b.date));
  let longest = 0, run = 0;
  for (const d of list) {
    run = d.contributionCount > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let current = 0;
  let i = list.length - 1;
  if (i >= 0 && list[i].contributionCount === 0) i--; // today without contributions does not break the streak
  for (; i >= 0 && list[i].contributionCount > 0; i--) current++;
  return { current, longest };
}

function mockData() {
  const lang = (name, color, size) => ({ name, color, size });
  return {
    stats: { stars: 23, commits: 812, prs: 41, issues: 9, followers: 17, repos: 25 },
    langs: [lang('C#', '#178600', 900), lang('Python', '#3572A5', 700), lang('JavaScript', '#f1e05a', 500), lang('TypeScript', '#3178c6', 300), lang('HTML', '#e34c26', 250), lang('CSS', '#663399', 120), lang('C', '#555555', 90)],
    streak: { current: 5, longest: 21, contributions: 1034, since: 2024 },
    pinned: PINNED.map((name, i) => ({
      name,
      description: i === 1 ? null : 'A sample description for this repository so the card layout can be checked with long text that has to wrap.',
      stargazerCount: i * 3,
      forkCount: i,
      primaryLanguage: i % 2 ? { name: 'JavaScript', color: '#f1e05a' } : { name: 'C#', color: '#178600' },
    })),
  };
}

// ---------------------------------------------------------------- cards

const EXT = { Python: 'py', 'C#': 'cs', C: 'c', 'C++': 'cpp', PHP: 'php', Swift: 'swift', HTML: 'html', JavaScript: 'js', TypeScript: 'ts', Java: 'java', Shell: 'sh', R: 'r', Rust: 'rs', Go: 'go' };
const HASH_COMMENT = ['Python', 'Shell', 'R'];

// Project card drawn as a code editor: file tab, line numbers, description as a comment, status bar.
function projectCard(repo) {
  const W = 400, H = 172, u = 3, s = 2;
  const lang = repo.primaryLanguage?.name || '';
  let body = panel(0, 0, W - u, H - u, u, { border: C.orange, shadow: C.orangeDark });

  // tab bar
  const barH = 30;
  const file = `${repo.name.toLowerCase()}.${EXT[lang] || 'md'}`;
  const fileText = fit(file, s, W - 110);
  const tabW = measure(fileText, s) + 58;
  body += rect(2 * u, u + 3, tabW, 3, C.orange);
  body += rect(2 * u, barH + 1, W - 5 * u, 2, C.border);
  body += rect(u + 14, u + 13, 10, 12, repo.primaryLanguage?.color || C.gray);
  body += text(fileText, u + 30, u + 12, s, C.white);
  body += text('X', u + tabW - 16, u + 12, s, C.dim);

  // editor body
  const prefix = HASH_COMMENT.includes(lang) ? '#' : '//';
  const lines = wrap(repo.description || 'No description yet.', s, W - 96, 3);
  const top = barH + 14;
  for (let i = 0; i < 4; i++) {
    const y = top + i * 22;
    body += text(String(i + 1), 34, y, s, C.dim, { align: 'right' });
    if (i < lines.length) {
      body += text(prefix, 46, y, s, C.orangeDark);
      body += text(lines[i], 46 + measure(prefix, s) + 10, y, s, C.gray);
    } else if (i === lines.length) {
      body += rect(46, y - 1, 10, 16, C.orange, ' class="blink"');
    }
  }

  // status bar
  const sbH = 26, sbY = H - u - u - sbH;
  body += rect(u, sbY, W - 3 * u, sbH, C.orange);
  const dark = '#1a0f05';
  if (lang) body += text(fit(lang, s, 180), u + 12, sbY + 6, s, dark);
  let rx = W - 2 * u - 12;
  const forks = String(repo.forkCount);
  body += text(forks, rx, sbY + 6, s, dark, { align: 'right' });
  rx -= measure(forks, s) + 8 + 10;
  body += sprite(ICONS.fork, { '#': dark }, rx, sbY + 6, s);
  rx -= 20;
  const stars = String(repo.stargazerCount);
  body += text(stars, rx, sbY + 6, s, dark, { align: 'right' });
  rx -= measure(stars, s) + 8 + 14;
  body += sprite(ICONS.star, { '#': dark }, rx, sbY + 6, s);
  return svg(W, H, body, { title: `${repo.name}: ${repo.description || ''}`, style: '.blink{animation:bl 1s steps(1) infinite}@keyframes bl{50%{opacity:0}}' });
}

function level(st) {
  const score = st.commits + 3 * st.prs + 2 * st.issues + 5 * st.stars + 2 * st.followers;
  const lv = Math.floor(Math.sqrt(score / 5)) + 1;
  const lo = 5 * (lv - 1) ** 2, hi = 5 * lv ** 2;
  return { lv, xp: (score - lo) / (hi - lo) };
}

function segBar(x, y, n, filled, segW, segH, gap, on, off) {
  let out = '';
  for (let i = 0; i < n; i++) out += rect(x + i * (segW + gap), y, segW, segH, i < filled ? on : off);
  return out;
}

function statsCard(st) {
  const W = 420, H = 230, u = 3, s = 2, pad = 20;
  let body = panel(0, 0, W - u, H - u, u, { border: C.orange, shadow: C.orangeDark });
  body += text('PLAYER STATS', pad, pad, s, C.white, { shadow: C.orangeDark });
  const { lv, xp } = level(st);
  body += text(`LV ${String(lv).padStart(2, '0')}`, W - u - pad, pad, s, C.yellow, { align: 'right', shadow: C.orangeDark });
  body += text('XP', pad, pad + 26, s, C.gray);
  const segs = 24;
  body += segBar(pad + 30, pad + 26, segs, Math.round(xp * segs), 10, 14, 4, C.yellow, C.border);
  const rows = [
    ['star', 'TOTAL STARS', st.stars, C.yellow],
    ['commit', 'COMMITS', st.commits, C.orange],
    ['pr', 'PULL REQUESTS', st.prs, C.orange],
    ['issue', 'ISSUES', st.issues, C.orange],
    ['repo', 'PUBLIC REPOS', st.repos, C.orange],
  ];
  rows.forEach(([icon, label, value, col], i) => {
    const y = pad + 60 + i * 28;
    body += sprite(ICONS[icon], { '#': col }, pad, y, s);
    body += text(label, pad + 26, y, s, C.gray);
    body += text(fmt(value), W - u - pad, y, s, C.white, { align: 'right' });
    if (i < rows.length - 1) {
      let d = '';
      for (let x = pad + 26; x < W - u - pad; x += 8) d += `M${x} ${y + 20}h2v2h-2z`;
      body += `<path fill="${C.border}" d="${d}"/>`;
    }
  });
  return svg(W, H, body, { title: `GitHub stats: ${st.stars} stars, ${st.commits} commits, ${st.prs} pull requests, ${st.issues} issues` });
}

function langsCard(langs) {
  const W = 420, H = 230, u = 3, s = 2, pad = 20;
  let body = panel(0, 0, W - u, H - u, u, { border: C.orange, shadow: C.orangeDark });
  body += text('TOP LANGUAGES', pad, pad, s, C.white, { shadow: C.orangeDark });
  const total = langs.reduce((a, l) => a + l.size, 0) || 1;
  const top = [...langs].sort((a, b) => b.size - a.size).slice(0, 6);
  const segs = 12;
  top.forEach((l, i) => {
    const y = pad + 32 + i * 28;
    const pct = (l.size / total) * 100;
    body += rect(pad, y + 1, 12, 12, l.color);
    body += text(fit(l.name, s, 130), pad + 20, y, s, C.white);
    body += segBar(pad + 160, y, segs, Math.max(1, Math.round((pct / 100) * segs)), 10, 14, 3, l.color, C.border);
    body += text(`${pct.toFixed(1)}%`, W - u - pad, y, s, C.gray, { align: 'right' });
  });
  return svg(W, H, body, { title: `Top languages: ${top.map((l) => l.name).join(', ')}` });
}

function streakCard(sk) {
  const W = 860, H = 150, u = 3, pad = 20;
  let body = panel(0, 0, W - u, H - u, u, { border: C.orange, shadow: C.orangeDark });
  const colW = (W - u) / 3;
  const cols = [
    [fmt(sk.contributions), 'CONTRIBUTIONS', `SINCE ${sk.since}`],
    [String(sk.current), 'CURRENT STREAK', sk.current === 1 ? 'DAY' : 'DAYS'],
    [String(sk.longest), 'LONGEST STREAK', sk.longest === 1 ? 'DAY' : 'DAYS'],
  ];
  cols.forEach(([value, label, sub], i) => {
    const cx = Math.round(colW * i + colW / 2);
    const vs = 5;
    if (i === 1) {
      const vw = measure(value, vs);
      body += sprite(ICONS.fire, { o: C.orange, y: C.yellow, w: C.white }, Math.round(cx - vw / 2 - 40), pad + 4, 4);
    }
    body += text(value, cx + (i === 1 ? 12 : 0), pad + 6, vs, i === 1 ? C.orange : C.white, { align: 'center', shadow: C.orangeDark, shadowOffset: 3 });
    body += text(label, cx, pad + 60, 2, C.white, { align: 'center' });
    body += text(sub, cx, pad + 84, 2, C.gray, { align: 'center' });
    if (i > 0) {
      let d = '';
      for (let y = pad; y < H - u - pad; y += 8) d += `M${Math.round(colW * i)} ${y}h3v4h-3z`;
      body += `<path fill="${C.border}" d="${d}"/>`;
    }
  });
  return svg(W, H, body, { title: `Contributions: ${sk.contributions}, current streak ${sk.current} days, longest streak ${sk.longest} days` });
}

const fmt = (n) => (n >= 10000 ? `${(n / 1000).toFixed(1)}K` : String(n));

// ---------------------------------------------------------------- main

async function main() {
  const [mode, outDir = mode === 'static' ? 'assets' : 'dist'] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const mock = process.argv.includes('--mock');
  fs.mkdirSync(outDir, { recursive: true });
  const write = (name, content) => {
    fs.writeFileSync(path.join(outDir, name), content);
    console.log(`wrote ${path.join(outDir, name)}`);
  };

  if (mode === 'static') {
    write('header.svg', header());
    write('footer.svg', footer());
    write('title-about.svg', sectionTitle('ABOUT ME', 'heart'));
    write('title-experience.svg', sectionTitle('EXPERIENCE', 'case'));
    write('title-stack.svg', sectionTitle('TECH STACK', 'sword'));
    write('title-projects.svg', sectionTitle('FEATURED PROJECTS', 'disk'));
    write('title-stats.svg', sectionTitle('GITHUB STATS', 'chart'));
    return;
  }

  if (mode === 'cards') {
    if (!TOKEN && !mock) throw new Error('GITHUB_TOKEN is required (or pass --mock).');
    const data = mock ? mockData() : await fetchData();
    data.pinned.forEach((repo) => write(`project-${repo.name}.svg`, projectCard(repo)));
    write('stats.svg', statsCard(data.stats));
    write('languages.svg', langsCard(data.langs));
    write('streak.svg', streakCard(data.streak));
    return;
  }

  throw new Error('usage: generate.mjs <static|cards> [outDir] [--mock]');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
