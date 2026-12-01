const formatter = new Intl.DateTimeFormat('en-PH', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Manila',
});

export function formatDateTime(iso: string): string {
  return formatter.format(new Date(iso));
}
