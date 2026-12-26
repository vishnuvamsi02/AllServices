'use client';

import React, { useEffect, useState } from 'react';
import {
  History,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
  Clock,
  Trash2,
  Edit3,
  PlusCircle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { AppCard, AppCardChip } from '@/components/common/AppCard';
import { CustomSelect } from '@/components/common/CustomSelect';
import type { AuditHistoryEntry } from '@/lib/db/audit';

export const AuditTrailPanel: React.FC = () => {
  const [entries, setEntries] = useState<AuditHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [entityFilter, setEntityFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [query, setQuery] = useState('');

  const loadAudit = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '150' });
      if (entityFilter !== 'all') params.set('entityType', entityFilter);
      if (actionFilter !== 'all') params.set('action', actionFilter);
      const res = await fetch(`/api/admin/audit?${params.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && Array.isArray(data.items)) {
        setEntries(data.items);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAudit();
  }, [entityFilter, actionFilter]);

  const filtered = entries.filter((item) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      item.entityId.toLowerCase().includes(q) ||
      item.entityType.toLowerCase().includes(q) ||
      item.actorName.toLowerCase().includes(q) ||
      item.actorId.toLowerCase().includes(q) ||
      item.action.toLowerCase().includes(q)
    );
  });

  const actionMeta = (action: AuditHistoryEntry['action']) => {
    switch (action) {
      case 'create':
        return { label: 'Created', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', Icon: PlusCircle };
      case 'soft_delete':
        return { label: 'Soft Deleted', cls: 'bg-rose-50 text-rose-700 border-rose-200', Icon: Trash2 };
      case 'approve':
        return { label: 'Approved', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', Icon: CheckCircle2 };
      case 'reject':
        return { label: 'Rejected', cls: 'bg-rose-50 text-rose-700 border-rose-200', Icon: XCircle };
      default:
        return { label: action.replace('_', ' '), cls: 'bg-amber-50 text-amber-800 border-amber-200', Icon: Edit3 };
    }
  };

  return (
    <div className="space-y-4">
      <AppCard>
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-200/60">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#0F172A] text-amber-300 flex items-center justify-center shrink-0 shadow-sm">
              <History className="w-5 h-5" />
            </div>
            <div>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider border border-amber-200">
                Immutable Server Audit Log
              </span>
              <h3 className="text-lg font-black text-slate-900 mt-0.5">
                Audit Trail & Record History
              </h3>
              <p className="text-xs text-slate-500">
                Tracks created_by, created_at, updated_by, updated_at, deleted_by, deleted_at & multi-step diffs.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ID, actor, entity..."
                className="pl-8 pr-3 py-1.5 rounded-full bg-white border border-amber-200 text-xs font-medium outline-none focus:border-primary"
              />
            </div>

            <CustomSelect
              compact
              ariaLabel="Filter by module"
              value={entityFilter}
              onChange={setEntityFilter}
              className="min-w-[155px]"
              options={[
                { value: 'all', label: 'All Modules' },
                { value: 'promo_ad', label: 'Promo Ads' },
                { value: 'user', label: 'Users & Accounts' },
                { value: 'membership', label: 'Memberships' },
                { value: 'payment', label: 'Payments' },
                { value: 'enquiry', label: 'Enquiries' },
                { value: 'provider_service', label: 'Provider Services' },
                { value: 'property', label: 'Properties' },
                { value: 'reward_claim', label: 'Reward Claims' },
                { value: 'support_ticket', label: 'Support Tickets' },
                { value: 'approval', label: 'Approvals' },
                { value: 'village_hub', label: 'Local Hubs' },
              ]}
            />

            <CustomSelect
              compact
              ariaLabel="Filter by action"
              value={actionFilter}
              onChange={setActionFilter}
              className="min-w-[140px]"
              options={[
                { value: 'all', label: 'All Actions' },
                { value: 'create', label: 'Create' },
                { value: 'update', label: 'Update' },
                { value: 'soft_delete', label: 'Soft Delete' },
                { value: 'status_change', label: 'Status Change' },
                { value: 'approve', label: 'Approve' },
                { value: 'reject', label: 'Reject' },
                { value: 'payment', label: 'Payment' },
              ]}
            />

            <button
              type="button"
              onClick={loadAudit}
              className="p-2 rounded-full bg-white border border-amber-200 text-slate-600 hover:text-primary"
              title="Refresh audit log"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <div className="space-y-2.5 mt-4">
          {filtered.map((entry) => {
            const meta = actionMeta(entry.action);
            const ActionIcon = meta.Icon;
            const changeKeys = Object.keys(entry.changes || {});
            return (
              <div
                key={entry.id}
                className="p-3.5 rounded-2xl border border-amber-200/75 bg-white space-y-2 shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-black uppercase ${meta.cls}`}>
                      <ActionIcon className="w-3 h-3" />
                      {meta.label}
                    </span>
                    <AppCardChip className="py-0.5 px-2.5 text-[10px] uppercase">
                      {entry.entityType.replace('_', ' ')}
                    </AppCardChip>
                    <span className="text-xs font-mono font-bold text-slate-700">{entry.entityId}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                    <Clock className="w-3 h-3 text-amber-600" />
                    {new Date(entry.createdAt).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-600 flex-wrap">
                  <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                    <UserCheck className="w-3.5 h-3.5 text-primary" />
                    {entry.actorName}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-black uppercase text-slate-600">
                    {entry.actorRole.replace('_', ' ')}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">({entry.actorId})</span>
                </div>

                {changeKeys.length > 0 && (
                  <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/80 space-y-1">
                    {changeKeys.slice(0, 6).map((key) => {
                      const diff = entry.changes[key];
                      return (
                        <div key={key} className="text-[11px] flex flex-wrap items-center gap-1.5">
                          <span className="font-black text-slate-700">{key}:</span>
                          <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 line-through">
                            {diff.before === null || diff.before === undefined ? 'null' : String(diff.before)}
                          </span>
                          <span className="text-slate-400">→</span>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold">
                            {diff.after === null || diff.after === undefined ? 'null' : String(diff.after)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {!loading && filtered.length === 0 && (
            <div className="py-10 text-center text-xs font-semibold text-slate-400 flex flex-col items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-slate-300" />
              <span>No audit trail entries recorded yet. Perform any create, update, or delete action to inspect history.</span>
            </div>
          )}
        </div>
      </AppCard>
    </div>
  );
};
