'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Megaphone,
  Plus,
  Eye,
  Users,
  IndianRupee,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  RefreshCw,
  Upload,
  Phone,
  Edit3,
  Trash2,
  RotateCcw,
  X,
  ChevronDown,
  Search,
  MapPin,
  Check,
  Home,
  BedDouble,
  FileText,
  Trees,
  Building2,
} from 'lucide-react';
import { AppCard, AppCardChip } from '@/components/common/AppCard';
import { CategoryServiceIcon, getCategoryStyle } from '@/components/common/CategoryServiceIcon';
import { SmartImage } from '@/components/common/SmartImage';
import { compressImageToDataUrl } from '@/utils/compressImage';
import { useAuth } from '@/context/AuthContext';
import { MOCK_CATEGORIES, MOCK_PROPERTY_CATEGORIES, MOCK_VILLAGES } from '@/data/mockData';
import type {
  PaidAdvertisementRecord,
  PaidAdLeadRecord,
  PaidAdLeadStatus,
} from '@/lib/db/paidAds';

interface PromoteBusinessSectionProps {
  role: 'provider' | 'business' | 'property_owner';
  defaultEntityName?: string;
  defaultPhone?: string;
  defaultEmail?: string;
  defaultVillageId?: string;
}

const DEFAULT_POSTER =
  'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=800';

export const PromoteBusinessSection: React.FC<PromoteBusinessSectionProps> = ({
  role,
  defaultEntityName = '',
  defaultPhone = '',
  defaultEmail = '',
  defaultVillageId = 'v_kaza',
}) => {
  const [subTab, setSubTab] = useState<'ads' | 'create' | 'leads'>('ads');
  const [ads, setAds] = useState<PaidAdvertisementRecord[]>([]);
  const [leads, setLeads] = useState<PaidAdLeadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [editingAdId, setEditingAdId] = useState<string | null>(null);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [categoryQuery, setCategoryQuery] = useState('');
  const [hubOpen, setHubOpen] = useState(false);
  const hubRef = useRef<HTMLDivElement>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!hubOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (hubRef.current && !hubRef.current.contains(e.target as Node)) {
        setHubOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [hubOpen]);

  const getPropertyCategoryIcon = (title: string) => {
    const t = title.toLowerCase();
    if (t.includes('pg')) return { Icon: BedDouble, gradient: 'from-purple-500 to-fuchsia-600' };
    if (t.includes('lease')) return { Icon: FileText, gradient: 'from-teal-500 to-emerald-600' };
    if (t.includes('plot') || t.includes('land') || t.includes('agri')) return { Icon: Trees, gradient: 'from-emerald-500 to-green-600' };
    if (t.includes('comm')) return { Icon: Building2, gradient: 'from-amber-500 to-orange-600' };
    return { Icon: Home, gradient: 'from-blue-500 to-indigo-600' };
  };

  const villageMeta = MOCK_VILLAGES.find((v) => v.id === defaultVillageId) || MOCK_VILLAGES[0];
  const categoryList =
    role === 'property_owner'
      ? MOCK_PROPERTY_CATEGORIES.map((p) => p.titleEn)
      : MOCK_CATEGORIES.map((c) => c.name);

  const initialForm = {
    title: '',
    category: categoryList[0] || 'General Services',
    entityName: defaultEntityName,
    shortDescription: '',
    detailedDescription: '',
    contactName: defaultEntityName,
    contactPhone: defaultPhone,
    whatsappNumber: defaultPhone,
    email: defaultEmail,
    posterImageUrl: DEFAULT_POSTER,
    headline: '',
    specialOffers: '',
    promotedItems: '',
    websiteOrSocialLink: '',
    state: 'Andhra Pradesh',
    district: villageMeta?.district || 'Guntur',
    cityTown: villageMeta?.name || 'Kaza',
    areaLocality: villageMeta?.name || 'Main Center',
    villageId: villageMeta?.id || 'v_kaza',
    fullAddress: '',
    targetCustomerCategory: 'Local Residents & Families',
    targetLocation: villageMeta?.name || 'All Nearby Hubs',
    targetServiceCategory: categoryList[0] || 'General Services',
  };

  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (editingAdId) return;
    const nextVillage = MOCK_VILLAGES.find((v) => v.id === defaultVillageId) || MOCK_VILLAGES[0];
    setForm((prev) => ({
      ...prev,
      entityName: defaultEntityName || prev.entityName,
      contactName: defaultEntityName || prev.contactName,
      contactPhone: defaultPhone || prev.contactPhone,
      whatsappNumber: defaultPhone || prev.whatsappNumber,
      email: defaultEmail || prev.email,
      villageId: nextVillage?.id || prev.villageId,
      cityTown: nextVillage?.name || prev.cityTown,
      district: nextVillage?.district || prev.district,
      areaLocality: nextVillage?.name || prev.areaLocality,
      targetLocation: nextVillage?.name || prev.targetLocation,
    }));
  }, [editingAdId, defaultEntityName, defaultPhone, defaultEmail, defaultVillageId]);

  const { role: authRole } = useAuth();
  const canManageAds = ['provider', 'business', 'property_owner', 'village_admin', 'super_admin'].includes(authRole);

  const loadData = async () => {
    if (!canManageAds) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [adsRes, leadsRes] = await Promise.all([
        fetch('/api/paid-ads?scope=mine', { cache: 'no-store' }),
        fetch('/api/paid-ads/leads', { cache: 'no-store' }),
      ]);
      const adsJson = await adsRes.json();
      const leadsJson = await leadsRes.json();
      if (adsRes.ok && Array.isArray(adsJson.items)) setAds(adsJson.items);
      if (leadsRes.ok && Array.isArray(leadsJson.items)) setLeads(leadsJson.items);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [canManageAds]);

  const handlePosterFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFeedback({ type: 'error', text: 'Only image files are supported for posters.' });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setFeedback({ type: 'error', text: 'Poster image must be under 10 MB.' });
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file, {
        maxDimension: 1280,
        maxBytes: 260_000,
        quality: 0.82,
      });
      setForm((prev) => ({ ...prev, posterImageUrl: compressed.dataUrl }));
    } catch {
      setFeedback({ type: 'error', text: 'Could not process the selected poster image.' });
    }
  };

  const handlePayAndPromote = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      if (editingAdId) {
        const res = await fetch('/api/paid-ads', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            adId: editingAdId,
            action: 'edit',
            title: form.title,
            category: form.category,
            entityName: form.entityName,
            shortDescription: form.shortDescription,
            detailedDescription: form.detailedDescription,
            contactName: form.contactName,
            contactPhone: form.contactPhone,
            whatsappNumber: form.whatsappNumber,
            email: form.email,
            posterImageUrl: form.posterImageUrl,
            headline: form.headline,
            specialOffers: form.specialOffers,
            promotedItems: form.promotedItems,
            cityTown: form.cityTown,
            areaLocality: form.areaLocality,
            villageId: form.villageId,
            targetLocation: form.targetLocation,
            targetCustomerCategory: form.targetCustomerCategory,
            targetServiceCategory: form.targetServiceCategory,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setFeedback({ type: 'error', text: data.error || 'Failed to update advertisement.' });
          return;
        }
        setFeedback({
          type: 'success',
          text: 'Advertisement updated and submitted for admin review!',
        });
        setEditingAdId(null);
        setForm(initialForm);
        setSubTab('ads');
        await loadData();
        return;
      }

      const idemKey = `A2Z-AD-${Date.now()}-${Math.floor(1000 + Math.random() * 8999)}`;
      const res = await fetch('/api/paid-ads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          mode: 'pay',
          paymentOutcome: 'succeeded',
          idempotencyKey: idemKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Payment or submission failed.' });
        return;
      }
      setFeedback({
        type: 'success',
        text: '₹499 payment verified! Your advertisement is now Paid – Pending Admin Approval.',
      });
      setForm(initialForm);
      setSubTab('ads');
      await loadData();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while processing ₹499 promotion.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAd = async (adId: string) => {
    if (!window.confirm('Are you sure you want to delete this advertisement?')) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/paid-ads?adId=${encodeURIComponent(adId)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Failed to delete advertisement.' });
        return;
      }
      setAds((prev) => prev.filter((a) => a.id !== adId));
      setFeedback({ type: 'success', text: 'Advertisement deleted successfully.' });
    } catch {
      setFeedback({ type: 'error', text: 'Network error while deleting advertisement.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRenew = async (adId: string) => {
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/paid-ads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adId,
          action: 'renew',
          paymentOutcome: 'succeeded',
          idempotencyKey: `A2Z-REN-${Date.now()}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Renewal failed.' });
        return;
      }
      setFeedback({
        type: 'success',
        text: '₹499 renewal payment verified! Advertisement re-submitted for 30-day approval.',
      });
      await loadData();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while renewing advertisement.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLeadStatusChange = async (leadId: string, leadStatus: PaidAdLeadStatus) => {
    try {
      const res = await fetch('/api/paid-ads/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, leadStatus }),
      });
      if (res.ok) {
        setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, leadStatus } : l)));
      }
    } catch {
      // ignore
    }
  };

  const stats = {
    total: ads.length,
    active: ads.filter((a) => a.advertisementStatus === 'active').length,
    pending: ads.filter((a) => a.advertisementStatus === 'paid_pending_approval').length,
    rejected: ads.filter((a) => a.advertisementStatus === 'rejected').length,
    expired: ads.filter((a) => a.advertisementStatus === 'expired').length,
    totalPaid: ads.filter((a) => a.paymentStatus === 'succeeded').reduce((s, a) => s + a.feeInr, 0),
    impressions: ads.reduce((s, a) => s + a.impressions, 0),
    clicks: ads.reduce((s, a) => s + a.clicks, 0),
    leads: ads.reduce((s, a) => s + a.enquiriesCount, 0),
  };

  return (
    <AppCard className="!overflow-visible">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-200/60">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Megaphone className="w-6 h-6" />
            </div>
            <div>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider border border-amber-200">
                ₹499 / 30 Days • Admin Approved
              </span>
              <h3 className="text-lg font-black text-slate-900 mt-0.5">
                Promote Your Business / Post Advertisement
              </h3>
              <p className="text-xs text-slate-500">
                Reach more Customers & Guests across search and featured promotions and capture direct leads.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingAdId(null);
                setForm(initialForm);
                setSubTab('create');
              }}
              className="btn-shimmer px-4 py-2 rounded-full bg-[#0F172A] text-amber-300 text-xs font-black flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Post an Advertisement</span>
            </button>
            <button
              type="button"
              onClick={loadData}
              className="p-2 rounded-full bg-white border border-amber-200 text-slate-600 hover:text-primary"
              title="Refresh"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Sub-Navigation Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'ads' as const, label: `My Advertisements (${ads.length})`, icon: Megaphone },
            { id: 'create' as const, label: editingAdId ? 'Edit Advertisement' : 'Post an Advertisement (₹499)', icon: Plus },
            { id: 'leads' as const, label: `My Advertisement Leads (${leads.length})`, icon: Users },
          ].map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black border transition-all ${
                  active
                    ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-xs'
                    : 'bg-white text-slate-700 border-amber-200/80 hover:border-amber-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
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

        {/* TAB 1: MY ADVERTISEMENTS */}
        {subTab === 'ads' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {[
                { label: 'Total Ads', val: stats.total },
                { label: 'Active', val: stats.active },
                { label: 'Pending', val: stats.pending },
                { label: 'Rejected', val: stats.rejected },
                { label: 'Expired', val: stats.expired },
                { label: 'Paid (₹)', val: `₹${stats.totalPaid}` },
              ].map((s, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white border border-amber-200/75 p-2.5 text-center shadow-2xs"
                >
                  <span className="text-base font-black text-slate-900 block tabular-nums">{s.val}</span>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">{s.label}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {ads.map((ad) => (
                <div
                  key={ad.id}
                  className="p-4 rounded-2xl border border-amber-200/80 bg-white space-y-3 shadow-2xs"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                      <SmartImage src={ad.posterImageUrl} alt={ad.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase">
                          {ad.advertisementStatus.replace(/_/g, ' ')}
                        </span>
                        <span className="text-[10px] font-bold text-slate-500 uppercase">
                          Pay: {ad.paymentStatus}
                        </span>
                      </div>
                      <h4 className="text-sm font-black text-slate-900 truncate">{ad.title}</h4>
                      <p className="text-[11px] text-slate-500 truncate">{ad.entityName} • {ad.cityTown}</p>
                      {ad.rejectionReason && ad.advertisementStatus === 'rejected' && (
                        <p className="text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-1 rounded-lg">
                          Reason: {ad.rejectionReason}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 rounded-xl p-2 text-[11px]">
                    <div>
                      <span className="font-black text-slate-900 block">{ad.impressions}</span>
                      <span className="text-slate-500">Views</span>
                    </div>
                    <div>
                      <span className="font-black text-slate-900 block">{ad.clicks}</span>
                      <span className="text-slate-500">Clicks</span>
                    </div>
                    <div>
                      <span className="font-black text-emerald-700 block">{ad.enquiriesCount}</span>
                      <span className="text-slate-500">Leads</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-600" />
                      {ad.expiryDate
                        ? `Expires: ${new Date(ad.expiryDate).toLocaleDateString('en-IN')}`
                        : '30 Days starts on approval'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAdId(ad.id);
                          setForm({
                            ...initialForm,
                            title: ad.title,
                            category: ad.category,
                            entityName: ad.entityName,
                            shortDescription: ad.shortDescription,
                            detailedDescription: ad.detailedDescription,
                            contactName: ad.contactName,
                            contactPhone: ad.contactPhone,
                            whatsappNumber: ad.whatsappNumber,
                            email: ad.email,
                            posterImageUrl: ad.posterImageUrl,
                            headline: ad.headline,
                            specialOffers: ad.specialOffers || '',
                            promotedItems: ad.promotedItems,
                            websiteOrSocialLink: ad.websiteOrSocialLink || '',
                            state: ad.state,
                            district: ad.district,
                            cityTown: ad.cityTown,
                            areaLocality: ad.areaLocality,
                            villageId: ad.villageId,
                            fullAddress: ad.fullAddress || '',
                            targetCustomerCategory: ad.targetCustomerCategory,
                            targetLocation: ad.targetLocation,
                            targetServiceCategory: ad.targetServiceCategory,
                          });
                          setSubTab('create');
                        }}
                        className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold inline-flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleDeleteAd(ad.id)}
                        className="px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                      {(ad.advertisementStatus === 'expired' ||
                        ad.advertisementStatus === 'rejected' ||
                        ad.advertisementStatus === 'cancelled') && (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleRenew(ad.id)}
                          className="px-3 py-1 rounded-full bg-[#0F172A] text-amber-300 font-black inline-flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Renew ₹499</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {!loading && ads.length === 0 && (
                <div className="col-span-full py-10 text-center text-xs font-semibold text-slate-400">
                  No paid advertisements posted yet. Click &ldquo;Post an Advertisement&rdquo; to promote for ₹499 / 30 days.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: POST / EDIT ADVERTISEMENT FORM + ₹499 PLAN */}
        {subTab === 'create' && (
          <form onSubmit={handlePayAndPromote} className="space-y-5">
            {/* Basic Info */}
            <div className="bg-white rounded-2xl p-4 border border-amber-200/70 space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                1. Basic Advertisement Information
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Advertisement Title *</label>
                  <input
                    required
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Festival 20% Off Electrical Care"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Category *</label>
                  {(() => {
                    const selSvc = MOCK_CATEGORIES.find((c) => c.name === form.category);
                    const selProp = MOCK_PROPERTY_CATEGORIES.find((p) => p.titleEn === form.category);
                    return (
                      <>
                        <button
                          type="button"
                          onClick={() => setCategoryOpen((o) => !o)}
                          className="w-full px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-[#FFFDF5] to-white border-2 border-amber-200/90 hover:border-amber-400 text-left flex items-center justify-between gap-3 transition-all shadow-2xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {selSvc ? (
                              (() => {
                                const st = getCategoryStyle(selSvc.icon);
                                return (
                                  <>
                                    <span className={`w-9 h-9 rounded-xl ${st.iconGradient} ${st.iconShadow} text-white flex items-center justify-center shrink-0`}>
                                      <CategoryServiceIcon iconName={selSvc.icon} className="w-5 h-5" />
                                    </span>
                                    <span className="text-xs sm:text-sm font-black text-slate-900 truncate">{selSvc.name}</span>
                                  </>
                                );
                              })()
                            ) : selProp ? (
                              (() => {
                                const meta = getPropertyCategoryIcon(selProp.titleEn);
                                const PIcon = meta.Icon;
                                return (
                                  <>
                                    <span className={`w-9 h-9 rounded-xl bg-gradient-to-br ${meta.gradient} text-white flex items-center justify-center shrink-0 shadow-sm`}>
                                      <PIcon className="w-5 h-5" />
                                    </span>
                                    <span className="text-xs sm:text-sm font-black text-slate-900 truncate">{selProp.titleEn}</span>
                                  </>
                                );
                              })()
                            ) : (
                              <span className="text-xs font-bold text-slate-600">{form.category}</span>
                            )}
                          </div>
                          <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${categoryOpen ? 'rotate-180 text-primary' : ''}`} />
                        </button>

                        {categoryOpen && (
                          <div className="mt-2.5 w-full bg-gradient-to-br from-[#FFFDF5] via-white to-slate-50 rounded-2xl shadow-lg border-2 border-amber-200/90 p-3 space-y-2.5">
                            <div className="flex items-center gap-2">
                              <div className="relative flex-1">
                                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                                <input
                                  type="text"
                                  value={categoryQuery}
                                  onChange={(e) => setCategoryQuery(e.target.value)}
                                  placeholder="Search categories..."
                                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-medium outline-none focus:border-primary"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => setCategoryOpen(false)}
                                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
                              >
                                Close
                              </button>
                            </div>
                            <div className="max-h-72 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pr-1">
                              {role === 'property_owner'
                                ? MOCK_PROPERTY_CATEGORIES.filter((pc) =>
                                    pc.titleEn.toLowerCase().includes(categoryQuery.toLowerCase())
                                  ).map((pc) => {
                                    const meta = getPropertyCategoryIcon(pc.titleEn);
                                    const PIcon = meta.Icon;
                                    const isSel = form.category === pc.titleEn;
                                    return (
                                      <button
                                        key={pc.id}
                                        type="button"
                                        onClick={() => {
                                          setForm({ ...form, category: pc.titleEn, targetServiceCategory: pc.titleEn });
                                          setCategoryOpen(false);
                                          setCategoryQuery('');
                                        }}
                                        className={`flex items-center gap-2.5 p-2.5 rounded-2xl text-left border-2 transition-all ${
                                          isSel ? 'bg-amber-50 border-amber-400 shadow-xs' : 'bg-white border-slate-100 hover:border-amber-300'
                                        }`}
                                      >
                                        <span className={`w-10 h-10 rounded-xl bg-gradient-to-br ${meta.gradient} text-white flex items-center justify-center shrink-0 shadow-sm`}>
                                          <PIcon className="w-5 h-5" />
                                        </span>
                                        <span className="text-xs font-black text-slate-900 truncate">{pc.titleEn}</span>
                                      </button>
                                    );
                                  })
                                : MOCK_CATEGORIES.filter((cat) =>
                                    cat.name.toLowerCase().includes(categoryQuery.toLowerCase())
                                  ).map((cat) => {
                                    const st = getCategoryStyle(cat.icon);
                                    const isSel = form.category === cat.name;
                                    return (
                                      <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() => {
                                          setForm({ ...form, category: cat.name, targetServiceCategory: cat.name });
                                          setCategoryOpen(false);
                                          setCategoryQuery('');
                                        }}
                                        className={`flex items-center gap-2.5 p-2.5 rounded-2xl text-left border-2 transition-all ${
                                          isSel ? 'bg-amber-50 border-amber-400 shadow-xs' : `${st.cardBg} border-slate-100 hover:border-amber-300`
                                        }`}
                                      >
                                        <span className={`w-10 h-10 rounded-xl ${st.iconGradient} ${st.iconShadow} text-white flex items-center justify-center shrink-0`}>
                                          <CategoryServiceIcon iconName={cat.icon} className="w-6 h-6" />
                                        </span>
                                        <div className="min-w-0">
                                          <span className="text-xs font-black text-slate-900 block truncate">{cat.name}</span>
                                          <span className="text-[10px] text-slate-500 block truncate">{cat.popularServices[0] || cat.description}</span>
                                        </div>
                                      </button>
                                    );
                                  })}
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Business / Service / Property Name *</label>
                  <input
                    required
                    type="text"
                    value={form.entityName}
                    onChange={(e) => setForm({ ...form, entityName: e.target.value })}
                    placeholder="Your business or brand name"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Short Description *</label>
                  <input
                    required
                    type="text"
                    value={form.shortDescription}
                    onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                    placeholder="One-line highlight shown on customer cards"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Detailed Description *</label>
                  <textarea
                    required
                    rows={3}
                    value={form.detailedDescription}
                    onChange={(e) => setForm({ ...form, detailedDescription: e.target.value })}
                    placeholder="Full details of your offer, timings, and services..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Contact Person *</label>
                  <input
                    required
                    type="text"
                    value={form.contactName}
                    onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Contact Phone *</label>
                  <input
                    required
                    type="tel"
                    value={form.contactPhone}
                    onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                    placeholder="10-digit mobile"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">WhatsApp Number *</label>
                  <input
                    required
                    type="tel"
                    value={form.whatsappNumber}
                    onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                    placeholder="10-digit WhatsApp"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Email Address *</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="contact@example.com"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>

            {/* Content & Poster */}
            <div className="bg-white rounded-2xl p-4 border border-amber-200/70 space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                2. Poster Upload & Promotional Content
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Promotional Headline *</label>
                  <input
                    required
                    type="text"
                    value={form.headline}
                    onChange={(e) => setForm({ ...form, headline: e.target.value })}
                    placeholder="e.g. Same-Day Service at Lowest Local Price"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Special Offers / Discounts</label>
                  <input
                    type="text"
                    value={form.specialOffers}
                    onChange={(e) => setForm({ ...form, specialOffers: e.target.value })}
                    placeholder="e.g. Flat 20% OFF this month"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Products / Services Promoted *</label>
                  <input
                    required
                    type="text"
                    value={form.promotedItems}
                    onChange={(e) => setForm({ ...form, promotedItems: e.target.value })}
                    placeholder="e.g. Wiring, Inverter Setup, MCB Repair"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Website / Social Link (Optional)</label>
                  <input
                    type="url"
                    value={form.websiteOrSocialLink}
                    onChange={(e) => setForm({ ...form, websiteOrSocialLink: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Main Poster Image (Upload or HTTPS URL) *</label>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-300 text-xs font-black text-amber-900 cursor-pointer inline-flex items-center gap-1.5 hover:bg-amber-100">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Poster (PNG/JPG/WEBP)</span>
                      <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handlePosterFile} className="hidden" />
                    </label>
                    <input
                      required
                      type="text"
                      value={form.posterImageUrl}
                      onChange={(e) => setForm({ ...form, posterImageUrl: e.target.value })}
                      placeholder="https://..."
                      className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Location & Target Audience */}
            <div className="bg-white rounded-2xl p-4 border border-amber-200/70 space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                3. Location & Target Audience
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="relative" ref={hubRef}>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Local Hub *</label>
                  {(() => {
                    const selHub = MOCK_VILLAGES.find((x) => x.id === form.villageId) || MOCK_VILLAGES[0];
                    return (
                      <>
                        <button
                          type="button"
                          onClick={() => setHubOpen((o) => !o)}
                          className="w-full px-3 py-2 rounded-xl bg-white border-2 border-amber-200/90 hover:border-amber-400 text-left flex items-center justify-between gap-2 transition-all shadow-2xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0">
                              <MapPin className="w-3.5 h-3.5" />
                            </span>
                            <span className="text-xs font-black text-slate-900 truncate">{selHub?.name}</span>
                          </div>
                          <ChevronDown className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${hubOpen ? 'rotate-180 text-primary' : ''}`} />
                        </button>

                        {hubOpen && (
                          <div className="absolute left-0 right-0 mt-1.5 rounded-2xl bg-white border-2 border-amber-200/90 shadow-xl p-1.5 z-40 space-y-1 max-h-60 overflow-y-auto">
                            {MOCK_VILLAGES.map((v) => {
                              const isSel = form.villageId === v.id;
                              return (
                                <button
                                  key={v.id}
                                  type="button"
                                  onClick={() => {
                                    setForm({
                                      ...form,
                                      villageId: v.id,
                                      district: v.district || form.district,
                                      cityTown: v.name || form.cityTown,
                                      targetLocation: v.name || form.targetLocation,
                                    });
                                    setHubOpen(false);
                                  }}
                                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left transition-all ${
                                    isSel ? 'bg-amber-50 border border-amber-300/80' : 'hover:bg-slate-50 border border-transparent'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0">
                                      <MapPin className="w-3.5 h-3.5" />
                                    </span>
                                    <span className="text-xs font-black text-slate-900 truncate">{v.name}</span>
                                  </div>
                                  {isSel && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">State *</label>
                  <input required type="text" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">District *</label>
                  <input required type="text" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">City / Town *</label>
                  <input required type="text" value={form.cityTown} onChange={(e) => setForm({ ...form, cityTown: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Area / Locality *</label>
                  <input required type="text" value={form.areaLocality} onChange={(e) => setForm({ ...form, areaLocality: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Target Customer Category *</label>
                  <input required type="text" value={form.targetCustomerCategory} onChange={(e) => setForm({ ...form, targetCustomerCategory: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary" />
                </div>
              </div>
            </div>

            {/* Pricing Plan Box */}
            {!editingAdId && (
              <div className="rounded-3xl bg-gradient-to-br from-[#0F172A] via-slate-900 to-indigo-950 text-white p-5 sm:p-6 border border-amber-400/30 shadow-lg space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider">
                      ADVERTISEMENT PROMOTION PLAN
                    </span>
                    <h4 className="text-base sm:text-lg font-black text-white mt-2">
                      Grow Your Business, Reach More Customers, and Generate More Leads!
                    </h4>
                    <p className="text-xs text-slate-300 mt-1">
                      Promote your business, services, or properties directly within our application. Your advertisement will be displayed to relevant customers and guests for 30 days after successful payment and admin approval.
                    </p>
                  </div>
                  <div className="px-4 py-3 rounded-2xl bg-white/10 border border-white/15 text-right shrink-0">
                    <div className="flex items-center justify-end gap-0.5 text-2xl font-black text-amber-300">
                      <IndianRupee className="w-5 h-5" />
                      <span>499</span>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-300 block">Duration: 30 Days</span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowPreview(true)}
                className="px-4 py-2.5 rounded-full bg-white border border-amber-300 text-slate-800 text-xs font-black inline-flex items-center gap-1.5"
              >
                <Eye className="w-4 h-4 text-amber-600" />
                <span>Preview Advertisement</span>
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn-shimmer btn-cta-glow px-6 py-3 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-black inline-flex items-center gap-2 shadow-md disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>
                  {submitting
                    ? 'Processing...'
                    : editingAdId
                    ? 'Save Changes & Submit for Review'
                    : 'Pay ₹499 & Promote My Advertisement'}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: MY ADVERTISEMENT LEADS */}
        {subTab === 'leads' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {leads.map((lead) => (
              <div
                key={lead.id}
                className="p-4 rounded-2xl border border-amber-200/80 bg-white space-y-2.5 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-black text-slate-900">{lead.leadName}</p>
                    <p className="text-[11px] font-bold text-amber-700">{lead.adTitle}</p>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400">
                    {new Date(lead.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-snug">{lead.message}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  {lead.consentShared ? (
                    <a
                      href={`tel:${lead.contactPhone}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-[11px] font-black"
                    >
                      <Phone className="w-3 h-3" />
                      <span>{lead.contactPhone}</span>
                    </a>
                  ) : (
                    <span className="text-[11px] text-slate-400 font-semibold">Contact masked</span>
                  )}
                  <select
                    value={lead.leadStatus}
                    onChange={(e) => handleLeadStatusChange(lead.id, e.target.value as PaidAdLeadStatus)}
                    className="px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-[11px] font-bold text-slate-700 outline-none"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="follow_up_required">Follow-up Required</option>
                    <option value="converted">Converted</option>
                    <option value="not_interested">Not Interested</option>
                  </select>
                </div>
              </div>
            ))}
            {!loading && leads.length === 0 && (
              <div className="col-span-full py-10 text-center text-xs font-semibold text-slate-400">
                No advertisement leads yet. Once approved, customer enquiries will appear here.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 border border-amber-200 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-amber-700">Customer Card Preview</span>
              <button type="button" onClick={() => setShowPreview(false)} className="p-1.5 rounded-full bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="h-40 rounded-2xl overflow-hidden bg-slate-100">
              <SmartImage src={form.posterImageUrl} alt={form.title || 'Preview'} className="w-full h-full object-cover" />
            </div>
            <div>
              <AppCardChip className="mb-1.5 py-0.5 px-2 text-[10px]">{form.category}</AppCardChip>
              <h4 className="text-base font-black text-slate-900">{form.title || 'Advertisement Title'}</h4>
              <p className="text-xs font-bold text-slate-500">{form.entityName || 'Your Business Name'}</p>
              <p className="text-xs text-slate-600 mt-1">{form.shortDescription || 'Short promotional description...'}</p>
            </div>
          </div>
        </div>
      )}
    </AppCard>
  );
};
