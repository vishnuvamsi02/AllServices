'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Megaphone,
  Plus,
  Eye,
  Users,
  IndianRupee,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Star,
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
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon';
import { CustomSelect } from '@/components/common/CustomSelect';
import { compressImageToDataUrl } from '@/utils/compressImage';
import { DefaultPromoBanner } from '@/components/home/DefaultPromoBanner';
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

export const PromoteBusinessSection: React.FC<PromoteBusinessSectionProps> = ({
  role,
  defaultEntityName = '',
  defaultPhone = '',
  defaultEmail = '',
  defaultVillageId = 'v_kaza',
}) => {
  const router = useRouter();
  const { currentUser } = useAuth();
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
  const [hubQuery, setHubQuery] = useState('');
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
    posterImageUrl: '',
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

  const [selectedTargetVillageIds, setSelectedTargetVillageIds] = useState<string[]>([
    villageMeta?.id || 'v_kaza',
  ]);
  const [form, setForm] = useState(initialForm);

  const toggleTargetArea = (vId: string) => {
    setSelectedTargetVillageIds((prev) =>
      prev.includes(vId) ? prev.filter((id) => id !== vId) : [...prev, vId]
    );
  };

  const toggleSelectAllTargetAreas = () => {
    if (selectedTargetVillageIds.length === MOCK_VILLAGES.length) {
      setSelectedTargetVillageIds([]);
    } else {
      setSelectedTargetVillageIds(MOCK_VILLAGES.map((v) => v.id));
    }
  };

  const selectedTargetSummary =
    selectedTargetVillageIds.length === MOCK_VILLAGES.length
      ? 'All Areas'
      : selectedTargetVillageIds
          .map((id) => MOCK_VILLAGES.find((v) => v.id === id)?.name)
          .filter(Boolean)
          .join(', ');

  useEffect(() => {
    if (editingAdId) return;
    const nextVillage = MOCK_VILLAGES.find((v) => v.id === defaultVillageId) || MOCK_VILLAGES[0];
    setSelectedTargetVillageIds((prev) =>
      prev.length > 0 ? prev : [nextVillage?.id || 'v_kaza']
    );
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
      // Check image aspect ratio against 16:9 (allow small rounding tolerance)
      const imgUrl = URL.createObjectURL(file);
      const dims = await new Promise<{ width: number; height: number }>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(imgUrl);
          resolve({ width: img.naturalWidth, height: img.naturalHeight });
        };
        img.onerror = () => {
          URL.revokeObjectURL(imgUrl);
          reject(new Error('Invalid image'));
        };
        img.src = imgUrl;
      });
      const ratio = dims.width / Math.max(1, dims.height);
      const targetRatio = 16 / 9;
      if (Math.abs(ratio - targetRatio) > 0.18) {
        setFeedback({
          type: 'error',
          text: `Please upload a 16:9 landscape poster image (e.g. 1280×720 or 1920×1080). Selected image is ${dims.width}×${dims.height}.`,
        });
        e.target.value = '';
        return;
      }

      const compressed = await compressImageToDataUrl(file, {
        maxDimension: 1280,
        maxBytes: 260_000,
        quality: 0.82,
      });
      setForm((prev) => ({ ...prev, posterImageUrl: compressed.dataUrl }));
      setFeedback({ type: 'success', text: `16:9 poster uploaded (${dims.width}×${dims.height}).` });
    } catch {
      setFeedback({ type: 'error', text: 'Could not process the selected poster image.' });
    }
  };

  const handlePayAndPromote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.posterImageUrl.trim()) {
      setFeedback({
        type: 'error',
        text: 'Please upload a 16:9 poster image before submitting.',
      });
      return;
    }
    if (selectedTargetVillageIds.length === 0) {
      setFeedback({
        type: 'error',
        text: 'Please select at least one area where your ad should show up.',
      });
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    try {
      const primaryVillageId = selectedTargetVillageIds[0] || form.villageId;
      const selectedVillage =
        MOCK_VILLAGES.find((v) => v.id === primaryVillageId) || MOCK_VILLAGES[0];
      const computedTargetLocation =
        selectedTargetVillageIds.length === MOCK_VILLAGES.length
          ? 'All Areas'
          : selectedTargetVillageIds
              .map((id) => MOCK_VILLAGES.find((v) => v.id === id)?.name)
              .filter(Boolean)
              .join(', ');
      const safeTitle = form.title.trim();
      const safeEntity = form.entityName.trim() || currentUser?.name || safeTitle;
      const safeContactName = form.contactName.trim() || currentUser?.name || safeEntity;
      const safeEmail = form.email.trim() || currentUser?.email || 'contact@a2zservices.in';
      const safeDistrict = selectedVillage?.district || form.district.trim() || 'Guntur';
      const safeCity = selectedVillage?.name || form.cityTown.trim() || 'Kaza';
      const safeArea = selectedVillage?.name || form.areaLocality.trim() || safeCity;
      const autoShortDesc =
        form.shortDescription.trim().length >= 5
          ? form.shortDescription.trim()
          : `${safeTitle} — ${form.category} services in ${safeCity}.`.slice(0, 200);
      const autoDetailedDesc =
        form.detailedDescription.trim().length >= 10
          ? form.detailedDescription.trim()
          : `${safeEntity} provides verified ${form.category} services in ${computedTargetLocation || safeCity}. Call or WhatsApp directly to enquire.`;

      const normalizedPayload = {
        ...form,
        title: safeTitle,
        entityName: safeEntity,
        shortDescription: autoShortDesc,
        detailedDescription: autoDetailedDesc,
        contactName: safeContactName,
        email: safeEmail,
        headline: form.headline.trim().length >= 3 ? form.headline.trim() : safeTitle,
        promotedItems: form.promotedItems.trim().length >= 2 ? form.promotedItems.trim() : form.category,
        villageId: selectedVillage?.id || form.villageId,
        district: safeDistrict,
        cityTown: safeCity,
        areaLocality: safeArea,
        targetCustomerCategory: form.targetCustomerCategory.trim() || 'Local Residents & Families',
        targetLocation: computedTargetLocation || safeCity,
        targetServiceCategory: form.targetServiceCategory.trim() || form.category,
      };

      if (editingAdId) {
        const res = await fetch('/api/paid-ads', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            adId: editingAdId,
            action: 'edit',
            ...normalizedPayload,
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

      const res = await fetch('/api/paid-ads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...normalizedPayload,
          mode: 'draft',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ad?.id) {
        setFeedback({ type: 'error', text: data.error || 'Could not save advertisement details before checkout.' });
        return;
      }
      router.push(`/checkout?type=paid_ad&id=${encodeURIComponent(data.ad.id)}`);
      return;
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
    router.push(`/checkout?type=paid_ad&id=${encodeURIComponent(adId)}`);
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
                ₹499 / 30 Days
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
                    <div className="w-28 aspect-video rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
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
                          const rawTarget = (ad.targetLocation || '').trim().toLowerCase();
                          if (rawTarget === 'all' || rawTarget === 'all areas' || rawTarget === 'all hubs') {
                            setSelectedTargetVillageIds(MOCK_VILLAGES.map((v) => v.id));
                          } else {
                            const tokens = rawTarget
                              .split(',')
                              .map((t) => t.trim())
                              .filter(Boolean);
                            const matchedIds = MOCK_VILLAGES.filter(
                              (v) =>
                                v.id === ad.villageId ||
                                tokens.includes(v.name.toLowerCase()) ||
                                tokens.includes(v.id.toLowerCase())
                            ).map((v) => v.id);
                            setSelectedTargetVillageIds(
                              matchedIds.length > 0 ? matchedIds : [ad.villageId || villageMeta?.id || 'v_kaza']
                            );
                          }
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
                <div className="col-span-full flex flex-col items-center justify-center gap-3 py-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAdId(null);
                      setForm(initialForm);
                      setSubTab('create');
                    }}
                    className="group relative w-full max-w-4xl overflow-hidden rounded-3xl border border-amber-200/80 shadow-lg hover:shadow-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/40 text-left"
                    aria-label="Promote your business — Post your ad now"
                  >
                    <DefaultPromoBanner compact />
                  </button>
                  <p className="text-center text-xs font-semibold text-slate-500 max-w-md">
                    You haven&apos;t posted any advertisements yet. Tap the poster or click{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAdId(null);
                        setForm(initialForm);
                        setSubTab('create');
                      }}
                      className="font-black text-primary hover:underline"
                    >
                      Post an Advertisement
                    </button>{' '}
                    to start promoting your business.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: POST / EDIT ADVERTISEMENT FORM (ESSENTIAL FIELDS ONLY) + ₹499 PLAN */}
        {subTab === 'create' && (
          <form onSubmit={handlePayAndPromote} className="space-y-4">
            {/* 1. 16:9 Poster Image */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-amber-200/70 space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                1. Upload Poster Image (16:9 Ratio) *
              </h4>

              {form.posterImageUrl ? (
                <div className="relative max-w-lg aspect-video rounded-2xl overflow-hidden border border-amber-200/80 bg-slate-100 shadow-sm group">
                  <SmartImage
                    src={form.posterImageUrl}
                    alt="16:9 Poster Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent flex items-center justify-end gap-2">
                    <label className="px-3 py-1.5 rounded-full bg-white hover:bg-slate-100 text-slate-900 text-[11px] font-black cursor-pointer inline-flex items-center gap-1.5 shadow-md transition-colors">
                      <Upload className="w-3 h-3" />
                      <span>Change Poster</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handlePosterFile}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, posterImageUrl: '' }))}
                      className="px-3 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-black inline-flex items-center gap-1 shadow-md transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center max-w-lg aspect-video rounded-2xl border-2 border-dashed border-amber-300 bg-gradient-to-br from-amber-50/60 via-white to-slate-50 hover:border-primary/60 hover:bg-amber-50/90 transition-all cursor-pointer p-5 text-center group">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3 shadow-xs group-hover:scale-105 transition-transform">
                    <Upload className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-black text-slate-800">
                    Click to Upload 16:9 Poster
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 mt-1">
                    PNG, JPG or WEBP • Recommended 1280×720 or 1920×1080
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePosterFile}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* 2. Essential Details Only */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-amber-200/70 space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                2. Required Ad Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Advertisement Title *</label>
                  <input
                    required
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Sri Sai Electrical Works"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Category *</label>
                  <CustomSelect
                    compact
                    value={form.category}
                    onChange={(val) => setForm({ ...form, category: val, targetServiceCategory: val })}
                    ariaLabel="Category"
                    options={[
                      ...MOCK_CATEGORIES.map((c) => ({ value: c.name, label: c.name })),
                      ...MOCK_PROPERTY_CATEGORIES.map((p) => ({ value: p.titleEn, label: p.titleEn })),
                    ]}
                  />
                </div>

                <div ref={hubRef} className="relative">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="text-[11px] font-bold text-slate-700">
                      Show Ad In These Areas *
                    </label>
                    <button
                      type="button"
                      onClick={toggleSelectAllTargetAreas}
                      className="text-[10px] font-extrabold text-primary hover:underline"
                    >
                      {selectedTargetVillageIds.length === MOCK_VILLAGES.length
                        ? 'Clear All'
                        : 'Select All Areas'}
                    </button>
                  </div>

                  <button
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={hubOpen}
                    onClick={() => setHubOpen((prev) => !prev)}
                    className={`w-full flex items-center justify-between gap-2 rounded-xl border bg-white px-3 py-2 text-left text-xs font-bold transition-all cursor-pointer ${
                      hubOpen
                        ? 'border-primary ring-2 ring-primary/15 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0 flex-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span
                        className={`truncate ${
                          selectedTargetVillageIds.length > 0 ? 'text-slate-900' : 'text-slate-400'
                        }`}
                      >
                        {selectedTargetVillageIds.length === 0
                          ? 'Choose areas where ad will show'
                          : selectedTargetVillageIds.length === MOCK_VILLAGES.length
                          ? `All Areas (${MOCK_VILLAGES.length} hubs)`
                          : `${selectedTargetVillageIds.length} area${selectedTargetVillageIds.length > 1 ? 's' : ''} selected`}
                      </span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
                        hubOpen ? 'rotate-180 text-primary' : ''
                      }`}
                    />
                  </button>

                  {hubOpen && (
                    <div
                      role="listbox"
                      aria-multiselectable="true"
                      className="absolute left-0 right-0 mt-2 z-50 rounded-2xl bg-white border border-slate-200/90 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
                    >
                      {/* Clean Search Header */}
                      <div className="p-2.5 border-b border-slate-100 bg-slate-50/80 flex items-center gap-2">
                        <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <input
                          type="text"
                          value={hubQuery}
                          onChange={(e) => setHubQuery(e.target.value)}
                          placeholder="Search areas or districts..."
                          className="w-full text-xs font-semibold text-slate-800 bg-transparent outline-none placeholder:text-slate-400"
                        />
                        {hubQuery && (
                          <button
                            type="button"
                            onClick={() => setHubQuery('')}
                            className="p-0.5 rounded-full text-slate-400 hover:text-slate-700"
                            aria-label="Clear area search"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>

                      {/* Light, Airy Option Rows */}
                      <div className="p-2 space-y-1 max-h-56 overflow-y-auto">
                        {MOCK_VILLAGES.filter((v) => {
                          const q = hubQuery.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            v.name.toLowerCase().includes(q) ||
                            v.district.toLowerCase().includes(q)
                          );
                        }).map((v) => {
                          const isSelected = selectedTargetVillageIds.includes(v.id);
                          return (
                            <button
                              key={v.id}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => toggleTargetArea(v.id)}
                              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-left text-xs border transition-all ${
                                isSelected
                                  ? 'bg-emerald-50/90 border-emerald-200/90 text-emerald-950 shadow-2xs'
                                  : 'bg-white border-transparent text-slate-700 hover:bg-slate-50 hover:border-slate-200/70'
                              }`}
                            >
                              <span className="flex items-center gap-2.5 min-w-0 flex-1">
                                <span
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                    isSelected
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-100 text-slate-400'
                                  }`}
                                >
                                  <MapPin className="w-3.5 h-3.5" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate font-extrabold">{v.name}</span>
                                  <span
                                    className={`block text-[10px] truncate ${
                                      isSelected ? 'text-emerald-700/90 font-semibold' : 'text-slate-400 font-medium'
                                    }`}
                                  >
                                    {v.district} District
                                  </span>
                                </span>
                              </span>

                              <span
                                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition-all ${
                                  isSelected
                                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                                    : 'border-slate-300 bg-white'
                                }`}
                              >
                                {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                              </span>
                            </button>
                          );
                        })}
                        {MOCK_VILLAGES.filter((v) => {
                          const q = hubQuery.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            v.name.toLowerCase().includes(q) ||
                            v.district.toLowerCase().includes(q)
                          );
                        }).length === 0 && (
                          <div className="py-5 text-center text-xs font-semibold text-slate-400">
                            No matching areas found
                          </div>
                        )}
                      </div>

                      {/* Clean Popover Footer */}
                      <div className="px-3 py-2 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-500">
                          {selectedTargetVillageIds.length} of {MOCK_VILLAGES.length} selected
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setHubOpen(false);
                            setHubQuery('');
                          }}
                          className="px-3.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black transition-colors"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedTargetVillageIds.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {selectedTargetVillageIds.map((id) => {
                        const v = MOCK_VILLAGES.find((item) => item.id === id);
                        if (!v) return null;
                        return (
                          <span
                            key={id}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold"
                          >
                            <span>{v.name}</span>
                            <button
                              type="button"
                              onClick={() => toggleTargetArea(id)}
                              className="p-0.5 rounded-full hover:bg-emerald-200/70 text-emerald-700"
                              aria-label={`Remove ${v.name}`}
                            >
                              <X className="w-2.5 h-2.5" />
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Calling Number *</label>
                  <input
                    required
                    type="tel"
                    value={form.contactPhone}
                    onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                    placeholder="10-digit calling number"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">WhatsApp Number *</label>
                  <input
                    required
                    type="tel"
                    value={form.whatsappNumber}
                    onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                    placeholder="10-digit WhatsApp number"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    About This Advertisement *
                  </label>
                  <textarea
                    required
                    rows={3}
                    maxLength={220}
                    value={form.shortDescription}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        shortDescription: e.target.value,
                        detailedDescription: e.target.value,
                      })
                    }
                    placeholder="Describe what this advertisement is promoting (e.g. Fast house wiring, inverter installation & motor repair in Kaza)..."
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:border-primary resize-none"
                  />
                  <span className="text-[10px] text-slate-400 font-semibold block text-right mt-0.5">
                    {form.shortDescription.length}/220 characters
                  </span>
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
                <Megaphone className="w-4 h-4 text-amber-300" />
                <span>
                  {submitting
                    ? 'Processing...'
                    : editingAdId
                    ? 'Save Changes & Submit for Review'
                    : 'Proceed to Checkout — ₹499'}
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
                  <CustomSelect
                    compact
                    value={lead.leadStatus}
                    onChange={(val) => handleLeadStatusChange(lead.id, val as PaidAdLeadStatus)}
                    ariaLabel="Lead Status"
                    className="min-w-[155px]"
                    options={[
                      { value: 'new', label: 'New' },
                      { value: 'contacted', label: 'Contacted' },
                      { value: 'follow_up_required', label: 'Follow-up Required' },
                      { value: 'converted', label: 'Converted' },
                      { value: 'not_interested', label: 'Not Interested' },
                    ]}
                  />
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

      {/* Live Homepage Ads Carousel Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-6 border border-amber-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-600 flex items-center justify-center shrink-0">
                  <Megaphone className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-slate-800 block">
                    Live Ads Section Preview (16:9)
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium">
                    Exactly how customers see your poster in Featured Local Ads &amp; Posters
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Exact 16:9 Carousel Poster Frame */}
            <div className="relative rounded-3xl overflow-hidden bg-slate-900 border-2 border-slate-200 aspect-video shadow-xl">
              {form.posterImageUrl ? (
                <SmartImage
                  src={form.posterImageUrl}
                  alt={form.title || 'Advertisement Preview'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-slate-300 p-4 text-center">
                  <Upload className="w-7 h-7 text-amber-300 mb-2" />
                  <span className="text-xs font-black text-white">No poster uploaded yet</span>
                  <span className="text-[11px] text-slate-400 mt-0.5">Upload a 16:9 image to preview it here</span>
                </div>
              )}
              <span className="absolute top-3 right-3 z-20 inline-flex items-center justify-center gap-0.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-[11px] font-black text-white tabular-nums">
                <span className="text-amber-300">1</span>
                <span className="text-white/60 mx-0.5">/</span>
                <span className="text-white/90">1</span>
              </span>

              <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
                <span className="px-4 py-2 bg-emerald-500 text-white text-xs font-extrabold rounded-full shadow-lg flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 fill-current shrink-0" />
                  <span>Call</span>
                </span>
                <span className="px-4 py-2 bg-white text-slate-900 text-xs font-extrabold rounded-full shadow-lg flex items-center gap-1.5">
                  <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
                  <span>WhatsApp</span>
                </span>
              </div>
            </div>

            {/* Ad Details Summary */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4 className="text-sm font-black text-slate-900">
                  {form.title || 'Your Advertisement Title'}
                </h4>
                <div className="flex items-center gap-1.5">
                  <AppCardChip className="py-0.5 px-2 text-[10px]">{form.category}</AppCardChip>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600">
                    <MapPin className="w-3 h-3 text-primary" />
                    {selectedTargetSummary || form.cityTown || 'Local Area'}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {form.shortDescription || 'Your advertisement description will appear here.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </AppCard>
  );
};
