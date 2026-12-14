#!/usr/bin/env node
/**
 * Measures every text/background pair of the design tokens in the four themes and writes
 * docs/redesign/CONTRASTE.md. Also simulates protanopia, deuteranopia and tritanopia to check that
 * "entrou" and "saiu" stay apart. Exits with 1 when a pair is below its minimum.
 *
 * Usage: node scripts/contrast-report.mjs [--check]   (--check: no file written, only the result)
 */
import { readFileSync, writeFileSync } from 'node:fs';

const CSS = readFileSync(new URL('../src/ui/styles/tokens.css', import.meta.url), 'utf8');

/** Custom properties of the first block whose selector is exactly `selector`. */
function block(selector) {
  const start = CSS.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`Selector not found: ${selector}`);
  const body = CSS.slice(CSS.indexOf('{', start) + 1, CSS.indexOf('\n}', start));
  const vars = {};
  for (const m of body.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)) vars[m[1]] = m[2].trim();
  return vars;
}

const base = block(':root');
const THEMES = {
  Claro: base,
  Escuro: { ...base, ...block(":root[data-theme='dark']") },
  'Alto contraste claro': { ...base, ...block(":root[data-contrast='high']") },
  'Alto contraste escuro': {
    ...base,
    ...block(":root[data-contrast='high']"),
    ...block(":root[data-contrast='high'][data-theme='dark']"),
  },
};

function resolve(vars, name, depth = 0) {
  const raw = vars[name];
  if (raw === undefined) throw new Error(`Token not found: ${name}`);
  const ref = raw.match(/^var\((--[a-z0-9-]+)\)$/);
  if (ref && depth < 10) return resolve(vars, ref[1], depth + 1);
  return raw;
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
}
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luminance = ([r, g, b]) => 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
function ratio(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/* Machado, Oliveira & Fernandes (2009), severity 1.0, applied to linear RGB. */
const CVD = {
  Protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  Deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  Tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};
const fromLinear = (c) => {
  const v = Math.min(1, Math.max(0, c));
  return v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
};
function simulate(rgb, matrix) {
  const lin = rgb.map(toLinear);
  return matrix.map((row) => fromLinear(row[0] * lin[0] + row[1] * lin[1] + row[2] * lin[2]));
}
function toLab(rgb) {
  const [r, g, b] = rgb.map(toLinear);
  const xyz = [
    (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047,
    0.2126 * r + 0.7152 * g + 0.0722 * b,
    (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883,
  ].map((t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116));
  return [116 * xyz[1] - 16, 500 * (xyz[0] - xyz[1]), 200 * (xyz[1] - xyz[2])];
}
const deltaE = (a, b) => Math.hypot(...toLab(a).map((v, i) => v - toLab(b)[i]));
const hex = (rgb) =>
  '#' +
  rgb
    .map((c) =>
      Math.round(c * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

/** [what it is, text token, background token, minimum]. 7 = AAA body text, 4.5 = AA, 3 = shapes. */
const PAIRS = [
  ['Texto principal na página', '--color-text', '--color-bg', 7],
  ['Texto principal no cartão', '--color-text', '--color-surface', 7],
  ['Texto secundário na página', '--color-text-muted', '--color-bg', 4.5],
  ['Texto secundário no cartão', '--color-text-muted', '--color-surface', 4.5],
  ['Texto secundário no fundo afundado', '--color-text-muted', '--color-surface-sunken', 4.5],
  ['Texto principal no fundo afundado', '--color-text', '--color-surface-sunken', 7],
  ['Botão e link (tinta) no cartão', '--color-primary', '--color-surface', 4.5],
  ['Botão e link (tinta) na página', '--color-primary', '--color-bg', 4.5],
  ['Texto do botão principal', '--color-on-primary', '--color-primary', 4.5],
  ['Tinta sobre o azul claro (escolha marcada)', '--color-primary', '--color-primary-soft', 4.5],
  ['Texto sobre o azul claro', '--color-text', '--color-primary-soft', 4.5],
  ['Entrou no cartão', '--color-money-in', '--color-surface', 4.5],
  ['Entrou na página', '--color-money-in', '--color-bg', 4.5],
  ['Saiu no cartão', '--color-money-out', '--color-surface', 4.5],
  ['Saiu na página', '--color-money-out', '--color-bg', 4.5],
  ['Sucesso (paga)', '--color-ok-text', '--color-ok-bg', 4.5],
  ['Atenção (marca-texto)', '--color-warn-text', '--color-warn-bg', 4.5],
  ['Atenção no cartão', '--color-warn-text', '--color-surface', 4.5],
  ['Perigo (atrasada)', '--color-danger-text', '--color-danger-bg', 4.5],
  ['Perigo no cartão', '--color-danger-text', '--color-surface', 4.5],
  ['Data atrasada (quadrado cheio)', '--color-on-danger', '--color-danger-text', 4.5],
  ['Informação', '--color-info-text', '--color-info-bg', 4.5],
  ['Texto do interruptor ligado', '--color-on-secondary', '--color-secondary', 4.5],
  ['Palavra Ligado no cartão', '--color-ok-text', '--color-surface', 4.5],
  ['Informação: título no cartão', '--color-info-text', '--color-surface', 4.5],
  ['Sobrou: texto', '--color-hero-text', '--color-hero-bg', 7],
  ['Sobrou: texto secundário', '--color-hero-muted', '--color-hero-bg', 4.5],
  ['Sobrou: valor', '--color-hero-amount', '--color-hero-bg', 4.5],
  ['Sobrou: valor negativo', '--color-hero-negative', '--color-hero-bg', 4.5],
  ['Sobrou: botão Ocultar', '--color-primary', '--color-hero-control', 4.5],
  ['Faixa do modo visualização', '--color-banner-view-text', '--color-banner-view-bg', 4.5],
  ['Aviso rápido (texto claro no escuro)', '--color-bg', '--color-text', 7],
  ['Borda de campo e botão (página)', '--color-border-strong', '--color-bg', 3],
  ['Borda de campo e botão (cartão)', '--color-border-strong', '--color-surface', 3],
  ['Contorno do foco (página)', '--color-focus', '--color-bg', 3],
  ['Contorno do foco (cartão)', '--color-focus', '--color-surface', 3],
  ['Contorno do foco no Sobrou', '--color-hero-focus', '--color-hero-bg', 3],
  ['Botão principal sobre a página', '--color-primary', '--color-bg', 3],
  ['Barra de atenção', '--color-warn-bar', '--color-surface', 3],
  ['Interruptor ligado no cartão', '--color-secondary', '--color-surface', 3],
  ['Bolinha do interruptor desligado', '--color-border-strong', '--color-surface-sunken', 3],
];

let failures = 0;
const lines = [
  '# Relatório de contraste',
  '',
  'Gerado por `node scripts/contrast-report.mjs` a partir de `src/ui/styles/tokens.css`.',
  'Fórmula de contraste da WCAG 2.2. Mínimos: 7:1 para o texto principal (AAA), 4.5:1 para o',
  'restante do texto (AA) e 3:1 para bordas, foco e formas (1.4.11).',
  '',
];

for (const [theme, vars] of Object.entries(THEMES)) {
  lines.push(
    `## ${theme}`,
    '',
    '| Par | Texto | Fundo | Contraste | Mínimo | Resultado |',
    '|---|---|---|---|---|---|',
  );
  for (const [label, fg, bg, min] of PAIRS) {
    const f = resolve(vars, fg);
    const b = resolve(vars, bg);
    if (!f.startsWith('#') || !b.startsWith('#')) continue; // transparent or rgb(): not a text pair
    const r = ratio(hexToRgb(f), hexToRgb(b));
    const ok = r >= min;
    if (!ok) failures += 1;
    lines.push(
      `| ${label} | \`${f}\` | \`${b}\` | ${r.toFixed(2)}:1 | ${min}:1 | ${ok ? 'aprovado' : '**reprovado**'} |`,
    );
  }
  lines.push('');
}

lines.push(
  '## Daltonismo: entrou e saiu',
  '',
  'Simulação de Machado, Oliveira e Fernandes (2009), severidade total, sobre o cartão.',
  'Diferença de cor ΔE (CIE76): acima de 20 as duas cores são fáceis de separar.',
  'Mesmo assim, entrou e saiu nunca dependem só da cor: cada valor tem sinal (+ ou −), ícone e palavra.',
  '',
  '| Tema | Visão | Entrou | Saiu | ΔE | Contraste de cada um no cartão |',
  '|---|---|---|---|---|---|',
);
for (const [theme, vars] of Object.entries(THEMES)) {
  const surface = hexToRgb(resolve(vars, '--color-surface'));
  const inc = hexToRgb(resolve(vars, '--color-money-in'));
  const out = hexToRgb(resolve(vars, '--color-money-out'));
  const views = [['Normal', null], ...Object.entries(CVD)];
  for (const [view, matrix] of views) {
    const a = matrix ? simulate(inc, matrix) : inc;
    const b = matrix ? simulate(out, matrix) : out;
    const s = matrix ? simulate(surface, matrix) : surface;
    const ra = ratio(a, s);
    const rb = ratio(b, s);
    const textOk = ra >= 4.5 && rb >= 4.5;
    if (!textOk) failures += 1;
    lines.push(
      `| ${theme} | ${view} | \`${hex(a)}\` | \`${hex(b)}\` | ${deltaE(a, b).toFixed(1)} | ${ra.toFixed(2)}:1 e ${rb.toFixed(2)}:1${textOk ? '' : ' **reprovado**'} |`,
    );
  }
}
lines.push(
  '',
  failures === 0 ? 'Todos os pares aprovados.' : `**${failures} par(es) reprovado(s).**`,
  '',
);

if (!process.argv.includes('--check')) {
  writeFileSync(new URL('../docs/redesign/CONTRASTE.md', import.meta.url), lines.join('\n'));
}
console.log(failures === 0 ? 'Contrast: all pairs pass.' : `Contrast: ${failures} pair(s) fail.`);
for (const l of lines) if (l.includes('reprovado**')) console.log(l);
process.exit(failures === 0 ? 0 : 1);
