/**
 * Returns a demo event date `daysAhead` days from today formatted as YYYY-MM-DD (local time).
 */
export function futureDemoDate(daysAhead = 60): string {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isDateField(field: { id?: string; type?: string } | null | undefined): boolean {
  if (!field) return false;
  return field.type === 'date' || field.id === 'date' || field.id === 'eventDate' || field.id === 'weddingDate';
}

export function isTimeField(field: { id?: string; type?: string } | null | undefined): boolean {
  if (!field) return false;
  return field.type === 'time' || field.id === 'time' || field.id === 'eventTime' || field.id === 'weddingTime';
}
