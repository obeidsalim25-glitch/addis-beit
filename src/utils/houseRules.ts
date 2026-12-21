export function normalizeStandardRules(value: unknown): string[] {
  if (typeof value === 'string') {
    try {
      return normalizeStandardRules(JSON.parse(value) as unknown);
    } catch {
      return [];
    }
  }

  if (Array.isArray(value)) {
    return value.filter((rule): rule is string => typeof rule === 'string');
  }

  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([rule, selected]) =>
      selected ? [rule] : [],
    );
  }

  return [];
}

export function hasStandardRule(rules: unknown, ruleKey: string): boolean {
  return normalizeStandardRules(rules).includes(ruleKey);
}
