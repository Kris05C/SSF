declare module "node:sqlite" {
  export interface StatementSync {
    all(...params: Array<string | number | bigint | Uint8Array | null>): Record<string, unknown>[];
    get(...params: Array<string | number | bigint | Uint8Array | null>): Record<string, unknown> | undefined;
    run(...params: Array<string | number | bigint | Uint8Array | null>): {
      changes: number | bigint;
      lastInsertRowid: number | bigint;
    };
  }

  export class DatabaseSync {
    constructor(location: string, options?: { open?: boolean; readOnly?: boolean });
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
    close(): void;
  }
}
