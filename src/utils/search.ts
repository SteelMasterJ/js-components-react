export function findInObject(
  obj: unknown,
  query: string,
  searchableProperties: string[] = []
): boolean {
  if (obj == null || !query) return false;
  const q = String(query).toLowerCase();

  if (typeof obj !== "object") return false;

  const record = obj as Record<string, unknown>;
  return Object.keys(record).some((key) => {
    const val = record[key];
    if (Array.isArray(val) || (typeof val === "object" && val !== null)) {
      return findInObject(val, q, searchableProperties);
    }
    if (typeof val === "string") {
      const allowed =
        searchableProperties.length === 0 ||
        searchableProperties.includes(key) ||
        !Number.isNaN(Number(key));
      return allowed && val.toLowerCase().includes(q);
    }
    return false;
  });
}

export function pluralize(
  count: number,
  noun = "item",
  suffix = "s"
): string {
  const safeNoun = noun || "item";
  return `${count} ${safeNoun}${count !== 1 ? suffix : ""}`;
}
