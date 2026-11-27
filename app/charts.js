// Hand-drawn SVG charts — no library, no network. Each function takes plain
// data and returns an SVG string the views drop into the page.

function svgOpen(width, height, label) {
  return '<svg class="chart-svg" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + label + '">';
}

// Donut: spending by category. Centre shows the month's total spent.
export function donutChart(slices, total) {
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const r = 78;
  const inner = 52;
  let html = svgOpen(size, size, 'Spending by category, donut chart');
  let acc = 0;
  for (const s of slices) {
    const value = s.value ?? s.spent;
    const frac = total > 0 ? value / total : 0;
    if (frac <= 0) continue;
    const a0 = acc * Math.PI * 2 - Math.PI / 2;
    const a1 = (acc + frac) * Math.PI * 2 - Math.PI / 2;
    acc += frac;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    html += '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) +
      ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
      ' L ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1) +
      ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + xi0.toFixed(1) + ' ' + yi0.toFixed(1) +
      ' Z" fill="' + s.color + '"><title>' + s.label + ': $' + Math.round(value).toLocaleString('en-US') + '</title></path>';
  }
  html += '<text class="donut-center" x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" font-size="24" font-weight="bold" fill="#1c1917">$' +
    Math.round(total).toLocaleString('en-US') + '</text>';
  html += '<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" font-size="11" fill="#78716c">spent in Nov</text>';
  html += '</svg>';
  return html;
}

// Horizontal bars: one row per category, spent vs budget.
export function budgetBars(rows) {
  const width = 560;
  const rowH = 34;
  const height = rows.length * rowH + 8;
  const max = Math.max(...rows.map((r) => Math.max(r.spent, r.budget)), 1);
  const labelW = 110;
  const barW = width - labelW - 90;
  let html = svgOpen(width, height, 'Spending against budget by category, bar chart');
  rows.forEach((r, i) => {
    const y = 8 + i * rowH;
    const spentW = Math.max(2, (r.spent / max) * barW);
    const budgetX = labelW + (r.budget / max) * barW;
    html += '<text x="0" y="' + (y + 13) + '" font-size="13" fill="#1c1917">' + r.label + '</text>';
    html += '<rect x="' + labelW + '" y="' + y + '" width="' + spentW.toFixed(1) + '" height="16" rx="4" fill="' + (r.spent > r.budget ? '#b91c1c' : '#15803d') + '"/>';
    html += '<line x1="' + budgetX.toFixed(1) + '" y1="' + (y - 3) + '" x2="' + budgetX.toFixed(1) + '" y2="' + (y + 19) + '" stroke="#1c1917" stroke-width="2"/>';
    html += '<text x="' + (width - 84) + '" y="' + (y + 13) + '" font-size="12" fill="#57534e">$' + Math.round(r.spent) + ' / $' + Math.round(r.budget) + '</text>';
  });
  html += '</svg>';
  return html;
}

// Line chart: monthly income vs spending, Jan–Nov 2026.
export function trendChart(points) {
  const width = 560;
  const height = 220;
  const padL = 44;
  const padR = 12;
  const padT = 14;
  const padB = 26;
  const max = Math.max(...points.flatMap((p) => [p.income, p.spent])) * 1.08;
  const x = (i) => padL + (i * (width - padL - padR)) / (points.length - 1);
  const y = (v) => padT + (1 - v / max) * (height - padT - padB);
  let html = svgOpen(width, height, 'Monthly income and spending, January to November 2026, line chart');
  for (let g = 0; g <= 4; g++) {
    const gv = (max / 1.08 / 4) * g;
    const gy = y(gv);
    html += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (width - padR) + '" y2="' + gy.toFixed(1) + '" stroke="#e7e0d3"/>';
    html += '<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#78716c">$' + Math.round(gv / 1000) + 'k</text>';
  }
  const line = (key, color) => {
    let d = '';
    points.forEach((p, i) => {
      d += (i === 0 ? 'M ' : ' L ') + x(i).toFixed(1) + ' ' + y(p[key]).toFixed(1);
    });
    let out = '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round"/>';
    points.forEach((p, i) => {
      out += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(p[key]).toFixed(1) + '" r="3.5" fill="' + color + '"><title>' + p.month + ': $' + p[key].toLocaleString('en-US') + '</title></circle>';
    });
    return out;
  };
  html += line('income', '#15803d');
  html += line('spent', '#b45309');
  points.forEach((p, i) => {
    html += '<text x="' + x(i).toFixed(1) + '" y="' + (height - 8) + '" text-anchor="middle" font-size="11" fill="#78716c">' + p.month + '</text>';
  });
  html += '<text x="' + padL + '" y="12" font-size="12" fill="#15803d" font-weight="bold">— Income</text>';
  html += '<text x="' + (padL + 78) + '" y="12" font-size="12" fill="#b45309" font-weight="bold">— Spent</text>';
  html += '</svg>';
  return html;
}

// Tiny sparkline used on the Reports page.
export function sparkline(values, color) {
  const width = 220;
  const height = 56;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const x = (i) => 4 + (i * (width - 8)) / (values.length - 1);
  const y = (v) => 6 + (1 - (v - min) / (max - min || 1)) * (height - 12);
  let d = '';
  values.forEach((v, i) => {
    d += (i === 0 ? 'M ' : ' L ') + x(i).toFixed(1) + ' ' + y(v).toFixed(1);
  });
  return svgOpen(width, height, 'Spending trend sparkline') +
    '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<circle cx="' + x(values.length - 1).toFixed(1) + '" cy="' + y(values[values.length - 1]).toFixed(1) + '" r="4" fill="' + color + '"/></svg>';
}
