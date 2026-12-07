type ClassValue = string | number | null | false | undefined;

/** Minimal className joiner — no dependency, enough for conditional classes. */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}
