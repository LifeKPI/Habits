export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDateFromKey(dateKey: string): Date {
  // dateKey format: YYYY-MM-DD
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function normalizeToLocalDateKey(input: string | Date): string {
  if (typeof input === 'string') {
    // If string contains 'T', assume ISO and convert to local
    if (input.includes('T')) {
      const d = new Date(input);
      return getLocalDateString(d);
    }
    // Assume already YYYY-MM-DD
    return input;
  }
  return getLocalDateString(input);
}


