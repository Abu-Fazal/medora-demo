const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatINR(amount, { showDecimals = true } = {}) {
  const num = Number(amount);
  if (Number.isNaN(num)) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0
  }).format(num);
}

export function formatNumberIN(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return '0';
  return num.toLocaleString('en-IN');
}

export function formatDateDDMMMYYYY(dateLike) {
  if (!dateLike) return '-';
  const d = dateLike instanceof Date ? dateLike : new Date(dateLike);
  if (Number.isNaN(d.getTime())) return String(dateLike);
  const day = String(d.getDate()).padStart(2, '0');
  const mon = MONTHS_SHORT[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${mon} ${year}`;
}

export function formatMonthYear(dateLike) {
  if (!dateLike) return '-';
  const d = dateLike instanceof Date ? dateLike : new Date(dateLike);
  if (Number.isNaN(d.getTime())) return String(dateLike);
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDateTime(dateLike) {
  if (!dateLike) return '-';
  const d = dateLike instanceof Date ? dateLike : new Date(dateLike);
  if (Number.isNaN(d.getTime())) return String(dateLike);
  const datePart = formatDateDDMMMYYYY(d);
  const timePart = d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
  return `${datePart}, ${timePart}`;
}

export function maskLicenceId(licenceNo) {
  if (!licenceNo || typeof licenceNo !== 'string') return '';
  if (licenceNo.length <= 8) return licenceNo;
  return `${licenceNo.slice(0, 6)}••••${licenceNo.slice(-4)}`;
}

export function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatTime12h(hhmm) {
  if (!hhmm || !String(hhmm).includes(':')) return hhmm || '';
  const [hStr, mStr] = String(hhmm).split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${suffix}`;
}

export function getTodayHoursSummary(branch) {
  const hours = Array.isArray(branch?.hours) ? branch.hours : [];
  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const todayRow = hours.find((h) => String(h.day || '').toLowerCase() === todayName.toLowerCase());
  if (!todayRow) return '8:00 AM - 11:00 PM';
  if (todayRow.closed) return `Closed Today (${todayName})`;
  return `${formatTime12h(todayRow.open)} - ${formatTime12h(todayRow.close)}`;
}

export function getFooterHoursSummary(branch) {
  const hours = Array.isArray(branch?.hours) ? branch.hours : [];
  if (hours.length === 0) return 'Daily: 8:00 AM - 11:00 PM';
  const monRow = hours.find((h) => h.day === 'Monday') || hours[0];
  const sunRow = hours.find((h) => h.day === 'Sunday');
  if (monRow?.closed) return 'See Store Hours';
  const monRange = `${formatTime12h(monRow.open)} - ${formatTime12h(monRow.close)}`;
  if (!sunRow) return `Daily: ${monRange}`;
  if (sunRow.closed) return `Mon-Sat: ${monRange} (Sun Closed)`;
  const sunRange = `${formatTime12h(sunRow.open)} - ${formatTime12h(sunRow.close)}`;
  if (sunRange === monRange) return `Daily: ${monRange}`;
  return `Mon-Sat: ${monRange} · Sun: ${sunRange}`;
}
