'use client';

import React, { useEffect, useState } from 'react';
import {
  Megaphone,
  Plus,
  Edit3,
  Trash2,
  Eye,
  Power,
  Calendar,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Image as ImageIcon,
  ShieldCheck,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { AppCard, AppCardChip } from '@/components/common/AppCard';
import { SmartImage } from '@/components/common/SmartImage';
import { compressImageToDataUrl } from '@/utils/compressImage';
import { MOCK_VILLAGES } from '@/data/mockData';
import type { ManagedPromoAd } from '@/lib/db/promoAds';

interface AdminAdsManagerProps {
  adminRole: 'super_admin' | 'village_admin';
  assignedVillageId?: string;
}

const TARGET_ROLE_OPTIONS = [
  { id: 'guest', label: 'Guests' },
  { id: 'customer', label: 'Customers' },
  { id: 'provider', label: 'Providers' },
  { id: 'business', label: 'Businesses' },
  { id: 'property_owner', label: 'Property Owners' },
];

export const AdminAdsManager: React.FC<AdminAdsManagerProps> = ({
  adminRole,
  assignedVillageId = 'v_kaza',
}) => {
  const isSuper = adminRole === 'super_admin';
  const assignedVillage = MOCK_VILLAGES.find((v) => v.id === assignedVillageId) || MOCK_VILLAGES[0];

  const [ads, setAds] = useState<ManagedPromoAd[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const emptyForm = {
    adType: 'poster' as 'poster' | 'offer',
    tagEn: 'FEATURED POSTER',
    titleEn: '',
    subtitleEn: '',
    locationEn: isSuper ? 'All Hubs' : assignedVillage.name,
    phone: '9848000000',
    posterImageUrl: '',
    externalLink: '',
    startDate: '',
    endDate: '',
    isActive: true,
    targetRoles: ['guest', 'customer', 'provider', 'business', 'property_owner'],
    targetVillageIds: isSuper ? ['all'] : [assignedVillageId],
  };

  const [form, setForm] = useState(emptyForm);

  const loadAds = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/promo-ads?manage=true', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && Array.isArray(data.items)) {
        setAds(data.items);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAds();
  }, []);

  const notifyCarouselSync = () => {
    window.dispatchEvent(new CustomEvent('a2z:promo-ads-updated'));
  };

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFeedback({ type: 'error', text: 'Only image files are allowed.' });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setFeedback({ type: 'error', text: 'Please choose a poster image under 10 MB.' });
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file, {
        maxDimension: 1280,
        maxBytes: 240_000,
        quality: 0.82,
      });
      setForm((prev) => ({ ...prev, posterImageUrl: compressed.dataUrl }));
    } catch {
      setFeedback({ type: 'error', text: 'Failed to process the selected image.' });
    }
  };

  const toggleRoleTarget = (roleId: string) => {
    setForm((prev) => {
      const exists = prev.targetRoles.includes(roleId);
      const next = exists ? prev.targetRoles.filter((r) => r !== roleId) : [...prev.targetRoles, roleId];
      return { ...prev, targetRoles: next.length > 0 ? next : ['customer'] };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      ...(editingId ? { id: editingId } : {}),
      adType: form.adType,
      tagEn: form.tagEn,
      titleEn: form.titleEn,
      subtitleEn: form.subtitleEn,
      locationEn: form.locationEn,
      phone: form.phone,
      posterImageUrl: form.posterImageUrl || undefined,
      externalLink: form.externalLink || undefined,
      startDate: form.startDate ? new Date(form.startDate).toISOString() : undefined,
      endDate: form.endDate ? new Date(form.endDate).toISOString() : undefined,
      isActive: form.isActive,
      targetRoles: form.targetRoles,
      targetVillageIds: isSuper ? form.targetVillageIds : [assignedVillageId],
    };

    try {
      const res = await fetch('/api/promo-ads', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not save advertisement.' });
        return;
      }

      if (editingId) {
        setAds((prev) => prev.map((a) => (a.id === editingId ? data.ad : a)));
        setFeedback({ type: 'success', text: `Updated "${data.ad.titleEn}" across target user feeds.` });
      } else {
        setAds((prev) => [data.ad, ...prev]);
        setFeedback({ type: 'success', text: `Published "${data.ad.titleEn}" to target user feeds.` });
      }

      setEditingId(null);
      setForm(emptyForm);
      setShowPreview(false);
      notifyCarouselSync();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while saving advertisement.' });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (ad: ManagedPromoAd) => {
    setEditingId(ad.id);
    setForm({
      adType: ad.adType,
      tagEn: ad.tagEn,
      titleEn: ad.titleEn,
      subtitleEn: ad.subtitleEn,
      locationEn: ad.locationEn,
      phone: ad.phone || '9848000000',
      posterImageUrl: ad.posterImageUrl || '',
      externalLink: ad.externalLink || '',
      startDate: ad.startDate ? ad.startDate.slice(0, 10) : '',
      endDate: ad.endDate ? ad.endDate.slice(0, 10) : '',
      isActive: ad.isActive,
      targetRoles: ad.targetRoles || ['customer'],
      targetVillageIds: ad.targetVillageIds || ['all'],
    });
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleActive = async (ad: ManagedPromoAd) => {
    try {
      const res = await fetch('/api/promo-ads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: ad.id, isActive: !ad.isActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Permission denied.' });
        return;
      }
      setAds((prev) => prev.map((a) => (a.id === ad.id ? data.ad : a)));
      setFeedback({
        type: 'success',
        text: `Advertisement "${ad.titleEn}" ${data.ad.isActive ? 'activated' : 'deactivated'}.`,
      });
      notifyCarouselSync();
    } catch {
      setFeedback({ type: 'error', text: 'Failed to update advertisement status.' });
    }
  };

  const handleDelete = async (ad: ManagedPromoAd) => {
    try {
      const res = await fetch(`/api/promo-ads?id=${encodeURIComponent(ad.id)}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not delete advertisement.' });
        return;
      }
      setAds((prev) => prev.filter((a) => a.id !== ad.id));
      setFeedback({ type: 'success', text: `Deleted "${ad.titleEn}".` });
      notifyCarouselSync();
    } catch {
      setFeedback({ type: 'error', text: 'Failed to delete advertisement.' });
    }
  };

  const getScheduleBadge = (ad: ManagedPromoAd) => {
    if (!ad.isActive) return { label: 'Inactive', cls: 'bg-rose-50 text-rose-700 border-rose-200' };
    const now = Date.now();
    if (ad.startDate && new Date(ad.startDate).getTime() > now) {
      return { label: 'Scheduled', cls: 'bg-amber-50 text-amber-800 border-amber-200' };
    }
    if (ad.endDate && new Date(ad.endDate).getTime() < now) {
      return { label: 'Expired', cls: 'bg-slate-100 text-slate-600 border-slate-200' };
    }
    return { label: 'Live', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  };

  return (
    <div className="space-y-6">
      {/* Create / Edit Advertisement Card */}
      <AppCard>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-amber-200/60">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300/80 flex items-center justify-center shrink-0">
                <Megaphone className="w-6 h-6 text-amber-700" />
              </div>
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider border border-amber-200">
                  {isSuper ? 'Global Ad Control' : `${assignedVillage.name} Hub Scope`}
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-1">
                  {editingId ? 'Edit Poster / Advertisement' : 'Poster / Advertisement Management'}
                </h3>
                <p className="text-xs text-slate-500">
                  {isSuper
                    ? 'Create, edit, schedule, and control advertisements across all user roles and areas.'
                    : `Create and manage advertisements visible to users in ${assignedVillage.name}.`}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0F172A] text-amber-300 text-[10px] font-black uppercase">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              {isSuper ? 'Super Admin' : 'Local Admin'}
            </span>
          </div>

          {feedback && (
            <div
              className={`px-4 py-3 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-white rounded-2xl p-4 border border-amber-200/70">
            <div>
              <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1">Format *</label>
              <select
                value={form.adType}
                onChange={(e) => setForm({ ...form, adType: e.target.value as 'poster' | 'offer' })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800 outline-none focus:border-primary"
              >
                <option value="poster">Visual Poster</option>
                <option value="offer">Promotional Offer</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1">Badge Tag *</label>
              <input
                required
                type="text"
                value={form.tagEn}
                onChange={(e) => setForm({ ...form, tagEn: e.target.value })}
                placeholder="e.g. FESTIVE OFFER"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1">Advertisement Title *</label>
              <input
                required
                type="text"
                value={form.titleEn}
                onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                placeholder="e.g. Monsoon AC & Bike Care Camp"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium outline-none focus:border-primary"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1">Description / Offer Details *</label>
              <input
                required
                type="text"
                value={form.subtitleEn}
                onChange={(e) => setForm({ ...form, subtitleEn: e.target.value })}
                placeholder="Clear promotional message shown on user feeds"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1">Contact Phone *</label>
              <input
                required
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="10-digit phone"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1">External Link (Optional)</label>
              <input
                type="url"
                value={form.externalLink}
                onChange={(e) => setForm({ ...form, externalLink: e.target.value })}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1">Start Date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1">End Date</label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium outline-none focus:border-primary"
              />
            </div>

            {/* Poster Creative Image Upload / URL */}
            <div className="sm:col-span-2 lg:col-span-3 space-y-2 pt-2 border-t border-slate-100">
              <label className="text-[11px] font-extrabold text-slate-700 uppercase flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-primary" />
                <span>Poster Creative (Upload Image or Paste HTTPS URL)</span>
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={form.posterImageUrl}
                  onChange={(e) => setForm({ ...form, posterImageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/... or upload below"
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium outline-none focus:border-primary"
                />
                <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black cursor-pointer shrink-0">
                  <Upload className="w-4 h-4" />
                  <span>Upload Creative</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleImageFile} className="hidden" />
                </label>
              </div>
            </div>

            {/* Target Visibility Controls */}
            <div className="sm:col-span-2 lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <span className="text-[11px] font-extrabold text-slate-700 uppercase block mb-2">
                  Target User Logins
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {TARGET_ROLE_OPTIONS.map((opt) => {
                    const active = form.targetRoles.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleRoleTarget(opt.id)}
                        className={`px-3 py-1 rounded-full text-[11px] font-extrabold border transition-colors ${
                          active
                            ? 'bg-[#0F172A] text-amber-300 border-[#0F172A]'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-extrabold text-slate-700 uppercase block mb-2">
                  Target Local Area
                </span>
                {isSuper ? (
                  <select
                    value={form.targetVillageIds[0] || 'all'}
                    onChange={(e) => {
                      const val = e.target.value;
                      const vObj = MOCK_VILLAGES.find((v) => v.id === val);
                      setForm({
                        ...form,
                        targetVillageIds: [val],
                        locationEn: val === 'all' ? 'All Hubs' : vObj?.name || 'All Hubs',
                      });
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 outline-none"
                  >
                    <option value="all">All Areas & Hubs (Global)</option>
                    {MOCK_VILLAGES.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-black text-amber-900">
                    Locked to {assignedVillage.name}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Preview Drawer */}
          {showPreview && (
            <div className="rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#0F766E] text-white p-5 border-2 border-amber-300/40 shadow-lg space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase">
                  {form.tagEn || 'PREVIEW'}
                </span>
                <span className="text-[11px] font-bold text-white/80">{form.locationEn}</span>
              </div>
              {form.posterImageUrl && (
                <SmartImage
                  src={form.posterImageUrl}
                  alt={form.titleEn || 'Preview'}
                  className="w-full h-44 object-cover rounded-2xl border border-white/20"
                />
              )}
              <h4 className="text-lg font-black">{form.titleEn || 'Advertisement Title'}</h4>
              <p className="text-xs text-white/85">{form.subtitleEn || 'Advertisement description preview...'}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="w-4 h-4 rounded accent-primary"
              />
              <span>Publish Immediately (Active)</span>
            </label>

            <div className="flex flex-wrap items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={() => setShowPreview((p) => !p)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-bold"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showPreview ? 'Hide Preview' : 'Preview Ad'}</span>
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                  className="px-4 py-2.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  Cancel Edit
                </button>
              )}

              <button
                type="submit"
                disabled={saving}
                className="btn-shimmer inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-black shadow-md disabled:opacity-60"
              >
                <Plus className="w-4 h-4 text-amber-300" />
                <span>{saving ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Advertisement'}</span>
              </button>
            </div>
          </div>
        </form>
      </AppCard>

      {/* Existing Advertisements Directory */}
      <AppCard>
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-amber-200/60">
            <div>
              <h3 className="text-base font-black text-slate-900">
                Posted Advertisements & Posters ({ads.length})
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Active ads within start/end dates automatically sync to targeted user home feeds.
              </p>
            </div>
            <button
              type="button"
              onClick={loadAds}
              className="p-2 rounded-full bg-white border border-amber-200 text-slate-600 hover:text-primary"
              title="Refresh advertisements"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ads.map((ad) => {
              const badge = getScheduleBadge(ad);
              const canModify =
                isSuper ||
                (ad.createdByRole !== 'super_admin' &&
                  (!ad.createdByVillageId || ad.createdByVillageId === assignedVillageId));
              return (
                <div
                  key={ad.id}
                  className="rounded-2xl bg-white border border-amber-200/80 p-4 flex flex-col justify-between gap-3 shadow-2xs"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${badge.cls}`}>
                        {badge.label}
                      </span>
                      <AppCardChip className="py-0.5 px-2.5 text-[10px]">
                        {ad.createdByRole === 'village_admin' ? 'Local Admin' : 'Super Admin'}
                      </AppCardChip>
                    </div>

                    {ad.posterImageUrl && (
                      <SmartImage
                        src={ad.posterImageUrl}
                        alt={ad.titleEn}
                        className="w-full h-32 object-cover rounded-xl border border-slate-200"
                      />
                    )}

                    <div>
                      <h4 className="text-sm font-black text-slate-900">{ad.titleEn}</h4>
                      <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{ad.subtitleEn}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold text-slate-500">
                      <span>{ad.locationEn}</span>
                      {ad.endDate && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Ends {new Date(ad.endDate).toLocaleDateString('en-IN')}
                        </span>
                      )}
                      {ad.externalLink && (
                        <span className="inline-flex items-center gap-1 text-primary">
                          <ExternalLink className="w-3 h-3" />
                          Link attached
                        </span>
                      )}
                    </div>
                  </div>

                  {canModify ? (
                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(ad)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-black border ${
                          ad.isActive
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        <Power className="w-3 h-3" />
                        <span>{ad.isActive ? 'Deactivate' : 'Activate'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleEdit(ad)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-black bg-slate-100 hover:bg-slate-200 text-slate-800"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(ad)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-black bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 ml-auto"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-slate-100 text-[10px] font-bold text-slate-400">
                      Managed by Super Admin (Read-only)
                    </div>
                  )}
                </div>
              );
            })}
            {!loading && ads.length === 0 && (
              <div className="col-span-full py-8 text-center text-xs font-semibold text-slate-400">
                No advertisements posted yet.
              </div>
            )}
          </div>
        </div>
      </AppCard>
    </div>
  );
};
