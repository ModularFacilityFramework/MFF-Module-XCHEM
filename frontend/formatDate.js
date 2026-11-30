// Dates on screen are always day month year, never the browser's or the
// locale's default. ISO is for storage and the API only. The formatter is core's
// coreApi.dates (core >= 0.1.247); the rest is only the fallback for an older core.
const two = n => String(n).padStart(2, '0');

function olderCoreDate(value) {
  if (value === null || value === undefined || value === '') return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return `${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()}`;
}

// value: a timestamp as the API sends it. Shows as dd/MM/yyyy; anything missing
// or unreadable shows as nothing, never as the raw value.
export function formatDate(coreApi, value) {
  const dates = coreApi.dates;
  if (dates && typeof dates.formatDate === 'function') return dates.formatDate(value);
  return olderCoreDate(value);
}
