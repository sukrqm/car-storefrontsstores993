import { appendFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

/** Append-only JSONL audit log: one line per decision or write, so every change can be traced and undone. */
export class AuditLog {
  readonly runId = new Date().toISOString().replace(/[:.]/g, '-');
  private readonly file: string;

  constructor(dataDir: string) {
    mkdirSync(join(dataDir, 'logs'), { recursive: true });
    this.file = join(dataDir, 'logs', `${this.runId.slice(0, 10)}.jsonl`);
  }

  write(action: string, details: Record<string, unknown>): void {
    appendFileSync(this.file, JSON.stringify({ at: new Date().toISOString(), run: this.runId, action, ...details }) + '\n');
  }
}
