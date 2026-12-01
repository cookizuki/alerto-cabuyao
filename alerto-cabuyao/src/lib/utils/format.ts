const formatter = new Intl.DateTimeFormat('en-PH', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Manila',
});

export function formatDateTime(iso: string): string {
  return formatter.format(new Date(iso));
}

export function formatAge(hours: number): string {
  if (hours < 1) return 'under 1 h old';
  if (hours < 48) return `${Math.round(hours)} h old`;
  return `${Math.round(hours / 24)} days old`;
}
