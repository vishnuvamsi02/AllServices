'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Gift,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Store,
  MapPin,
  Upload,
  Loader2,
  X,
  RefreshCw,
  TicketCheck,
  Check,
  Power,
} from 'lucide-react';
import type { RewardCouponStatus, RewardDefinition } from '@/data/types';
import { CustomSelect } from '@/components/common/CustomSelect';
import { compressImageToDataUrl } from '@/utils/compressImage';
import { formatCouponDate } from '@/utils/couponDisplay';
import { useMarketplace } from '@/context/MarketplaceContext';

interface PartnerOption {
  id: string;
  name: string;
  type: 'provider' | 'business';
  category: string;
  location: string;
  phone: string;
}

interface CouponHistoryItem {
  code: string;
  claimId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  rewardId: string;
  rewardName: string;
  pointsDeducted?: number;
  assignedProviderId?: string | null;
  assignedProviderName?: string | null;
  assignedProviderType?: 'provider' | 'business' | null;
  storeName: string;
  redemptionLocation: string;
  status: RewardCouponStatus;
  generatedAt: string;
  expiresAt: string;
  redeemedAt?: string | null;
  redeemedByName?: string | null;
}

interface RewardFormState {
  id?: string;
  name: string;
  description: string;
  imageUrl: string;
  requiredPoints: number;
  validityDays: number;
  inventoryCount: number;
  active: boolean;
  oneTimePerCustomer: boolean;
  assignedProviderId: string;
  storeName: string;
  redemptionLocation: string;
  redemptionInstructions: string;
}

const EMPTY_FORM: RewardFormState = {
  name: '',
  description: '',
  imageUrl: '',
  requiredPoints: 10,
  validityDays: 7,
  inventoryCount: 50,
  active: true,
  oneTimePerCustomer: false,
  assignedProviderId: '',
  storeName: '',
  redemptionLocation: '',
  redemptionInstructions: '',
};

export const AdminRewardManagementPanel: React.FC = () => {
  const { showToast, updateRewardDefinition } = useMarketplace();
  const [subTab, setSubTab] = useState<'catalog' | 'coupons'>('catalog');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [rewards, setRewards] = useState<RewardDefinition[]>([]);
  const [partners, setPartners] = useState<PartnerOption[]>([]);
  const [coupons, setCoupons] = useState<CouponHistoryItem[]>([]);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<RewardFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  // Coupon history filters
  const [statusFilter, setStatusFilter] = useState<'ALL' | RewardCouponStatus>('ALL');
  const [providerFilter, setProviderFilter] = useState<string>('ALL');
  const [customerFilter, setCustomerFilter] = useState<string>('ALL');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== 'ALL') qs.set('status', statusFilter);
      if (providerFilter !== 'ALL') qs.set('providerId', providerFilter);
      if (customerFilter !== 'ALL') qs.set('customerId', customerFilter);

      const res = await fetch(`/api/rewards?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        if (Array.isArray(data.definitions)) setRewards(data.definitions);
        if (Array.isArray(data.partners)) setPartners(data.partners);
        if (Array.isArray(data.coupons)) setCoupons(data.coupons);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, providerFilter, customerFilter]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const openCreateModal = () => {
    setFormError(null);
    setForm({ ...EMPTY_FORM });
    setModalOpen(true);
  };

  const openEditModal = (r: RewardDefinition) => {
    setFormError(null);
    setForm({
      id: r.id,
      name: r.name,
      description: r.description || '',
      imageUrl: r.imageUrl || '',
      requiredPoints: r.requiredPoints || 10,
      validityDays: r.validityDays || 7,
      inventoryCount: typeof r.inventoryCount === 'number' ? r.inventoryCount : 50,
      active: r.active !== false,
      oneTimePerCustomer: Boolean(r.oneTimePerCustomer),
      assignedProviderId: r.assignedProviderId || '',
      storeName: r.storeName || r.assignedProviderName || '',
      redemptionLocation: r.redemptionLocation || '',
      redemptionInstructions: r.redemptionInstructions || '',
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file (PNG, JPG, or WebP).');
      return;
    }
    setUploadingImage(true);
    setFormError(null);
    try {
      const compressed = await compressImageToDataUrl(file, {
        maxDimension: 900,
        maxBytes: 180_000,
        quality: 0.8,
      });
      setForm((prev) => ({ ...prev, imageUrl: compressed.dataUrl }));
    } catch {
      setFormError('Could not process the uploaded image. Please try another file.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handlePartnerChange = (partnerId: string) => {
    const partner = partners.find((p) => p.id === partnerId);
    setForm((prev) => ({
      ...prev,
      assignedProviderId: partnerId,
      storeName: partner ? partner.name : prev.storeName,
      redemptionLocation: partner ? partner.location : prev.redemptionLocation,
    }));
  };

  const handleSaveReward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError('Reward name is required.');
      return;
    }
    if (!form.assignedProviderId) {
      setFormError('Please select an authorized Redemption Provider / Business.');
      return;
    }
    if (form.requiredPoints < 1) {
      setFormError('Required loyalty points must be at least 1.');
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const partner = partners.find((p) => p.id === form.assignedProviderId);
      const isEdit = Boolean(form.id);
      const res = await fetch('/api/rewards', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: isEdit ? 'update_reward' : 'create_reward',
          rewardId: form.id,
          name: form.name.trim(),
          description: form.description.trim(),
          imageUrl: form.imageUrl.trim() || undefined,
          requiredPoints: Number(form.requiredPoints),
          validityDays: Number(form.validityDays),
          inventoryCount: Number(form.inventoryCount),
          active: form.active,
          oneTimePerCustomer: form.oneTimePerCustomer,
          assignedProviderId: form.assignedProviderId,
          assignedProviderName: partner?.name || form.storeName,
          assignedProviderType: partner?.type || 'provider',
          storeName: form.storeName.trim() || partner?.name,
          redemptionLocation: form.redemptionLocation.trim() || partner?.location,
          redemptionInstructions: form.redemptionInstructions.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data?.error || 'Could not save reward.');
        return;
      }

      if (Array.isArray(data.definitions)) setRewards(data.definitions);
      if (isEdit && form.id && data.definition) {
        updateRewardDefinition(form.id, data.definition);
      }

      showToast(
        'success',
        isEdit ? 'Reward Updated' : 'Reward Created',
        `"${form.name.trim()}" is assigned to ${partner?.name || form.storeName} for redemption.`
      );
      setModalOpen(false);
    } catch {
      setFormError('Network error while saving reward.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (r: RewardDefinition) => {
    try {
      const res = await fetch('/api/rewards', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'toggle_reward', rewardId: r.id, active: !r.active }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast('error', 'Update Failed', data?.error || 'Could not toggle reward status.');
        return;
      }
      if (Array.isArray(data.definitions)) setRewards(data.definitions);
      updateRewardDefinition(r.id, { active: !r.active });
      showToast('info', 'Reward Status Updated', `"${r.name}" is now ${!r.active ? 'Active' : 'Inactive'}.`);
    } catch {
      showToast('error', 'Network Error', 'Unable to update reward status.');
    }
  };

  const handleDeleteReward = async (r: RewardDefinition) => {
    try {
      const res = await fetch(`/api/rewards?rewardId=${encodeURIComponent(r.id)}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast('error', 'Delete Failed', data?.error || 'Could not delete reward.');
        return;
      }
      if (Array.isArray(data.definitions)) setRewards(data.definitions);
      showToast(
        'info',
        data.deactivatedInsteadOfDeleted ? 'Reward Deactivated' : 'Reward Deleted',
        data.deactivatedInsteadOfDeleted
          ? `"${r.name}" has existing coupon history, so it was deactivated to preserve records.`
          : `"${r.name}" removed from catalog.`
      );
    } catch {
      showToast('error', 'Network Error', 'Unable to delete reward.');
    }
  };

  const uniqueCustomers = Array.from(
    new Map(coupons.map((c) => [c.customerId, c.customerName])).entries()
  );

  const couponStatusBadge = (status: RewardCouponStatus) => {
    if (status === 'ACTIVE') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
          <CheckCircle2 className="w-3 h-3" />
          <span>ACTIVE</span>
        </span>
      );
    }
    if (status === 'REDEEMED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-white text-[10px] font-black">
          <Check className="w-3 h-3" />
          <span>REDEEMED</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-black">
        <AlertTriangle className="w-3 h-3" />
        <span>EXPIRED</span>
      </span>
    );
  };

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-6 border border-slate-200/90 shadow-card space-y-4 sm:space-y-5 min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
            <Gift className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-xl font-black text-slate-900 tracking-tight">
              Reward Management
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Create rewards, assign the specific authorized provider/business, and monitor every issued coupon.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void fetchData()}
            className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black inline-flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span>Create Reward</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-2xl w-full sm:w-fit">
        <button
          type="button"
          onClick={() => setSubTab('catalog')}
          className={`px-4 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 transition-all ${
            subTab === 'catalog' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Gift className="w-3.5 h-3.5" />
          <span>Rewards Catalog ({rewards.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('coupons')}
          className={`px-4 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 transition-all ${
            subTab === 'coupons' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <TicketCheck className="w-3.5 h-3.5" />
          <span>Reward Coupon History ({coupons.length})</span>
        </button>
      </div>

      {/* SUBTAB 1: REWARDS CATALOG */}
      {subTab === 'catalog' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {loading && rewards.length === 0 ? (
            <div className="col-span-full py-10 text-center text-xs text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-primary" />
              Loading rewards...
            </div>
          ) : rewards.length === 0 ? (
            <div className="col-span-full py-10 text-center text-xs text-slate-500">
              No rewards configured yet. Click &quot;Create Reward&quot; to add one.
            </div>
          ) : (
            rewards.map((r) => (
              <div
                key={r.id}
                className="rounded-3xl border border-slate-200 bg-slate-50/60 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/9] bg-slate-200 overflow-hidden">
                    {r.imageUrl ? (
                      <img src={r.imageUrl} alt={r.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-100 to-orange-100 text-amber-700">
                        <Gift className="w-10 h-10" />
                      </div>
                    )}
                    <span
                      className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-black shadow-xs ${
                        r.active ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                      }`}
                    >
                      {r.active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                    <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-slate-900/85 text-amber-300 text-[10px] font-black">
                      {r.requiredPoints || 10} Points
                    </span>
                  </div>

                  <div className="p-4 space-y-2 text-xs">
                    <h3 className="text-sm font-black text-slate-900 leading-snug">{r.name}</h3>
                    <p className="text-slate-600 line-clamp-2">{r.description}</p>

                    <div className="p-2.5 rounded-xl bg-white border border-slate-200/80 space-y-1">
                      <div className="flex items-center gap-1.5 text-slate-800 font-bold">
                        <Store className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">
                          {r.assignedProviderName || r.storeName || 'Unassigned (Not Claimable)'}
                        </span>
                      </div>
                      {r.redemptionLocation && (
                        <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                          <MapPin className="w-3 h-3 text-primary shrink-0" />
                          <span className="truncate">{r.redemptionLocation}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 pt-1">
                      <span>Validity: {r.validityDays || 7} days</span>
                      <span>Stock: {r.inventoryCount}</span>
                    </div>
                  </div>
                </div>

                <div className="p-3 pt-0 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(r)}
                    className="flex-1 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold inline-flex items-center justify-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleToggleActive(r)}
                    className="px-3 py-2 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 text-amber-800 text-xs font-bold inline-flex items-center justify-center"
                    title={r.active ? 'Deactivate' : 'Activate'}
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteReward(r)}
                    className="px-3 py-2 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 text-rose-700 text-xs font-bold inline-flex items-center justify-center"
                    title="Delete / Deactivate"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SUBTAB 2: REWARD COUPON HISTORY */}
      {subTab === 'coupons' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <CustomSelect
              compact
              value={statusFilter}
              onChange={(v) => setStatusFilter(v as 'ALL' | RewardCouponStatus)}
              ariaLabel="Filter coupons by status"
              options={[
                { value: 'ALL', label: 'Status: All Coupons' },
                { value: 'ACTIVE', label: 'Status: Active' },
                { value: 'REDEEMED', label: 'Status: Redeemed' },
                { value: 'EXPIRED', label: 'Status: Expired' },
              ]}
            />
            <CustomSelect
              compact
              value={providerFilter}
              onChange={setProviderFilter}
              ariaLabel="Filter coupons by provider"
              options={[
                { value: 'ALL', label: 'All Providers / Businesses' },
                ...partners.map((p) => ({ value: p.id, label: `${p.name} (${p.type})` })),
              ]}
            />
            <CustomSelect
              compact
              value={customerFilter}
              onChange={setCustomerFilter}
              ariaLabel="Filter coupons by customer"
              options={[
                { value: 'ALL', label: 'All Customers' },
                ...uniqueCustomers.map(([cid, cname]) => ({ value: cid, label: cname })),
              ]}
            />
          </div>

          {/* Summary KPI strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-lg font-black text-slate-900 block">{coupons.length}</span>
              <span className="text-[10px] font-bold uppercase text-slate-500">Total Issued</span>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
              <span className="text-lg font-black text-emerald-800 block">
                {coupons.filter((c) => c.status === 'ACTIVE').length}
              </span>
              <span className="text-[10px] font-bold uppercase text-emerald-700">Active</span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900 text-white">
              <span className="text-lg font-black block">
                {coupons.filter((c) => c.status === 'REDEEMED').length}
              </span>
              <span className="text-[10px] font-bold uppercase text-slate-300">Redeemed</span>
            </div>
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200">
              <span className="text-lg font-black text-rose-800 block">
                {coupons.filter((c) => c.status === 'EXPIRED').length}
              </span>
              <span className="text-[10px] font-bold uppercase text-rose-700">Expired</span>
            </div>
          </div>

          {coupons.length === 0 ? (
            <div className="py-10 text-center rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500">
              No reward coupons match the current filters.
            </div>
          ) : (
            <>
              {/* Mobile Stacked Cards (Zero Horizontal Scroll) */}
              <div className="md:hidden space-y-2.5">
                {coupons.map((c) => (
                  <div
                    key={c.code}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-black text-slate-900 block break-words">{c.customerName}</span>
                        <span className="text-[11px] text-slate-500 break-all">{c.customerPhone}</span>
                      </div>
                      <div className="shrink-0">{couponStatusBadge(c.status)}</div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-200/70">
                      <span className="font-bold text-slate-800 break-words">{c.rewardName}</span>
                      <span className="font-mono font-black text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-[11px]">
                        {c.code}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-600 space-y-1">
                      <p className="break-words">
                        <span className="font-bold text-slate-500">Partner: </span>
                        {c.assignedProviderName || c.storeName}
                      </p>
                      <p className="break-words">
                        <span className="font-bold text-slate-500">Generated: </span>
                        {formatCouponDate(c.generatedAt)}
                      </p>
                      <p className="break-words">
                        <span className="font-bold text-slate-500">Expires: </span>
                        {formatCouponDate(c.expiresAt)}
                      </p>
                      {c.redeemedAt && (
                        <p className="break-words text-emerald-700 font-semibold">
                          Redeemed: {formatCouponDate(c.redeemedAt)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left text-xs min-w-[780px]">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-black tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-3.5">Customer</th>
                      <th className="py-3 px-3.5">Reward</th>
                      <th className="py-3 px-3.5">Coupon Code</th>
                      <th className="py-3 px-3.5">Assigned Provider / Business</th>
                      <th className="py-3 px-3.5">Generated</th>
                      <th className="py-3 px-3.5">Expires</th>
                      <th className="py-3 px-3.5">Redeemed</th>
                      <th className="py-3 px-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {coupons.map((c) => (
                      <tr key={c.code} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3.5">
                          <span className="font-bold text-slate-900 block">{c.customerName}</span>
                          <span className="text-[10px] text-slate-500">{c.customerPhone}</span>
                        </td>
                        <td className="py-3 px-3.5 font-bold text-slate-800">{c.rewardName}</td>
                        <td className="py-3 px-3.5">
                          <span className="font-mono font-black text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                            {c.code}
                          </span>
                        </td>
                        <td className="py-3 px-3.5">
                          <span className="font-semibold text-slate-800 block">
                            {c.assignedProviderName || c.storeName}
                          </span>
                          <span className="text-[10px] text-slate-500 truncate max-w-[180px] block">
                            {c.redemptionLocation}
                          </span>
                        </td>
                        <td className="py-3 px-3.5 text-slate-600">{formatCouponDate(c.generatedAt)}</td>
                        <td className="py-3 px-3.5 text-slate-600">{formatCouponDate(c.expiresAt)}</td>
                        <td className="py-3 px-3.5 text-slate-600">
                          {c.redeemedAt ? formatCouponDate(c.redeemedAt) : '—'}
                        </td>
                        <td className="py-3 px-3.5">{couponStatusBadge(c.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* CREATE / EDIT REWARD MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900">
                {form.id ? 'Edit Reward & Assigned Provider' : 'Create New Reward'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveReward} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Reward Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Free Coffee"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold focus:bg-white focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description *</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Short description of what the customer receives..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-medium focus:bg-white focus:outline-none focus:border-primary"
                />
              </div>

              {/* Select Redemption Provider/Business */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Select Redemption Provider/Business *
                </label>
                <CustomSelect
                  value={form.assignedProviderId}
                  onChange={handlePartnerChange}
                  ariaLabel="Select Redemption Provider or Business"
                  placeholder="Choose authorized provider/business..."
                  options={partners.map((p) => ({
                    value: p.id,
                    label: `${p.name} (${p.type === 'business' ? 'Business' : 'Provider'})`,
                  }))}
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Only this selected provider/business will be authorized to verify and redeem coupons issued for this reward. Existing coupons keep their original assignment.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Required Points *</label>
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    required
                    value={form.requiredPoints}
                    onChange={(e) => setForm((p) => ({ ...p, requiredPoints: Number(e.target.value) }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-black focus:bg-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Validity (Days) *</label>
                  <input
                    type="number"
                    min={1}
                    max={365}
                    required
                    value={form.validityDays}
                    onChange={(e) => setForm((p) => ({ ...p, validityDays: Number(e.target.value) }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-black focus:bg-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Stock / Limit *</label>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    required
                    value={form.inventoryCount}
                    onChange={(e) => setForm((p) => ({ ...p, inventoryCount: Number(e.target.value) }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-black focus:bg-white focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Store / Counter Name</label>
                  <input
                    type="text"
                    value={form.storeName}
                    onChange={(e) => setForm((p) => ({ ...p, storeName: e.target.value }))}
                    placeholder="Auto-filled from partner"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-medium focus:bg-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Redemption Location</label>
                  <input
                    type="text"
                    value={form.redemptionLocation}
                    onChange={(e) => setForm((p) => ({ ...p, redemptionLocation: e.target.value }))}
                    placeholder="Branch / address"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-medium focus:bg-white focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Image Upload (compressed automatically) */}
              <div className="space-y-2">
                <label className="font-bold text-slate-700 block">Reward Image</label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold">
                    {uploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    <span>{uploadingImage ? 'Compressing...' : 'Upload Image'}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                  {form.imageUrl && (
                    <div className="relative w-20 h-12 rounded-lg overflow-hidden border border-slate-200">
                      <img src={form.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, imageUrl: '' }))}
                        className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="inline-flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))}
                    className="w-4 h-4 rounded border-slate-300 text-emerald-600"
                  />
                  <span>Active &amp; Claimable</span>
                </label>

                <label className="inline-flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.oneTimePerCustomer}
                    onChange={(e) => setForm((p) => ({ ...p, oneTimePerCustomer: e.target.checked }))}
                    className="w-4 h-4 rounded border-slate-300 text-primary"
                  />
                  <span>One-time per customer</span>
                </label>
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
                  <span>{form.id ? 'Save Changes' : 'Create Reward'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
