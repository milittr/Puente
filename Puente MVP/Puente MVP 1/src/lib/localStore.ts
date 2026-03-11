const STORAGE_KEY = 'puente_local_db';

interface Store {
  [table: string]: any[];
}

function loadStore(): Store {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveStore(store: Store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function getTable(name: string): any[] {
  return loadStore()[name] || [];
}

function setTable(name: string, rows: any[]) {
  const store = loadStore();
  store[name] = rows;
  saveStore(store);
}

class LocalQueryBuilder {
  private tableName: string;
  private mode: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private insertPayload: any[] | null = null;
  private updatePayload: any | null = null;
  private selectAfterInsert = false;
  private singleRow = false;
  private eqFilters: Array<[string, any]> = [];
  private orderColumn: string | null = null;
  private orderAscending = true;
  private limitCount: number | null = null;

  constructor(table: string) {
    this.tableName = table;
  }

  select(_columns?: string) {
    if (this.mode === 'insert') {
      this.selectAfterInsert = true;
    }
    return this;
  }

  insert(data: any | any[]) {
    this.mode = 'insert';
    this.insertPayload = Array.isArray(data) ? data : [data];
    return this;
  }

  update(data: any) {
    this.mode = 'update';
    this.updatePayload = data;
    return this;
  }

  delete() {
    this.mode = 'delete';
    return this;
  }

  eq(column: string, value: any) {
    this.eqFilters.push([column, value]);
    return this;
  }

  order(column: string, options?: { ascending?: boolean }) {
    this.orderColumn = column;
    this.orderAscending = options?.ascending ?? true;
    return this;
  }

  limit(count: number) {
    this.limitCount = count;
    return this;
  }

  maybeSingle() {
    this.singleRow = true;
    return this;
  }

  private execute(): { data: any; error: any } {
    try {
      if (this.mode === 'insert') return this.executeInsert();
      if (this.mode === 'update') return this.executeUpdate();
      if (this.mode === 'delete') return this.executeDelete();
      return this.executeSelect();
    } catch (err: any) {
      return { data: null, error: { message: err.message } };
    }
  }

  private executeSelect() {
    let rows = getTable(this.tableName);

    for (const [col, val] of this.eqFilters) {
      rows = rows.filter((r) => r[col] === val);
    }

    if (this.orderColumn) {
      const col = this.orderColumn;
      const asc = this.orderAscending;
      rows = [...rows].sort((a, b) => {
        const av = a[col], bv = b[col];
        if (av == null && bv == null) return 0;
        if (av == null) return 1;
        if (bv == null) return -1;
        if (av < bv) return asc ? -1 : 1;
        if (av > bv) return asc ? 1 : -1;
        return 0;
      });
    }

    if (this.limitCount != null) {
      rows = rows.slice(0, this.limitCount);
    }

    if (this.singleRow) {
      return { data: rows[0] ?? null, error: null };
    }

    return { data: rows, error: null };
  }

  private executeInsert() {
    const existing = getTable(this.tableName);
    const now = new Date().toISOString();
    const newRows = this.insertPayload!.map((item) => ({
      id: crypto.randomUUID(),
      created_at: now,
      updated_at: now,
      ...item,
    }));
    setTable(this.tableName, [...existing, ...newRows]);
    return this.selectAfterInsert
      ? { data: newRows, error: null }
      : { data: null, error: null };
  }

  private executeDelete() {
    const rows = getTable(this.tableName);
    const remaining = rows.filter((row) => {
      const matches = this.eqFilters.every(([col, val]) => row[col] === val);
      return !matches;
    });
    setTable(this.tableName, remaining);
    return { data: null, error: null };
  }

  private executeUpdate() {
    const rows = getTable(this.tableName);
    const updated = rows.map((row) => {
      const matches = this.eqFilters.every(([col, val]) => row[col] === val);
      return matches ? { ...row, ...this.updatePayload } : row;
    });
    setTable(this.tableName, updated);
    return { data: null, error: null };
  }

  then<T1 = any, T2 = never>(
    onfulfilled?: ((value: any) => T1 | PromiseLike<T1>) | null,
    onrejected?: ((reason: any) => T2 | PromiseLike<T2>) | null
  ): Promise<T1 | T2> {
    const result = this.execute();
    return Promise.resolve(result).then(onfulfilled, onrejected);
  }
}

export function createLocalClient() {
  return {
    from(table: string) {
      return new LocalQueryBuilder(table);
    },
  };
}
