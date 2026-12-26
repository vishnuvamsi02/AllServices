'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { CustomSelect } from '@/components/common/CustomSelect';
import { SmartImage } from '@/components/common/SmartImage';
import type { SupportTicket, TicketStatus } from '@/data/types';
import {
  MessageSquare,
  CheckCircle2,
  Clock,
  Phone,
  Search,
  Paperclip,
  Send,
  ShieldCheck,
  X,
  Lock,
} from 'lucide-react';

interface AdminSupportPanelProps {
  mode: 'super_admin' | 'village_admin';
}

export const AdminSupportPanel: React.FC<AdminSupportPanelProps> = ({ mode }) => {
  const { currentUser } = useAuth();
  const { supportTickets, updateSupportTicket } = useMarketplace();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [nextStatus, setNextStatus] = useState<TicketStatus>('under_review');
  const [responseText, setResponseText] = useState('');
  const [internalNoteText, setInternalNoteText] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = supportTickets.filter((t) => {
    if (statusFilter !== 'all') {
      const normalized = t.status === 'open' ? 'submitted' : t.status;
      if (normalized !== statusFilter) return false;
    }
    if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
    if (roleFilter !== 'all' && (t.accountType || 'customer') !== roleFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        t.ticketCode.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        t.customerPhone.includes(q)
      );
    }
    return true;
  });

  const openManageModal = (t: SupportTicket) => {
    setActiveTicket(t);
    setNextStatus((t.status === 'open' ? 'submitted' : t.status) as TicketStatus);
    setResponseText(t.adminResponse || '');
    setInternalNoteText(t.internalNote || '');
  };

  const handleSaveUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket) return;
    setSaving(true);
    const ok = await updateSupportTicket(
      activeTicket.id,
      {
        status: nextStatus,
        adminResponse: responseText.trim() || undefined,
        internalNote: internalNoteText.trim() || undefined,
      },
      currentUser?.name || (mode === 'super_admin' ? 'Super Admin' : 'Local Admin')
    );
    setSaving(false);
    if (ok) {
      setActiveTicket(null);
    }
  };

  const statusBadge = (status: SupportTicket['status']) => {
    const s = status === 'open' ? 'submitted' : status;
    const map: Record<string, string> = {
      submitted: 'bg-blue-50 text-blue-700 border-blue-200',
      under_review: 'bg-purple-50 text-purple-700 border-purple-200',
      in_progress: 'bg-amber-50 text-amber-800 border-amber-200',
      resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      closed: 'bg-slate-100 text-slate-700 border-slate-300',
    };
    const labelMap: Record<string, string> = {
      submitted: 'New',
      under_review: 'Under Review',
      in_progress: 'In Progress',
      resolved: 'Resolved',
      closed: 'Closed',
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border uppercase ${map[s] || map.submitted}`}>
        {labelMap[s] || s}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-card space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-rose-600" />
              <span>Suggestions, Complaints &amp; Support ({supportTickets.length})</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Review submissions from Customers, Providers, Businesses, and Property Owners, add internal notes, and respond directly.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-800 border border-blue-200">
              New: {supportTickets.filter((t) => t.status === 'submitted' || t.status === 'open').length}
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-purple-50 text-purple-800 border border-purple-200">
              Under Review: {supportTickets.filter((t) => t.status === 'under_review').length}
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
              In Progress: {supportTickets.filter((t) => t.status === 'in_progress').length}
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200">
              Resolved: {supportTickets.filter((t) => t.status === 'resolved' || t.status === 'closed').length}
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, name, subject..."
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold outline-none focus:bg-white focus:border-primary"
            />
          </div>
          <CustomSelect
            compact
            ariaLabel="Filter by category"
            value={categoryFilter}
            onChange={setCategoryFilter}
            options={[
              { value: 'all', label: 'All Categories' },
              { value: 'suggestion', label: 'Suggestion' },
              { value: 'complaint', label: 'Complaint' },
              { value: 'query', label: 'General Query' },
              { value: 'service_issue', label: 'Service Issue' },
              { value: 'rewards_offers', label: 'Rewards & Offers' },
              { value: 'other', label: 'Other' },
            ]}
          />
          <CustomSelect
            compact
            ariaLabel="Filter by account type"
            value={roleFilter}
            onChange={setRoleFilter}
            options={[
              { value: 'all', label: 'All Account Types' },
              { value: 'customer', label: 'Customer' },
              { value: 'provider', label: 'Service Provider' },
              { value: 'business', label: 'Local Business' },
              { value: 'property_owner', label: 'Property Owner' },
            ]}
          />
          <CustomSelect
            compact
            ariaLabel="Filter by status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'submitted', label: 'New' },
              { value: 'under_review', label: 'Under Review' },
              { value: 'in_progress', label: 'In Progress' },
              { value: 'resolved', label: 'Resolved' },
              { value: 'closed', label: 'Closed' },
            ]}
          />
        </div>
      </div>

      {/* Submissions List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-slate-200/90 shadow-card">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
          <p className="text-sm font-bold text-slate-800">No suggestions or complaints match this filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((t) => (
            <div key={t.id} className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded-lg bg-slate-900 text-white">
                    #{t.ticketCode}
                  </span>
                  {statusBadge(t.status)}
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {t.categoryLabel || t.category}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-50 text-amber-800 border border-amber-200">
                    {String(t.accountType || 'customer').replace('_', ' ')}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{t.createdAt}</span>
                </span>
              </div>

              <div>
                <h4 className="text-sm sm:text-base font-black text-slate-900">{t.subject}</h4>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{t.description}</p>
                {t.attachmentName && (
                  <p className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700">
                    <Paperclip className="w-3.5 h-3.5 text-primary" />
                    <span>{t.attachmentName}</span>
                  </p>
                )}
                {t.attachmentUrl && (
                  <div className="mt-2.5 max-w-xs rounded-2xl overflow-hidden border border-slate-200">
                    <SmartImage src={t.attachmentUrl} alt={t.attachmentName || 'Attachment'} className="w-full h-32 object-cover" />
                  </div>
                )}
              </div>

              {t.internalNote && (
                <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 flex items-start gap-2">
                  <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-black uppercase text-[10px] block">Internal Admin Note:</span>
                    <span>{t.internalNote}</span>
                  </div>
                </div>
              )}

              {t.adminResponse && (
                <div className="p-3 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-black uppercase text-[10px] block">
                      Admin Response {t.respondedAt ? `• ${t.respondedAt}` : ''}:
                    </span>
                    <span>{t.adminResponse}</span>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                <div className="flex items-center gap-3 font-bold text-slate-700">
                  <span>{t.customerName}</span>
                  <a href={`tel:${t.customerPhone}`} className="inline-flex items-center gap-1 text-primary hover:underline">
                    <Phone className="w-3 h-3" />
                    <span>{t.customerPhone}</span>
                  </a>
                  <span className="text-slate-400">• {t.villageName || 'Kaza'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => openManageModal(t)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5 text-amber-300" />
                  <span>Manage / Respond</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Manage / Respond Modal */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveUpdate}
            className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 border border-slate-200 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <span className="font-mono text-[11px] font-black text-primary">#{activeTicket.ticketCode}</span>
                <h3 className="text-base font-black text-slate-900 mt-0.5">{activeTicket.subject}</h3>
                <p className="text-xs text-slate-500">
                  {activeTicket.customerName} ({String(activeTicket.accountType || 'customer').replace('_', ' ')})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTicket(null)}
                className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1">
                Status
              </label>
              <CustomSelect
                value={nextStatus}
                onChange={(val) => setNextStatus(val as TicketStatus)}
                options={[
                  { value: 'submitted', label: 'New' },
                  { value: 'under_review', label: 'Under Review' },
                  { value: 'in_progress', label: 'In Progress' },
                  { value: 'resolved', label: 'Resolved' },
                  { value: 'closed', label: 'Closed' },
                ]}
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1">
                Internal Admin Note (Admin Only)
              </label>
              <textarea
                rows={2}
                value={internalNoteText}
                onChange={(e) => setInternalNoteText(e.target.value)}
                placeholder="Internal review notes..."
                className="w-full p-3 rounded-xl bg-amber-50/50 border border-amber-200 text-xs font-medium outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1">
                Response to User (Visible to Submitter)
              </label>
              <textarea
                rows={3}
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
                placeholder="Write your official response or resolution..."
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveTicket(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-black disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save & Notify User'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
