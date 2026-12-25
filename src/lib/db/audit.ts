import { isSupabaseConfigured, hasServiceRoleKey } from '../env';
import { createSupabaseAdminClient, createSupabaseServerClient } from '../supabase/server';

export interface AuditActor {
  id: string;
  role: string;
  name: string;
}

export interface AuditFields {
  createdBy: string;
  createdAt: string;
  updatedBy?: string | null;
  updatedAt?: string | null;
  deletedBy?: string | null;
  deletedAt?: string | null;
}

export type AuditAction =
  | 'create'
  | 'update'
  | 'soft_delete'
  | 'restore'
  | 'approve'
  | 'reject'
  | 'status_change'
  | 'payment';

export interface AuditFieldDiff {
  before: unknown;
  after: unknown;
}

export interface AuditHistoryEntry {
  id: string;
  entityType: string;
  entityId: string;
  action: AuditAction;
  actorId: string;
  actorRole: string;
  actorName: string;
  changes: Record<string, AuditFieldDiff>;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export const SYSTEM_ACTOR: AuditActor = {
  id: 'system',
  role: 'system',
  name: 'System Process',
};

const AUDIT_KEYS = new Set([
  'createdBy',
  'created_by',
  'createdAt',
  'created_at',
  'updatedBy',
  'updated_by',
  'updatedAt',
  'updated_at',
  'deletedBy',
  'deleted_by',
  'deletedAt',
  'deleted_at',
]);

const SENSITIVE_DIFF_KEYS = new Set([
  'password',
  'passwordHash',
  'password_hash',
  'passkey',
  'secret',
  'token',
]);

/**
 * Strips any client-supplied audit columns so callers can never spoof or
 * overwrite created_by / created_at / updated_by / updated_at / deleted_by / deleted_at.
 */
export function stripClientAuditFields<T extends Record<string, unknown>>(payload: T): T {
  const clean: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(payload)) {
    if (!AUDIT_KEYS.has(key)) {
      clean[key] = val;
    }
  }
  return clean as T;
}

export function stampCreate(actor: AuditActor, timestamp?: string): AuditFields {
  const ts = timestamp || new Date().toISOString();
  return {
    createdBy: actor.id,
    createdAt: ts,
    updatedBy: actor.id,
    updatedAt: ts,
    deletedBy: null,
    deletedAt: null,
  };
}

export function stampUpdate(
  existing: Partial<AuditFields> | undefined,
  actor: AuditActor,
  timestamp?: string
): AuditFields {
  const ts = timestamp || new Date().toISOString();
  return {
    createdBy: existing?.createdBy || SYSTEM_ACTOR.id,
    createdAt: existing?.createdAt || ts,
    updatedBy: actor.id,
    updatedAt: ts,
    deletedBy: existing?.deletedBy ?? null,
    deletedAt: existing?.deletedAt ?? null,
  };
}

export function stampSoftDelete(
  existing: Partial<AuditFields> | undefined,
  actor: AuditActor,
  timestamp?: string
): AuditFields {
  const ts = timestamp || new Date().toISOString();
  return {
    createdBy: existing?.createdBy || SYSTEM_ACTOR.id,
    createdAt: existing?.createdAt || ts,
    updatedBy: actor.id,
    updatedAt: ts,
    deletedBy: actor.id,
    deletedAt: ts,
  };
}

export function stampRestore(
  existing: Partial<AuditFields> | undefined,
  actor: AuditActor,
  timestamp?: string
): AuditFields {
  const ts = timestamp || new Date().toISOString();
  return {
    createdBy: existing?.createdBy || SYSTEM_ACTOR.id,
    createdAt: existing?.createdAt || ts,
    updatedBy: actor.id,
    updatedAt: ts,
    deletedBy: null,
    deletedAt: null,
  };
}

export function diffChanges(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  allowedKeys?: string[]
): Record<string, AuditFieldDiff> {
  const diffs: Record<string, AuditFieldDiff> = {};
  const keys = allowedKeys || Array.from(new Set([...Object.keys(before), ...Object.keys(after)]));

  for (const key of keys) {
    if (AUDIT_KEYS.has(key) || SENSITIVE_DIFF_KEYS.has(key)) continue;
    const prev = before[key];
    const next = after[key];
    if (JSON.stringify(prev ?? null) !== JSON.stringify(next ?? null)) {
      diffs[key] = { before: prev ?? null, after: next ?? null };
    }
  }
  return diffs;
}

const g = globalThis as unknown as { __a2zAuditHistory?: AuditHistoryEntry[] };

function getAuditStore(): AuditHistoryEntry[] {
  if (!g.__a2zAuditHistory) {
    g.__a2zAuditHistory = [];
  }
  return g.__a2zAuditHistory;
}

async function getAuditDb() {
  if (!isSupabaseConfigured()) return null;
  if (hasServiceRoleKey()) return createSupabaseAdminClient();
  return createSupabaseServerClient();
}

export async function recordAuditHistory(params: {
  entityType: string;
  entityId: string;
  action: AuditAction;
  actor: AuditActor;
  changes?: Record<string, AuditFieldDiff>;
  metadata?: Record<string, unknown>;
  createdAt?: string;
}): Promise<AuditHistoryEntry> {
  const entry: AuditHistoryEntry = {
    id: `aud_${Date.now()}_${Math.floor(1000 + Math.random() * 8999)}`,
    entityType: params.entityType,
    entityId: params.entityId,
    action: params.action,
    actorId: params.actor.id,
    actorRole: params.actor.role,
    actorName: params.actor.name,
    changes: params.changes || {},
    metadata: params.metadata,
    createdAt: params.createdAt || new Date().toISOString(),
  };

  const store = getAuditStore();
  store.unshift(entry);
  if (store.length > 1000) {
    store.length = 1000;
  }

  const db = await getAuditDb();
  if (db) {
    try {
      await db.from('audit_history').insert({
        id: entry.id,
        entity_type: entry.entityType,
        entity_id: entry.entityId,
        action: entry.action,
        actor_id: entry.actorId,
        actor_role: entry.actorRole,
        actor_name: entry.actorName,
        changes: entry.changes,
        metadata: entry.metadata || {},
        created_at: entry.createdAt,
      });
    } catch {
      // keep in-memory audit log intact
    }
  }

  return entry;
}

export async function listAuditHistory(filters?: {
  entityType?: string;
  entityId?: string;
  actorId?: string;
  action?: string;
  limit?: number;
}): Promise<AuditHistoryEntry[]> {
  const limit = Math.min(Math.max(filters?.limit || 100, 1), 500);
  const db = await getAuditDb();
  if (db) {
    try {
      let query = db
        .from('audit_history')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
      if (filters?.entityType) query = query.eq('entity_type', filters.entityType);
      if (filters?.entityId) query = query.eq('entity_id', filters.entityId);
      if (filters?.actorId) query = query.eq('actor_id', filters.actorId);
      if (filters?.action) query = query.eq('action', filters.action);

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map((row: any) => ({
          id: row.id,
          entityType: row.entity_type,
          entityId: row.entity_id,
          action: row.action,
          actorId: row.actor_id,
          actorRole: row.actor_role,
          actorName: row.actor_name,
          changes: row.changes || {},
          metadata: row.metadata || {},
          createdAt: row.created_at,
        }));
      }
    } catch {
      // fall through to memory store
    }
  }

  return getAuditStore()
    .filter((entry) => {
      if (filters?.entityType && entry.entityType !== filters.entityType) return false;
      if (filters?.entityId && entry.entityId !== filters.entityId) return false;
      if (filters?.actorId && entry.actorId !== filters.actorId) return false;
      if (filters?.action && entry.action !== filters.action) return false;
      return true;
    })
    .slice(0, limit);
}

export function actorFromUser(user: { id: string; role: string; name?: string }): AuditActor {
  return {
    id: user.id,
    role: user.role,
    name: user.name || user.role,
  };
}
