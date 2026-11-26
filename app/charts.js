// Hearth — hand-rolled SVG charts. No libraries: every chart is built
// from plain numbers into an inline <svg> string.

import { formatMoney } from './data.js';

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Donut of spending by category. `slices` is [{label, value, color}].
// Savings transfers are left out by the caller: the donut shows spending.
export function donutChart(slices, size = 260) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const stroke = 34;
  const circumference = 2 * Math.PI * r;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="No spending yet">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e8ded2" stroke-width="${stroke}"/>
      <text x="${cx}" y="${cy}" text-anchor="middle" class="chart-center">$0.00</text>
    </svg>`;
  }
  let offset = 0;
  const rings = slices.map((s) => {
    const frac = s.value / total;
    const len = Math.max(frac * circumference - 2, 0.5);
    const out = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="${stroke}" stroke-dasharray="${len.toFixed(1)} ${(circumference - len).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}"><title>${esc(s.label)}: ${formatMoney(s.value)}</title></circle>`;
    offset += frac * circumference;
    return out;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category donut chart">
    <g transform="rotate(-90 ${cx} ${cy})">${rings}</g>
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="chart-center">${formatMoney(total)}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="chart-center-sub">spent in Nov</text>
  </svg>`;
}

// Grouped vertical bars: income vs spending per month.
// `months` is [{label, income, spending}].
export function groupedBarChart(months, width = 560, height = 260) {
  const padL = 52;
  const padB = 28;
  const padT = 12;
  const innerW = width - padL - 8;
  const innerH = height - padT - padB;
  const maxVal = Math.max(...months.flatMap((m) => [m.income, m.spending]), 1);
  const top = Math.ceil(maxVal / 1000) * 1000;
  const y = (v) => padT + innerH - (v / top) * innerH;
  const groupW = innerW / months.length;
  const barW = Math.min(26, groupW / 3);
  const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const val = top * f;
    const gy = y(val);
    return `<line x1="${padL}" y1="${gy}" x2="${width - 8}" y2="${gy}" class="chart-grid"/><text x="${padL - 6}" y="${gy + 4}" text-anchor="end" class="chart-axis">$${Math.round(val).toLocaleString('en-US')}</text>`;
  }).join('');
  const bars = months.map((m, i) => {
    const gx = padL + i * groupW + groupW / 2;
    return `<g>
      <rect x="${(gx - barW - 3).toFixed(1)}" y="${y(m.income).toFixed(1)}" width="${barW}" height="${(y(0) - y(m.income)).toFixed(1)}" rx="2" fill="#2f6b4f"><title>${m.label} income ${formatMoney(m.income)}</title></rect>
      <rect x="${(gx + 3).toFixed(1)}" y="${y(m.spending).toFixed(1)}" width="${barW}" height="${(y(0) - y(m.spending)).toFixed(1)}" rx="2" fill="#b4552d"><title>${m.label} spending ${formatMoney(m.spending)}</title></rect>
      <text x="${gx}" y="${height - 8}" text-anchor="middle" class="chart-axis">${esc(m.label)}</text>
    </g>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Income versus spending by month">
    ${grid}${bars}
    <g class="chart-legend"><rect x="${padL}" y="0" width="10" height="10" fill="#2f6b4f"/><text x="${padL + 14}" y="9">Income</text><rect x="${padL + 82}" y="0" width="10" height="10" fill="#b4552d"/><text x="${padL + 96}" y="9">Spending</text></g>
  </svg>`;
}

// Single-series vertical bars, e.g. spending over the last 6 months.
export function singleBarChart(months, width = 560, height = 220) {
  const padL = 52;
  const padB = 28;
  const padT = 8;
  const innerW = width - padL - 8;
  const innerH = height - padT - padB;
  const maxVal = Math.max(...months.map((m) => m.value), 1);
  const top = Math.ceil(maxVal / 500) * 500;
  const y = (v) => padT + innerH - (v / top) * innerH;
  const grid = [0, 0.5, 1].map((f) => {
    const val = top * f;
    const gy = y(val);
    return `<line x1="${padL}" y1="${gy}" x2="${width - 8}" y2="${gy}" class="chart-grid"/><text x="${padL - 6}" y="${gy + 4}" text-anchor="end" class="chart-axis">$${Math.round(val).toLocaleString('en-US')}</text>`;
  }).join('');
  const slot = innerW / months.length;
  const barW = Math.min(44, slot * 0.55);
  const bars = months.map((m, i) => {
    const bx = padL + i * slot + (slot - barW) / 2;
    return `<g>
      <rect x="${bx.toFixed(1)}" y="${y(m.value).toFixed(1)}" width="${barW}" height="${(y(0) - y(m.value)).toFixed(1)}" rx="3" fill="${m.highlight ? '#b4552d' : '#7a9a8a'}"><title>${m.label}: ${formatMoney(m.value)}</title></rect>
      <text x="${(bx + barW / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" class="chart-axis">${esc(m.label)}</text>
    </g>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Spending by month bar chart">${grid}${bars}</svg>`;
}

// Horizontal planned-vs-actual bar for one budget category.
export function planBar(actual, planned) {
  const pct = planned > 0 ? (actual / planned) * 100 : 0;
  const width = Math.min(pct, 100);
  const over = pct > 100;
  const cls = over ? 'bar-fill over' : pct > 85 ? 'bar-fill near' : 'bar-fill ok';
  return `<div class="planbar" role="img" aria-label="${pct.toFixed(0)} percent of planned budget used">
    <div class="${cls}" style="width:${width.toFixed(1)}%"></div>
    ${over ? `<div class="bar-over" style="width:${Math.min(pct - 100, 30).toFixed(1)}%"></div>` : ''}
  </div>`;
}
