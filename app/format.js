// Formatting helpers: money and dates, one job each. No state, no DOM.

const moneyFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const moneyWholeFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function money(amount) {
  return moneyFmt.format(amount);
}

export function moneyWhole(amount) {
  return moneyWholeFmt.format(amount);
}

// Signed amount: +$1,925.00 for money in, -$46.50 for money out.
export function signedMoney(amount) {
  return (amount >= 0 ? '+' : '−') + moneyFmt.format(Math.abs(amount)).replace('$', '$');
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function prettyDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${d}, ${y}`;
}

export function shortDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTH_NAMES[m - 1].slice(0, 3)} ${d}`;
}

export function monthLabel(monthId) {
  const [y, m] = monthId.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
