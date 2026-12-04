export interface ValidationIssue {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

export function isValidAbsoluteUrl(url: unknown): boolean {
  if (typeof url !== 'string' || !url.trim()) return false;
  const trimmed = url.trim();
  if (trimmed.includes('localhost') || trimmed.includes('127.0.0.1')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidIsoDate(dateStr: unknown): boolean {
  if (typeof dateStr !== 'string' || !dateStr.trim()) return false;
  const trimmed = dateStr.trim();
  const isoPattern = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:?\d{2})?)?$/;
  if (!isoPattern.test(trimmed)) return false;
  const timestamp = Date.parse(trimmed);
  return !isNaN(timestamp);
}

/**
 * Verifies that every `@id` referenced inside an entity's properties
 * exists as an `@id` of an entity within the `@graph`, or is a valid canonical cross-page reference.
 */
export function verifyGraphIdReferences(graph: Array<Record<string, any>>): ValidationResult {
  const issues: ValidationIssue[] = [];
  const definedIds = new Set<string>();

  function collectDefinedIds(val: any) {
    if (!val || typeof val !== 'object') return;
    if (Array.isArray(val)) {
      val.forEach(collectDefinedIds);
      return;
    }
    const typed = typeof val['@type'] === 'string' || Array.isArray(val['@type']);
    if (typeof val['@id'] === 'string' && typed) {
      definedIds.add(val['@id']);
    }
    for (const propVal of Object.values(val)) {
      if (typeof propVal === 'object' && propVal !== null) {
        collectDefinedIds(propVal);
      }
    }
  }
  graph.forEach(collectDefinedIds);

  function isKnownCrossPageReference(id: string): boolean {
    return (
      /#organization$/.test(id) ||
      /#website$/.test(id) ||
      /#logo$/.test(id) ||
      /#software$/.test(id) ||
      /#founder$/.test(id)
    );
  }

  function checkReferences(val: any, path: string) {
    if (!val || typeof val !== 'object') return;
    if (Array.isArray(val)) {
      val.forEach((item, idx) => checkReferences(item, `${path}[${idx}]`));
      return;
    }
    if (typeof val['@id'] === 'string' && !val['@type']) {
      const refId = val['@id'];
      if (!definedIds.has(refId) && !isKnownCrossPageReference(refId)) {
        issues.push({
          field: path,
          message: `Referenced @id "${refId}" is not defined in the schema graph`,
          severity: 'error',
        });
      }
    }
    for (const [key, propVal] of Object.entries(val)) {
      if (key === '@id' || key === '@type' || key === '@context') continue;
      if (typeof propVal === 'object' && propVal !== null) {
        checkReferences(propVal, `${path}.${key}`);
      }
    }
  }

  graph.forEach((node, idx) => checkReferences(node, `graph[${idx}]`));

  return {
    valid: issues.filter((i) => i.severity === 'error').length === 0,
    issues,
  };
}

const FORBIDDEN_TYPES = new Set([
  'Brand',
  'Review',
  'AggregateRating',
  'ElectronicsStore',
  'LocalBusiness',
  'Store',
]);

/**
 * Ensures no forbidden/unverified schema types appear in the graph.
 */
export function verifyNoForbiddenEntities(graph: Array<Record<string, any>>): ValidationResult {
  const issues: ValidationIssue[] = [];

  function scan(val: any, path: string) {
    if (!val || typeof val !== 'object') return;
    if (Array.isArray(val)) {
      val.forEach((item, idx) => scan(item, `${path}[${idx}]`));
      return;
    }
    const rawType = val['@type'];
    const types = Array.isArray(rawType) ? rawType : [rawType];
    for (const t of types) {
      if (typeof t === 'string' && FORBIDDEN_TYPES.has(t)) {
        issues.push({
          field: path,
          message: `Forbidden entity type "${t}" detected in schema graph`,
          severity: 'warning',
        });
      }
    }
    for (const [k, v] of Object.entries(val)) {
      if (k === 'aggregateRating' || k === 'review') {
        issues.push({
          field: `${path}.${k}`,
          message: `Forbidden property "${k}" detected in schema graph`,
          severity: 'warning',
        });
      }
      if (typeof v === 'object' && v !== null) {
        scan(v, `${path}.${k}`);
      }
    }
  }

  graph.forEach((node, idx) => scan(node, `graph[${idx}]`));
  return { valid: issues.length === 0, issues };
}
