/** Narrow a known required demo record without a non-null assertion. */
export function required<T>(value: T | null | undefined, label = "record"): T {
  if (value === undefined || value === null) throw new Error(`Missing ${label}`);
  return value;
}
