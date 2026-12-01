export function friendlyError(error: { code?: string; message: string }): string {
  if (error.code === '42501' || error.code === 'P0002') return error.message;
  if (error.code === '23514' && !error.message.startsWith('new row')) return error.message;
  return 'The change was not saved. Try again in a moment.';
}