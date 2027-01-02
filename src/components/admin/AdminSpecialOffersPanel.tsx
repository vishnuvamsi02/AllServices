'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  BadgePercent,
  Plus,
  Edit3,
  Trash2,
  Power,
  RefreshCw,
  Users,
  MapPin,
  Clock,
  Tag,
  X,
  Loader2,
  Megaphone,
  CheckCircle2,
  PauseCircle,
  AlertTriangle,
  Copy,
} from 'lucide-react';
import type {
  SpecialOffer,
  SpecialOfferAudience,
  SpecialOfferDiscountType,
  SpecialOfferStatus,
  UserRole,
} from '@/data/types';
import { CustomSelect } from '@/components/common/CustomSelect';
import { useLocation } from '@/context/LocationContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { formatCouponDate } from '@/utils/couponDisplay';

const ROLE_OPTIONS: Array<{ value: UserRole; label: string }> = [
  { value: 'customer', label: 'Customers' },
  { value: 'provider', label: 'Service Providers' },
  { value: 'business', label: 'Businesses' },
  { value: 'property_owner', label: 'Property Owners' },
  { value: 'village_admin', label: 'Local Admins' },
];

interface OfferFormState {
  id?: string;
  title: string;
  description: string;
  discountType: SpecialOfferDiscountType;
  discountLabel: string;
  promoCode: string;
  targetAudience: SpecialOfferAudience;
  targetRoles: UserRole[];
  targetAreaIds: string[];
  expiresAt: string;
  ctaLabel: string;
  ctaUrl: string;
  status: 'active' | 'paused';
}

function defaultExpiryInput(): string {
  const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T23:59`;
}

function toDatetimeLocalValue(iso?: string): string {
  if (!iso) return defaultExpiryInput();
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return defaultExpiryInput();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const EMPTY_FORM: OfferFormState = {
  title: '',
  description: '',
  discountType: 'percentage',
  discountLabel: '20% OFF',
  promoCode: '',
  targetAudience: 'all',
  targetRoles: ['customer'],
  targetAreaIds: [],
  expiresAt: defaultExpiryInput(),
  ctaLabel: 'Explore Offer',
  ctaUrl: '/services',
  status: 'active',
};

export const AdminSpecialOffersPanel: React.FC = () => {
  const { villages } = useLocation();
  const { showToast } = useMarketplace();

  const [offers, setOffers] = useState<SpecialOffer[]>([]);
  const [summary, setSummary] = useState({ total: 0, active: 0, paused: 0, expired: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<OfferFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  const broadcastRefreshEvent = () => {
    try {
      window.dispatchEvent(new CustomEvent('a2z:special-offers-updated'));
    } catch {}
  };

  const fetchOffers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/special-offers?scope=admin', { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        if (Array.isArray(data.items)) setOffers(data.items);
        if (data.summary) setSummary(data.summary);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchOffers();
  }, [fetchOffers]);

  const openCreateModal = () => {
    setFormError(null);
    setForm({ ...EMPTY_FORM, expiresAt: defaultExpiryInput() });
    setModalOpen(true);
  };

  const openEditModal = (offer: SpecialOffer) => {
    setFormError(null);
    setForm({
      id: offer.id,
      title: offer.title,
      description: offer.description || '',
      discountType: offer.discountType,
      discountLabel: offer.discountLabel,
      promoCode: offer.promoCode || '',
      targetAudience: offer.targetAudience,
      targetRoles: offer.targetRoles || [],
      targetAreaIds: offer.targetAreaIds || [],
      expiresAt: toDatetimeLocalValue(offer.expiresAt),
      ctaLabel: offer.ctaLabel || 'Explore Offer',
      ctaUrl: offer.ctaUrl || '/services',
      status: offer.status === 'paused' ? 'paused' : 'active',
    });
    setModalOpen(true);
  };

  const toggleRole = (role: UserRole) => {
    setForm((prev) => ({
      ...prev,
      targetRoles: prev.targetRoles.includes(role)
        ? prev.targetRoles.filter((r) => r !== role)
        : [...prev.targetRoles, role],
    }));
  };

  const toggleArea = (areaId: string) => {
    setForm((prev) => ({
      ...prev,
      targetAreaIds: prev.targetAreaIds.includes(areaId)
        ? prev.targetAreaIds.filter((a) => a !== areaId)
        : [...prev.targetAreaIds, areaId],
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.discountLabel.trim()) {
      setFormError('Title and discount label are required.');
      return;
    }
    if ((form.targetAudience === 'roles' || form.targetAudience === 'roles_and_areas') && form.targetRoles.length === 0) {
      setFormError('Please select at least one user role.');
      return;
    }
    if ((form.targetAudience === 'areas' || form.targetAudience === 'roles_and_areas') && form.targetAreaIds.length === 0) {
      setFormError('Please select at least one geographical area.');
      return;
    }

    const expDate = new Date(form.expiresAt);
    if (Number.isNaN(expDate.getTime()) || (!form.id && expDate.getTime() <= Date.now())) {
      setFormError('Please choose a valid future expiration date.');
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const isEdit = Boolean(form.id);
      const res = await fetch('/api/special-offers', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(isEdit ? { id: form.id } : {}),
          title: form.title.trim(),
          description: form.description.trim(),
          discountType: form.discountType,
          discountLabel: form.discountLabel.trim(),
          promoCode: form.promoCode.trim() ? form.promoCode.trim().toUpperCase() : null,
          targetAudience: form.targetAudience,
          targetRoles: form.targetRoles,
          targetAreaIds: form.targetAreaIds,
          expiresAt: expDate.toISOString(),
          ctaLabel: form.ctaLabel.trim() || 'Explore Offer',
          ctaUrl: form.ctaUrl.trim() || '/services',
          status: form.status,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data?.error || 'Could not save special offer.');
        return;
      }

      setModalOpen(false);
      await fetchOffers();
      broadcastRefreshEvent();
      showToast(
        'success',
        isEdit ? 'Offer Updated' : 'Special Offer Broadcasted',
        `"${form.title.trim()}" is now ${form.status === 'active' ? 'live for targeted users' : 'saved as paused'}.`
      );
    } catch {
      setFormError('Network error while saving offer.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (offer: SpecialOffer) => {
    const nextStatus = offer.status === 'active' ? 'paused' : 'active';
    try {
      const res = await fetch('/api/special-offers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: offer.id, status: nextStatus }),
      });
      if (!res.ok) {
        showToast('error', 'Update Failed', 'Could not update offer status.');
        return;
      }
      await fetchOffers();
      broadcastRefreshEvent();
      showToast('info', 'Status Updated', `"${offer.title}" is now ${nextStatus.toUpperCase()}.`);
    } catch {
      showToast('error', 'Network Error', 'Unable to update offer.');
    }
  };

  const handleDelete = async (offer: SpecialOffer) => {
    try {
      const res = await fetch(`/api/special-offers?id=${encodeURIComponent(offer.id)}`, { method: 'DELETE' });
      if (!res.ok) {
        showToast('error', 'Delete Failed', 'Could not delete offer.');
        return;
      }
      await fetchOffers();
      broadcastRefreshEvent();
      showToast('info', 'Offer Deleted', `"${offer.title}" removed.`);
    } catch {
      showToast('error', 'Network Error', 'Unable to delete offer.');
    }
  };

  const statusBadge = (status: SpecialOfferStatus) => {
    if (status === 'active') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-black">
          <CheckCircle2 className="w-3 h-3" />
          <span>ACTIVE</span>
        </span>
      );
    }
    if (status === 'paused') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200 text-[10px] font-black">
          <PauseCircle className="w-3 h-3" />
          <span>PAUSED</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 text-[10px] font-black">
        <AlertTriangle className="w-3 h-3" />
        <span>EXPIRED</span>
      </span>
    );
  };

  const getAreaName = (id: string) => villages.find((v) => v.id === id)?.name || id;
  const getRoleLabel = (role: UserRole) => ROLE_OPTIONS.find((r) => r.value === role)?.label || role;

  const needsRoles = form.targetAudience === 'roles' || form.targetAudience === 'roles_and_areas';
  const needsAreas = form.targetAudience === 'areas' || form.targetAudience === 'roles_and_areas';

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-6 border border-slate-200/90 shadow-card space-y-4 sm:space-y-5 min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-sm">
            <BadgePercent className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-xl font-black text-slate-900 tracking-tight">
              Special Offers &amp; Discounts
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Create and broadcast targeted promotional offers to all users, specific roles, or selected areas.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void fetchOffers()}
            className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
            title="Refresh offers"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black inline-flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span>Create Offer</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
          <span className="text-lg font-black text-slate-900 block tabular-nums">{summary.total}</span>
          <span className="text-[10px] font-bold uppercase text-slate-500">Total Campaigns</span>
        </div>
        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
          <span className="text-lg font-black text-emerald-800 block tabular-nums">{summary.active}</span>
          <span className="text-[10px] font-bold uppercase text-emerald-700">Live Active</span>
        </div>
        <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
          <span className="text-lg font-black text-amber-900 block tabular-nums">{summary.paused}</span>
          <span className="text-[10px] font-bold uppercase text-amber-800">Paused</span>
        </div>
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200">
          <span className="text-lg font-black text-rose-800 block tabular-nums">{summary.expired}</span>
          <span className="text-[10px] font-bold uppercase text-rose-700">Expired</span>
        </div>
      </div>

      {/* Offers List */}
      {loading && offers.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-primary" />
          Loading special offers...
        </div>
      ) : offers.length === 0 ? (
        <div className="py-10 text-center rounded-2xl border border-dashed border-slate-200 space-y-2">
          <Megaphone className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-600">No promotional offers created yet</p>
          <p className="text-xs text-slate-500">
            Click &quot;Create Offer&quot; to broadcast a discount dynamically to targeted accounts.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-3 min-w-0"
            >
              <div className="space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-rose-600 to-orange-500 text-white text-[11px] font-black shadow-2xs">
                    {offer.discountLabel}
                  </span>
                  {statusBadge(offer.status)}
                </div>

                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900 break-words">{offer.title}</h3>
                  {offer.description && (
                    <p className="text-xs text-slate-600 mt-0.5 break-words">{offer.description}</p>
                  )}
                </div>

                {offer.promoCode && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-dashed border-amber-300 text-amber-950 font-mono text-xs font-black">
                    <Tag className="w-3 h-3 text-amber-600" />
                    <span>{offer.promoCode}</span>
                  </div>
                )}

                {/* Audience Targeting Summary */}
                <div className="space-y-1.5 pt-2 border-t border-slate-200/80 text-[11px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="font-bold text-slate-600">Roles:</span>
                    {offer.targetAudience === 'all' || offer.targetAudience === 'areas' ? (
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-bold">
                        All Users
                      </span>
                    ) : (
                      offer.targetRoles.map((r) => (
                        <span key={r} className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 font-bold">
                          {getRoleLabel(r)}
                        </span>
                      ))
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="font-bold text-slate-600">Areas:</span>
                    {offer.targetAudience === 'all' || offer.targetAudience === 'roles' ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                        All Areas
                      </span>
                    ) : (
                      offer.targetAreaIds.map((id) => (
                        <span key={id} className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                          {getAreaName(id)}
                        </span>
                      ))
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>Expires: {formatCouponDate(offer.expiresAt)}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-200/80">
                <button
                  type="button"
                  onClick={() => openEditModal(offer)}
                  className="flex-1 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold inline-flex items-center justify-center gap-1"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                {offer.status !== 'expired' && (
                  <button
                    type="button"
                    onClick={() => void handleToggleStatus(offer)}
                    className="px-3 py-2 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 text-amber-800 text-xs font-bold inline-flex items-center justify-center gap-1"
                    title={offer.status === 'active' ? 'Pause Offer' : 'Activate Offer'}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{offer.status === 'active' ? 'Pause' : 'Resume'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleDelete(offer)}
                  className="px-3 py-2 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 text-rose-700 text-xs font-bold inline-flex items-center justify-center"
                  title="Delete Offer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/65 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto p-4 sm:p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900">
                {form.id ? 'Edit Special Offer' : 'Create & Broadcast Special Offer'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live Preview */}
            <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-primary to-slate-900 text-white p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                  {form.discountLabel || 'DISCOUNT'}
                </span>
                <span className="text-[10px] font-bold text-white/70 uppercase">Live Preview</span>
              </div>
              <p className="text-sm font-black truncate">{form.title || 'Your Offer Title'}</p>
              <p className="text-[11px] text-white/80 line-clamp-2">
                {form.description || 'Short promotional message shown to targeted accounts.'}
              </p>
              {form.promoCode && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/15 font-mono text-[10px] font-bold">
                  <Copy className="w-2.5 h-2.5" />
                  {form.promoCode.toUpperCase()}
                </span>
              )}
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Offer Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Festival AC Service Sale"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold focus:bg-white focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Explain the discount terms or offer highlight..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-medium focus:bg-white focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Discount Type</label>
                  <CustomSelect
                    compact
                    value={form.discountType}
                    onChange={(v) => setForm((p) => ({ ...p, discountType: v as SpecialOfferDiscountType }))}
                    ariaLabel="Discount Type"
                    options={[
                      { value: 'percentage', label: 'Percentage Off' },
                      { value: 'flat', label: 'Flat Amount Off' },
                      { value: 'custom', label: 'Custom Perk' },
                    ]}
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Discount Badge *</label>
                  <input
                    type="text"
                    required
                    value={form.discountLabel}
                    onChange={(e) => setForm((p) => ({ ...p, discountLabel: e.target.value }))}
                    placeholder="20% OFF"
                    maxLength={40}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-black focus:bg-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Promo Code (Optional)</label>
                  <input
                    type="text"
                    value={form.promoCode}
                    onChange={(e) => setForm((p) => ({ ...p, promoCode: e.target.value.toUpperCase() }))}
                    placeholder="SAVE20"
                    maxLength={32}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono uppercase font-black focus:bg-white focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Target Audience *</label>
                <CustomSelect
                  value={form.targetAudience}
                  onChange={(v) => setForm((p) => ({ ...p, targetAudience: v as SpecialOfferAudience }))}
                  ariaLabel="Target Audience"
                  options={[
                    { value: 'all', label: 'All Users (All Roles & All Areas)' },
                    { value: 'roles', label: 'Specific User Roles' },
                    { value: 'areas', label: 'Selected Geographical Areas' },
                    { value: 'roles_and_areas', label: 'Specific Roles + Selected Areas' },
                  ]}
                />
              </div>

              {needsRoles && (
                <div className="space-y-1.5">
                  <span className="font-bold text-slate-700 block">Select Target Roles *</span>
                  <div className="flex flex-wrap gap-1.5">
                    {ROLE_OPTIONS.map((opt) => {
                      const active = form.targetRoles.includes(opt.value);
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => toggleRole(opt.value)}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                            active
                              ? 'bg-slate-900 text-amber-300 border-slate-900'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {needsAreas && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-700">Select Geographical Areas *</span>
                    <div className="flex items-center gap-2 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, targetAreaIds: villages.map((v) => v.id) }))}
                        className="text-primary hover:underline"
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, targetAreaIds: [] }))}
                        className="text-slate-500 hover:underline"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {villages.map((v) => {
                      const active = form.targetAreaIds.includes(v.id);
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => toggleArea(v.id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                            active
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {v.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Valid Until *</label>
                  <input
                    type="datetime-local"
                    required
                    value={form.expiresAt}
                    onChange={(e) => setForm((p) => ({ ...p, expiresAt: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold focus:bg-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Initial Status</label>
                  <CustomSelect
                    compact
                    value={form.status}
                    onChange={(v) => setForm((p) => ({ ...p, status: v as 'active' | 'paused' }))}
                    ariaLabel="Offer Status"
                    options={[
                      { value: 'active', label: 'Active (Broadcast Immediately)' },
                      { value: 'paused', label: 'Paused (Save Draft)' },
                    ]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Button Label</label>
                  <input
                    type="text"
                    value={form.ctaLabel}
                    onChange={(e) => setForm((p) => ({ ...p, ctaLabel: e.target.value }))}
                    placeholder="Explore Offer"
                    maxLength={40}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold focus:bg-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Button Link</label>
                  <input
                    type="text"
                    value={form.ctaUrl}
                    onChange={(e) => setForm((p) => ({ ...p, ctaUrl: e.target.value }))}
                    placeholder="/services"
                    maxLength={200}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold focus:bg-white focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-black inline-flex items-center gap-2"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{form.id ? 'Save Changes' : 'Broadcast Offer'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
