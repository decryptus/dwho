/** Server-resolved rights include any active group grants. Never infer rights from a role. */
export interface Access {
  readonly tenant: string;
  readonly site: string;
  readonly rights: readonly string[];
}

export interface Scope {
  readonly account: string;
  readonly tenant: string;
  readonly site: string;
}

const REFERENCE = /^[a-zA-Z0-9_-]{16,128}$/;
const FIELDS = ['account', 'tenant', 'site'] as const;

function identifier(value: string): string {
  if (typeof value !== 'string' || !value || value.length > 256 || value.trim() !== value) {
    throw new TypeError('invalid_identifier');
  }
  return value;
}

function accessIndex(rows: readonly Access[]) {
  const tenants = new Map<string, Map<string, Set<string>>>();
  for (const row of rows) {
    const tenant = identifier(row.tenant);
    const sites = tenants.get(tenant) ?? new Map<string, Set<string>>();
    if (sites.has(identifier(row.site)) || !Array.isArray(row.rights)) {
      throw new TypeError('invalid_access');
    }
    sites.set(row.site, new Set(row.rights.map(identifier)));
    tenants.set(tenant, sites);
  }
  return tenants;
}

/** Create one instance per signed-in account. Reset must clear the previous view synchronously. */
export function createAccount(account: string, reset: () => void) {
  identifier(account);
  let grants = accessIndex([]);
  let current: Scope | undefined;
  let closed = false;
  let revision = 0;

  function invalidate() {
    revision++;
    current = undefined;
    reset();
  }

  function clear() {
    closed = true;
    grants.clear();
    invalidate();
  }

  function refresh(rows: readonly Access[]) {
    if (closed) throw new Error('signed_out');
    grants.clear();
    invalidate();
    grants = accessIndex(rows);
  }

  function select(tenant: string, site: string) {
    if (closed) throw new Error('signed_out');
    invalidate();
    if (!grants.get(tenant)?.get(site)?.size) throw new Error('access_denied');
    current = Object.freeze({account,tenant,site});
  }

  function can(right: string): boolean {
    return !!current && grants.get(current.tenant)?.get(current.site)?.has(right) === true;
  }

  /** Suppress results from a previous context, even after switching back to the same venue. */
  async function run<T>(right: string, task: (scope: Scope) => Promise<T>): Promise<T> {
    const scope = current;
    if (!scope || !can(right)) throw new Error('access_denied');
    const start = revision;
    try {
      const result = await task(scope);
      if (start !== revision) throw new Error('stale_context');
      return result;
    } catch (error) {
      if (start !== revision) throw new Error('stale_context');
      throw error;
    }
  }

  /** A push is a lookup hint. Resolve it using the current authenticated API. */
  async function notification<T>(
    payload: unknown, right: string,
    resolve: (reference: string, scope: Scope) => Promise<Scope & {value: T}>
  ): Promise<T> {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload) ||
        Object.keys(payload).length !== 1 || !Object.hasOwn(payload,'reference')) {
      throw new TypeError('invalid_notification');
    }
    const ref = (payload as {reference:unknown}).reference;
    if (typeof ref !== 'string' || !REFERENCE.test(ref)) throw new TypeError('invalid_notification');
    return run(right, async scope => {
      const result = await resolve(ref, scope);
      if (!FIELDS.every(key => result[key] === scope[key])) throw new Error('wrong_context');
      return result.value;
    });
  }

  return {refresh, select, can, run, notification, clear, active: () => current};
}
