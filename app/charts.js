// Charts drawn by hand as SVG: a donut of spending by category, a grouped
// bar chart of income against spending by month, and a thin savings-rate bar.
// No library, no network — just geometry.

import { moneyWhole, pct } from './format.js';

// A donut chart. segments: [{ name, value, color }]. Returns SVG markup with
// a labelled centre.
export function donutChart(segments, size = 240, thickness = 34) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const radius = (size - thickness) / 2;
  const inner = radius - thickness / 2;
  let offset = 0;
  const arcs = segments
    .filter((s) => s.value > 0)
    .map((s) => {
      const frac = s.value / total;
      const start = offset * Math.PI * 2 - Math.PI / 2;
      const end = (offset + frac) * Math.PI * 2 - Math.PI / 2;
      offset += frac;
      const large = frac > 0.5 ? 1 : 0;
      const x1 = cx + radius * Math.cos(start);
      const y1 = cy + radius * Math.sin(start);
      const x2 = cx + radius * Math.cos(end);
      const y2 = cy + radius * Math.sin(end);
      // A hairline gap between slices so neighbours stay readable.
      const gap = 0.012;
      const g1 = start + gap;
      const g2 = end - gap;
      const gx1 = cx + radius * Math.cos(g1);
      const gy1 = cy + radius * Math.sin(g1);
      const gx2 = cx + radius * Math.cos(g2);
      const gy2 = cy + radius * Math.sin(g2);
      return `<path d="M ${gx1.toFixed(1)} ${gy1.toFixed(1)} A ${radius} ${radius} 0 ${large} 1 ${gx2.toFixed(1)} ${gy2.toFixed(1)}"
        fill="none" stroke="${s.color}" stroke-width="${thickness}"
        stroke-linecap="butt"><title>${s.name}: ${moneyWhole(s.value)} (${pct(s.value, total)}%)</title></path>`;
    })
    .join('\n');
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img"
    aria-label="Donut chart of spending by category, totalling ${moneyWhole(total)}">
  ${arcs}
  <text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-center"
    font-size="14" fill="#5b6a62">Out in November</text>
  <text x="${cx}" y="${cy + 20}" text-anchor="middle" class="donut-center"
    font-size="24" font-weight="bold" fill="#16382a">${moneyWhole(total)}</text>
</svg>`;
}

// Grouped bars: income (green) against spending (terracotta) for each month.
// points: [{ label, income, spent }]
export function incomeVsSpentChart(points, width = 640, height = 260) {
  const padLeft = 52;
  const padRight = 10;
  const padTop = 14;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const max = Math.max(...points.flatMap((p) => [p.income, p.spent])) * 1.08;
  const slot = plotW / points.length;
  const barW = Math.min(26, (slot - 18) / 2);
  const y = (v) => padTop + plotH - (v / max) * plotH;

  const gridlines = [0.25, 0.5, 0.75, 1].map((f) => {
    const gy = padTop + plotH - f * plotH;
    return `<line x1="${padLeft}" y1="${gy}" x2="${width - padRight}" y2="${gy}"
      stroke="#e3d9c4" stroke-width="1"/>
    <text x="${padLeft - 8}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#5b6a62">${moneyWhole(max * f)}</text>`;
  }).join('\n');

  const bars = points.map((p, i) => {
    const x0 = padLeft + i * slot + (slot - barW * 2 - 6) / 2;
    return `<g>
      <rect x="${x0.toFixed(1)}" y="${y(p.income).toFixed(1)}" width="${barW}" height="${(padTop + plotH - y(p.income)).toFixed(1)}"
        rx="3" fill="#1f4d3a"><title>${p.label} income: ${moneyWhole(p.income)}</title></rect>
      <rect x="${(x0 + barW + 6).toFixed(1)}" y="${y(p.spent).toFixed(1)}" width="${barW}" height="${(padTop + plotH - y(p.spent)).toFixed(1)}"
        rx="3" fill="#c96f3f"><title>${p.label} spent: ${moneyWhole(p.spent)}</title></rect>
      <text x="${(padLeft + i * slot + slot / 2).toFixed(1)}" y="${height - 10}" text-anchor="middle"
        font-size="12" fill="#22302a">${p.label}</text>
    </g>`;
  }).join('\n');

  return `<svg viewBox="0 0 ${width} ${height}" class="bar-chart" role="img"
    aria-label="Bar chart of monthly income against spending, June to November 2026">
  ${gridlines}
  ${bars}
  <line x1="${padLeft}" y1="${padTop + plotH}" x2="${width - padRight}" y2="${padTop + plotH}" stroke="#22302a" stroke-width="1"/>
</svg>`;
}

// A single horizontal bar showing one number against a target, with a label.
export function meterBar(value, target, color = '#1f4d3a') {
  const ratio = Math.min(1, target ? value / target : 0);
  const over = target ? value > target : false;
  const fill = over ? '#b3402e' : color;
  return `<div class="bar-track" role="img" aria-label="${pct(value, target)}% of target">
    <div class="bar-fill" style="width: ${(ratio * 100).toFixed(1)}%; background: ${fill};"></div>
  </div>`;
}
