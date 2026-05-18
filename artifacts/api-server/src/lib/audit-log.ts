import { randomUUID } from "node:crypto";

export type AuditEntry = {
  id: string;
  createdAt: string;
  action: string;
  ip: string | null;
};

const MAX = 1000;
const entries: AuditEntry[] = [];

export function appendAudit(action: string, ip: string | null): void {
  entries.unshift({
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    action,
    ip,
  });
  if (entries.length > MAX) {
    entries.length = MAX;
  }
}

export function listAudit(limit: number): AuditEntry[] {
  return entries.slice(0, limit);
}
