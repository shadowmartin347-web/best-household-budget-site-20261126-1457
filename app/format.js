// Formatting helpers — one job: turn numbers and dates into readable text.

export function money(n, { sign = false } = {}) {
  const abs = Math.abs(n);
  const text = '$' + abs.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  if (!sign) return n < 0 ? '−' + text : text;
  return n < 0 ? '−' + text : n > 0 ? '+' + text : text;
}

export function moneySigned(n) {
  return money(n, { sign: true });
}

export function pct(n) {
  return Math.round(n * 100) + '%';
}

export function prettyDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[m - 1] + ' ' + d + ', ' + y;
}

export function monthLabel(monthId) {
  const [y, m] = monthId.split('-').map(Number);
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  return months[m - 1] + ' ' + y;
}

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
