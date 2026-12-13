import { CURRENCIES, DEFAULT_CURRENCY } from '../constants/currencies';

export function formatCurrency(amount, currencyCode = DEFAULT_CURRENCY, options = {}) {
  const { hidden = false, signed = false, compact = false } = options;
  if (hidden) return '••••••';

  const meta = CURRENCIES[currencyCode] || CURRENCIES[DEFAULT_CURRENCY];
  const raw = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const isNegative = raw < 0;
  const absRaw = Math.abs(raw);

  const converted = currencyCode === DEFAULT_CURRENCY ? absRaw : absRaw * meta.rateFromXOF;

  let formattedNumber;
  if (compact && converted >= 1000000) {
    formattedNumber = `${(converted / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  } else if (compact && converted >= 1000) {
    formattedNumber = `${(converted / 1000).toFixed(0)}k`;
  } else if (meta.decimals === 0) {
    formattedNumber = Math.round(converted)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  } else {
    formattedNumber = converted.toLocaleString('fr-FR', {
      minimumFractionDigits: meta.decimals,
      maximumFractionDigits: meta.decimals,
    });
  }

  const sign = isNegative ? '-' : signed && raw > 0 ? '+' : '';
  if (meta.position === 'prefix') {
    return `${sign}${meta.symbol}${formattedNumber}`;
  }
  return `${sign}${formattedNumber} ${meta.symbol}`;
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatRelativeDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round((startOfToday - startOfDate) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return 'Hier';
  if (diffDays === -1) return 'Demain';
  if (diffDays > 1 && diffDays < 7) return `Il y a ${diffDays} jours`;
  if (diffDays < -1 && diffDays > -14) return `Dans ${Math.abs(diffDays)} jours`;

  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((startOfTarget - startOfToday) / (1000 * 60 * 60 * 24));
}

export function toInputDate(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
