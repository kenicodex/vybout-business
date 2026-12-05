// Formatting helpers. Vybout launches in Lagos, so amounts are in Naira.

export function formatNaira(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-NG', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatCount(value: number): string {
  return new Intl.NumberFormat('en-NG').format(value);
}

export function startCase(value: string): string {
  return value
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

// Money from the API is integer kobo (1 NGN = 100 kobo). These helpers only convert
// units for display and for form inputs; they never compute fees, totals or balances.
export function formatKobo(kobo: number): string {
  return formatNaira(kobo / 100);
}

// Form input (naira, as typed) -> integer kobo for the API.
export function nairaToKobo(naira: number): number {
  return Math.round(naira * 100);
}

export function koboToNairaInput(kobo: number): string {
  return (kobo / 100).toString();
}
