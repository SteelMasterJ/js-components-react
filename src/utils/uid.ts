let counter = 0;

export function createUid(prefix = "js"): string {
  counter += 1;
  return `${prefix}-${counter}`;
}
