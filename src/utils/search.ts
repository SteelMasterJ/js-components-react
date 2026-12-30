function matchValue(
  val: unknown,
  q: string,
  searchableProperties: string[],
  visited: WeakSet<object>
): boolean {
  if (val == null) return false;
  if (typeof val === "string") {
    return val.toLowerCase().includes(q);
  }
  if (typeof val === "number") {
    return String(val).toLowerCase().includes(q);
  }
  if (typeof val !== "object") return false;

  if (visited.has(val)) return false;
  visited.add(val);

  if (Array.isArray(val)) {
    return val.some((entry) =>
      matchValue(entry, q, searchableProperties, visited)
    );
  }

  const record = val as Record<string, unknown>;
  const hasFilter = searchableProperties.length > 0;
  return Object.keys(record).some((key) => {
    if (hasFilter && !searchableProperties.includes(key)) {
      return false;
    }
    return matchValue(record[key], q, searchableProperties, visited);
  });
}

export function findInObject(
  obj: unknown,
  query: string,
  searchableProperties: string[] = []
): boolean {
  if (obj == null || !query) return false;
  const q = String(query).toLowerCase();
  if (typeof obj !== "object") return false;
  return matchValue(obj, q, searchableProperties, new WeakSet<object>());
}

export function pluralize(
  count: number,
  noun = "item",
  suffix = "s"
): string {
  const safeNoun = noun || "item";
  return `${count} ${safeNoun}${count !== 1 ? suffix : ""}`;
}
