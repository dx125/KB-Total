// Display formatting shared by the card views.

/** `2026-07-25T00:00:00Z` → `2026-07-25`; empty for a missing or unparseable value. */
export function formatDate(value: string | null | undefined): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}
