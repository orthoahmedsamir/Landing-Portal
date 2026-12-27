/**
 * Field names typed in the Firebase console can pick up stray spaces or capitals ("appointments ").
 * Returns a copy keyed by trimmed, lower-cased names (one level deep).
 */
export function normalizeKeys(data: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(data).map(([k, v]) => [k.trim().toLowerCase(), v]));
}
