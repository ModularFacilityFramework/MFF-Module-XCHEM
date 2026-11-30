// Dates on screen are always day month year (dd/MM/yyyy), never the browser's
// or the locale's default. ISO is for storage and the API only. This is a local
// stand-in until core announces its shared date formatter; use that then.
const two = n => String(n).padStart(2, '0');

// value: a timestamp as the API sends it (or a Date). Anything missing or
// unreadable shows as nothing, never as the raw value.
export function formatDate(value) {
  if (value === null || value === undefined || value === '') return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return `${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()}`;
}
