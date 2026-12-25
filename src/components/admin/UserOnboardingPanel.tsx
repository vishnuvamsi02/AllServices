'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useMarketplace } from '@/context/MarketplaceContext';
import {
  UserPlus,
  Users,
  CheckCircle2,
  XCircle,
  Search,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  Eye,
  EyeOff,
  Wrench,
  Trash2,
  KeyRound,
  Copy,
  Store,
  Home,
  Landmark,
  Crown,
  User,
  Lock,
  MapPin,
  Briefcase,
  ChevronDown,
  BedDouble,
  FileText,
  Trees,
  Building2,
  Check,
} from 'lucide-react';
import { AppCard, AppCardChip } from '@/components/common/AppCard';
import { CategoryServiceIcon, getCategoryStyle } from '@/components/common/CategoryServiceIcon';
import { MOCK_CATEGORIES, MOCK_PROPERTY_CATEGORIES, MOCK_VILLAGES } from '@/data/mockData';
import type { UserRole } from '@/data/types';
import type { OnboardedUserRecord } from '@/lib/db/memberships';

const ROLE_OPTIONS: {
  value: Exclude<UserRole, 'guest'>;
  label: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
  gradient: string;
}[] = [
  { value: 'customer', label: 'Customer', desc: 'Free Pro access', icon: User, gradient: 'from-blue-500 to-indigo-600' },
  { value: 'provider', label: 'Service Provider', desc: 'Skilled expert', icon: Wrench, gradient: 'from-amber-500 to-orange-500' },
  { value: 'business', label: 'Local Business', desc: 'Shop or vendor', icon: Store, gradient: 'from-emerald-500 to-teal-600' },
  { value: 'property_owner', label: 'Property Owner', desc: 'Direct listings', icon: Home, gradient: 'from-cyan-500 to-sky-600' },
  { value: 'village_admin', label: 'Local Admin', desc: 'Hub moderator', icon: Landmark, gradient: 'from-violet-500 to-purple-600' },
  { value: 'super_admin', label: 'Super Admin', desc: 'Full console', icon: Crown, gradient: 'from-slate-800 to-slate-950' },
];

interface UserOnboardingPanelProps {
  mode?: 'super_admin' | 'village_admin';
  assignedVillageId?: string;
}

export const UserOnboardingPanel: React.FC<UserOnboardingPanelProps> = ({
  mode = 'super_admin',
  assignedVillageId,
}) => {
  const { showToast } = useMarketplace();
  const isSuper = mode === 'super_admin';
  const [users, setUsers] = useState<OnboardedUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [roleFilterOpen, setRoleFilterOpen] = useState(false);
  const roleFilterRef = useRef<HTMLDivElement>(null);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [categoryQuery, setCategoryQuery] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [resetTargetId, setResetTargetId] = useState<string | null>(null);
  const [resetPasswordInput, setResetPasswordInput] = useState('');
  const [resettingPassword, setResettingPassword] = useState(false);
  // Session-only one-time display for newly created or just-reset passwords (never stored or returned by API)
  const [sessionTempPasswords, setSessionTempPasswords] = useState<Record<string, string>>({});

  const initialForm = {
    fullName: '',
    phone: '',
    email: '',
    password: '',
    role: 'provider' as Exclude<UserRole, 'guest'>,
    villageId: assignedVillageId || MOCK_VILLAGES[0]?.id || 'v_kaza',
    businessName: '',
    category: '',
  };

  const visibleRoleOptions = isSuper
    ? ROLE_OPTIONS
    : ROLE_OPTIONS.filter((r) => r.value !== 'village_admin' && r.value !== 'super_admin');

  const [form, setForm] = useState(initialForm);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && Array.isArray(data.items)) {
        setUsers(data.items);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  useEffect(() => {
    if (!roleFilterOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (roleFilterRef.current && !roleFilterRef.current.contains(event.target as Node)) {
        setRoleFilterOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setRoleFilterOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [roleFilterOpen]);

  const handleReset = () => {
    setForm(initialForm);
    setMessage(null);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.email.trim() || !form.password.trim()) {
      setMessage({ type: 'error', text: 'Please fill in all mandatory fields.' });
      return;
    }
    if (needsPartnerFields && form.businessName.trim().length < 2) {
      setMessage({
        type: 'error',
        text: form.role === 'business' ? 'Shop / Business Name is required.' : 'Workshop / Brand Name is required.',
      });
      return;
    }
    if (needsCategoryField && !form.category.trim()) {
      setCategoryOpen(true);
      setMessage({ type: 'error', text: 'Please select a category for this account.' });
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        const errText = data.error || 'Failed to onboard user.';
        setMessage({ type: 'error', text: errText });
        showToast('error', 'Onboarding Failed', errText);
        return;
      }
      const roleLabel = data.user.role.replace('_', ' ');
      const successText = `Account created! ${data.user.fullName} is now active as ${roleLabel}.`;
      setMessage({
        type: 'success',
        text: successText,
      });
      showToast('success', 'User Onboarded Successfully', `${data.user.fullName} (${roleLabel}) has been onboarded and is ready to sign in.`);
      setSessionTempPasswords((prev) => ({ ...prev, [data.user.id]: form.password }));
      setUsers((prev) => [data.user, ...prev]);
      setForm(initialForm);
    } catch {
      const netErr = 'Network error while onboarding user.';
      setMessage({ type: 'error', text: netErr });
      showToast('error', 'Onboarding Failed', netErr);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (userId: string, nextActive: boolean) => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, isActive: nextActive }),
      });
      if (res.ok) {
        setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, isActive: nextActive } : u)));
        showToast(
          nextActive ? 'success' : 'info',
          nextActive ? 'Account Activated' : 'Account Deactivated',
          `User account status updated to ${nextActive ? 'active' : 'inactive'}.`
        );
      } else {
        showToast('error', 'Update Failed', 'Could not update user account status.');
      }
    } catch {
      showToast('error', 'Update Failed', 'Network error while updating account status.');
    }
  };

  const handleSoftDeleteUser = async (user: OnboardedUserRecord) => {
    if (typeof window !== 'undefined') {
      const ok = window.confirm(`Soft delete "${user.fullName}" (${user.phone})? Their record will be archived and hidden from active logins.`);
      if (!ok) return;
    }
    try {
      const res = await fetch(`/api/admin/users?userId=${encodeURIComponent(user.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast('error', 'Delete Failed', data.error || 'Unable to delete user account.');
        return;
      }
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      showToast('success', 'User Deleted', `${user.fullName} has been soft deleted and removed from active users.`);
    } catch {
      showToast('error', 'Delete Failed', 'Network error while deleting user account.');
    }
  };

  const handleResetPassword = async (user: OnboardedUserRecord) => {
    const pwd = resetPasswordInput.trim();
    if (pwd.length < 6) {
      showToast('error', 'Invalid Password', 'New password must be at least 6 characters.');
      return;
    }
    setResettingPassword(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, newPassword: pwd }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast('error', 'Reset Failed', data.error || 'Could not reset user password.');
        return;
      }
      setSessionTempPasswords((prev) => ({ ...prev, [user.id]: pwd }));
      setResetTargetId(null);
      setResetPasswordInput('');
      showToast('success', 'Password Updated', `New temporary password set for ${user.fullName}.`);
    } catch {
      showToast('error', 'Reset Failed', 'Network error while resetting password.');
    } finally {
      setResettingPassword(false);
    }
  };

  const filtered = users.filter((u) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.phone.includes(q) ||
      (u.email && u.email.toLowerCase().includes(q)) ||
      u.role.toLowerCase().includes(q)
    );
  });

  const needsPartnerFields = form.role === 'provider' || form.role === 'business';
  const needsCategoryField =
    form.role === 'provider' || form.role === 'business' || form.role === 'property_owner';
  const needsHubField = form.role !== 'super_admin';

  const getPropertyCategoryIcon = (title: string) => {
    const t = title.toLowerCase();
    if (t.includes('pg')) return { Icon: BedDouble, gradient: 'from-purple-500 to-fuchsia-600' };
    if (t.includes('lease')) return { Icon: FileText, gradient: 'from-teal-500 to-emerald-600' };
    if (t.includes('plot') || t.includes('land') || t.includes('agri')) return { Icon: Trees, gradient: 'from-emerald-500 to-green-600' };
    if (t.includes('comm')) return { Icon: Building2, gradient: 'from-amber-500 to-orange-600' };
    return { Icon: Home, gradient: 'from-blue-500 to-indigo-600' };
  };

  const selectedServiceCat = MOCK_CATEGORIES.find((c) => c.name === form.category);
  const selectedPropCat = MOCK_PROPERTY_CATEGORIES.find((p) => p.titleEn === form.category);

  return (
    <div className="space-y-6">
      {/* Redesigned Create User Form inside Signature AppCard (Super Admin & Local Admin) */}
      <AppCard>
        <form onSubmit={handleCreate} className="space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-amber-200/60">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300/80 flex items-center justify-center shrink-0">
                <UserPlus className="w-6 h-6 text-amber-700" />
              </div>
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider border border-amber-200">
                  Account Provisioning
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-1">Create New User Account</h3>
                <p className="text-xs text-slate-500">
                  Select a role to dynamically display required fields and provision verified login access.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0F172A] text-amber-300 text-[10px] font-black uppercase">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              {isSuper ? 'Super Admin' : 'Local Admin'}
            </span>
          </div>

          {message && (
            <div
              className={`px-4 py-3 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
                message.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          {/* Section 1: Role Selection Cards */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#0F172A] text-amber-300 text-[10px] flex items-center justify-center">
                1
              </span>
              <span>Select Account Role *</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {visibleRoleOptions.map((opt) => {
                const Icon = opt.icon;
                const active = form.role === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setForm({ ...form, role: opt.value, category: '' });
                      setCategoryOpen(false);
                    }}
                    className={`rounded-2xl p-3 border text-left transition-all flex flex-col gap-2 ${
                      active
                        ? 'bg-white border-amber-400 ring-2 ring-amber-300/60 shadow-md scale-[1.02]'
                        : 'bg-white/70 border-slate-200 hover:border-amber-200 hover:bg-white'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl bg-gradient-to-br ${opt.gradient} text-white flex items-center justify-center shadow-xs`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-black text-slate-900 block leading-tight">{opt.label}</span>
                      <span className="text-[10px] text-slate-500 font-medium block mt-0.5">{opt.desc}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Identity Details */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#0F172A] text-amber-300 text-[10px] flex items-center justify-center">
                2
              </span>
              <span>Identity & Contact Information</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-white rounded-2xl p-4 border border-amber-200/70">
              <div>
                <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Enter full name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:bg-white focus:border-primary outline-none transition-colors"
                />
              </div>

              <div>
                <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1">
                  Mobile Number <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  type="tel"
                  pattern="[0-9+\-\s]{10,15}"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:bg-white focus:border-primary outline-none transition-colors"
                />
              </div>

              <div>
                <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:bg-white focus:border-primary outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Dynamic Role-Specific Details */}
          {(needsHubField || needsCategoryField) && (
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-[#0F172A] text-amber-300 text-[10px] flex items-center justify-center">
                  3
                </span>
                <span>
                  {needsCategoryField
                    ? 'Category & Hub Assignment'
                    : form.role === 'village_admin'
                    ? 'Assigned Local Admin Hub'
                    : 'Preferred Hub Location'}
                </span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-white rounded-2xl p-4 border border-amber-200/70">
                {needsHubField && (
                  <div>
                    <label className="text-[11px] font-extrabold text-slate-700 uppercase flex items-center gap-1 mb-1">
                      <MapPin className="w-3.5 h-3.5 text-primary" />
                      <span>Assigned Hub <span className="text-rose-500">*</span></span>
                    </label>
                    <select
                      required
                      disabled={!isSuper}
                      value={form.villageId}
                      onChange={(e) => setForm({ ...form, villageId: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800 focus:bg-white focus:border-primary outline-none disabled:opacity-75"
                    >
                      {MOCK_VILLAGES.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {needsPartnerFields && (
                  <div>
                    <label className="text-[11px] font-extrabold text-slate-700 uppercase flex items-center gap-1 mb-1">
                      <Briefcase className="w-3.5 h-3.5 text-emerald-600" />
                      <span>
                        {form.role === 'business' ? 'Shop / Business Name' : 'Workshop / Brand Name'}{' '}
                        <span className="text-rose-500">*</span>
                      </span>
                    </label>
                    <input
                      required
                      type="text"
                      minLength={2}
                      value={form.businessName}
                      onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                      placeholder={form.role === 'business' ? 'e.g. Sri Lakshmi Hardware' : 'e.g. Raju Electrical Care'}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:bg-white focus:border-primary outline-none"
                    />
                  </div>
                )}

                {needsCategoryField && (
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1.5">
                      Category <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setCategoryOpen((o) => !o)}
                      className={`w-full px-4 py-3 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition-all ${
                        form.category
                          ? 'bg-gradient-to-r from-[#FFFDF5] to-white border-amber-300 shadow-xs'
                          : categoryOpen
                          ? 'bg-white border-primary shadow-sm'
                          : 'bg-slate-50 border-slate-200 hover:border-amber-300 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {selectedServiceCat ? (
                          (() => {
                            const selStyle = getCategoryStyle(selectedServiceCat.icon);
                            return (
                              <>
                                <span
                                  className={`w-10 h-10 rounded-xl ${selStyle.iconGradient} ${selStyle.iconShadow} text-white flex items-center justify-center shrink-0`}
                                >
                                  <CategoryServiceIcon
                                    iconName={selectedServiceCat.icon}
                                    className="w-6 h-6"
                                  />
                                </span>
                                <div className="min-w-0">
                                  <span className="text-sm font-black text-slate-900 block truncate">
                                    {selectedServiceCat.name}
                                  </span>
                                  <span className="text-[11px] text-slate-500 font-medium block truncate">
                                    {selectedServiceCat.popularServices.slice(0, 2).join(' • ')}
                                  </span>
                                </div>
                              </>
                            );
                          })()
                        ) : selectedPropCat ? (
                          (() => {
                            const meta = getPropertyCategoryIcon(selectedPropCat.titleEn);
                            const PIcon = meta.Icon;
                            return (
                              <>
                                <span
                                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${meta.gradient} text-white flex items-center justify-center shrink-0 shadow-md`}
                                >
                                  <PIcon className="w-5 h-5" />
                                </span>
                                <div className="min-w-0">
                                  <span className="text-sm font-black text-slate-900 block truncate">
                                    {selectedPropCat.titleEn}
                                  </span>
                                  <span className="text-[11px] text-slate-500 font-medium block truncate">
                                    {selectedPropCat.subEn}
                                  </span>
                                </div>
                              </>
                            );
                          })()
                        ) : (
                          <span className="text-sm font-semibold text-slate-400">
                            Click to choose a category with icons...
                          </span>
                        )}
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-200 ${
                          categoryOpen ? 'rotate-180 text-primary' : ''
                        }`}
                      />
                    </button>

                    {/* Hidden required input for native form validation */}
                    <input
                      type="text"
                      required
                      value={form.category}
                      onChange={() => {}}
                      className="sr-only"
                      tabIndex={-1}
                      aria-hidden="true"
                    />

                    {categoryOpen && (
                      <div className="mt-3 w-full bg-gradient-to-br from-[#FFFDF5] via-white to-slate-50 rounded-2xl shadow-lg border-2 border-amber-200/90 p-3.5 sm:p-4 space-y-3 animate-in fade-in slide-in-from-top-2 duration-150">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="relative flex-1 min-w-[200px]">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                            <input
                              type="text"
                              value={categoryQuery}
                              onChange={(e) => setCategoryQuery(e.target.value)}
                              placeholder="Search all categories..."
                              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-medium outline-none focus:border-primary"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => setCategoryOpen(false)}
                            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
                          >
                            Close
                          </button>
                        </div>

                        <div className="max-h-80 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pr-1">
                          {form.role === 'property_owner'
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
                                      setForm({ ...form, category: pc.titleEn });
                                      setCategoryOpen(false);
                                      setCategoryQuery('');
                                    }}
                                    className={`group flex items-center gap-3 p-3 rounded-2xl text-left border-2 transition-all ${
                                      isSel
                                        ? 'bg-amber-50 border-amber-400 shadow-sm'
                                        : 'bg-white border-slate-100 hover:border-amber-300 hover:shadow-xs'
                                    }`}
                                  >
                                    <span
                                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${meta.gradient} text-white flex items-center justify-center shrink-0 shadow-md transition-transform duration-200 group-hover:scale-105`}
                                    >
                                      <PIcon className="w-6 h-6" />
                                    </span>
                                    <div className="min-w-0">
                                      <span className="text-xs sm:text-sm font-black text-slate-900 block truncate">
                                        {pc.titleEn}
                                      </span>
                                      <span className="text-[11px] text-slate-500 block truncate mt-0.5">
                                        {pc.subEn}
                                      </span>
                                    </div>
                                  </button>
                                );
                              })
                            : MOCK_CATEGORIES.filter((cat) =>
                                cat.name.toLowerCase().includes(categoryQuery.toLowerCase())
                              ).map((cat) => {
                                const style = getCategoryStyle(cat.icon);
                                const isSel = form.category === cat.name;
                                return (
                                  <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => {
                                      setForm({ ...form, category: cat.name });
                                      setCategoryOpen(false);
                                      setCategoryQuery('');
                                    }}
                                    className={`group flex items-center gap-3 p-3 rounded-2xl text-left border-2 transition-all ${
                                      isSel
                                        ? 'bg-amber-50 border-amber-400 shadow-sm'
                                        : `${style.cardBg} border-slate-100 hover:border-amber-300 hover:shadow-xs`
                                    }`}
                                  >
                                    <span
                                      className={`w-12 h-12 rounded-2xl ${style.iconGradient} ${style.iconShadow} text-white flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105`}
                                    >
                                      <CategoryServiceIcon
                                        iconName={cat.icon}
                                        className="w-7 h-7"
                                      />
                                    </span>
                                    <div className="min-w-0">
                                      <span className="text-xs sm:text-sm font-black text-slate-900 block truncate">
                                        {cat.name}
                                      </span>
                                      <span className="text-[11px] text-slate-500 block truncate mt-0.5">
                                        {cat.popularServices[0] || cat.description}
                                      </span>
                                    </div>
                                  </button>
                                );
                              })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Section 4: Security Credentials */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#0F172A] text-amber-300 text-[10px] flex items-center justify-center">
                {needsHubField || needsPartnerFields ? '4' : '3'}
              </span>
              <span>Login Security Credentials</span>
            </h4>
            <div className="bg-white rounded-2xl p-4 border border-amber-200/70 max-w-md">
              <label className="text-[11px] font-extrabold text-slate-700 uppercase flex items-center gap-1 mb-1">
                <Lock className="w-3.5 h-3.5 text-amber-600" />
                <span>Temporary Password <span className="text-rose-500">*</span></span>
              </label>
              <div className="relative">
                <input
                  required
                  minLength={6}
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimum 6 characters (scrypt hashed)"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:bg-white focus:border-primary outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[10px] text-slate-400 font-medium mt-1">
                Stored securely with per-user salted scrypt hashing and Supabase Auth verification.
              </p>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-amber-200/60">
            <button
              type="button"
              onClick={handleReset}
              className="px-5 py-2.5 rounded-full bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs sm:text-sm font-bold transition-colors"
            >
              Cancel / Reset
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-black shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
            >
              <UserPlus className="w-4 h-4 text-amber-300" />
              <span>{submitting ? 'Creating Account...' : 'Create & Onboard User'}</span>
            </button>
          </div>
        </form>
      </AppCard>

      {/* Managed Accounts Directory */}
      <AppCard className="!overflow-visible">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-amber-200/60">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">
                  {isSuper ? 'All Users & Onboarded Logins' : 'Local Users & Logins'}
                </h3>
                <p className="text-[11px] text-slate-500 font-medium">
                  {filtered.length} matching accounts {assignedVillageId && !isSuper ? `in ${MOCK_VILLAGES.find((v) => v.id === assignedVillageId)?.name || 'your hub'}` : 'across all roles'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, phone, role..."
                  className="pl-8 pr-3 py-1.5 rounded-full bg-white border border-amber-200 text-xs font-medium outline-none focus:border-primary"
                />
              </div>
              <div className="relative" ref={roleFilterRef}>
                {(() => {
                  const selectedRoleMeta = ROLE_OPTIONS.find((r) => r.value === roleFilter);
                  const SelectedIcon = selectedRoleMeta?.icon || Users;
                  const filterableRoles = isSuper
                    ? ROLE_OPTIONS
                    : ROLE_OPTIONS.filter((r) => r.value !== 'super_admin' && r.value !== 'village_admin');
                  return (
                    <>
                      <button
                        type="button"
                        onClick={() => setRoleFilterOpen((o) => !o)}
                        aria-expanded={roleFilterOpen}
                        className={`inline-flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border text-xs font-bold transition-all shadow-2xs ${
                          roleFilterOpen || roleFilter !== 'all'
                            ? 'bg-amber-50/90 border-amber-400 text-slate-900 ring-2 ring-amber-200/70'
                            : 'bg-white border-amber-200 text-slate-700 hover:border-amber-300 hover:bg-amber-50/40'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full bg-gradient-to-br ${
                            selectedRoleMeta?.gradient || 'from-amber-500 to-orange-500'
                          } text-white flex items-center justify-center shrink-0 shadow-xs`}
                        >
                          <SelectedIcon className="w-3.5 h-3.5" />
                        </span>
                        <span className="whitespace-nowrap">
                          {selectedRoleMeta ? selectedRoleMeta.label : 'All Roles'}
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${
                            roleFilterOpen ? 'rotate-180 text-amber-700' : ''
                          }`}
                        />
                      </button>

                      {roleFilterOpen && (
                        <div className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-64 rounded-2xl bg-white border-2 border-amber-200/90 shadow-xl p-2 z-40 space-y-1 animate-in fade-in slide-in-from-top-1 duration-150">
                          <div className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                            Filter by Account Role
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setRoleFilter('all');
                              setRoleFilterOpen(false);
                            }}
                            className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left transition-all ${
                              roleFilter === 'all'
                                ? 'bg-amber-50 border border-amber-300/80 shadow-2xs'
                                : 'hover:bg-slate-50 border border-transparent'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                                <Users className="w-4 h-4" />
                              </span>
                              <div className="min-w-0">
                                <span className="text-xs font-black text-slate-900 block leading-tight">
                                  All Roles
                                </span>
                                <span className="text-[10px] text-slate-500 font-medium block">
                                  Show every account
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-black text-slate-600">
                                {users.length}
                              </span>
                              {roleFilter === 'all' && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                            </div>
                          </button>

                          {filterableRoles.map((r) => {
                            const RoleIcon = r.icon;
                            const isActive = roleFilter === r.value;
                            const roleCount = users.filter((u) => u.role === r.value).length;
                            return (
                              <button
                                key={r.value}
                                type="button"
                                onClick={() => {
                                  setRoleFilter(r.value);
                                  setRoleFilterOpen(false);
                                }}
                                className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left transition-all ${
                                  isActive
                                    ? 'bg-amber-50 border border-amber-300/80 shadow-2xs'
                                    : 'hover:bg-slate-50 border border-transparent'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span
                                    className={`w-8 h-8 rounded-xl bg-gradient-to-br ${r.gradient} text-white flex items-center justify-center shrink-0 shadow-xs`}
                                  >
                                    <RoleIcon className="w-4 h-4" />
                                  </span>
                                  <div className="min-w-0">
                                    <span className="text-xs font-black text-slate-900 block leading-tight truncate">
                                      {r.label}
                                    </span>
                                    <span className="text-[10px] text-slate-500 font-medium block truncate">
                                      {r.desc}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-black text-slate-600">
                                    {roleCount}
                                  </span>
                                  {isActive && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
              <button
                type="button"
                onClick={loadUsers}
                className="p-2 rounded-full bg-white border border-amber-200 text-slate-600 hover:text-primary"
                title="Refresh users"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filtered.map((u) => (
              <div
                key={u.id}
                className="p-4 rounded-2xl border border-amber-200/75 bg-white space-y-3 shadow-2xs hover:shadow-sm transition-all"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-black text-slate-900 truncate">{u.fullName}</p>
                      <AppCardChip className="py-0.5 px-2.5 text-[10px] uppercase text-primary border-primary/25 bg-blue-50/70">
                        {u.role.replace('_', ' ')}
                      </AppCardChip>
                      {u.category && (
                        <AppCardChip className="py-0.5 px-2.5 text-[10px] text-emerald-800 border-emerald-200 bg-emerald-50/70">
                          {u.category}
                        </AppCardChip>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 font-semibold truncate">
                      {u.phone} {u.villageName ? `• ${u.villageName}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(u.id, !u.isActive)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-black border shrink-0 transition-colors ${
                        u.isActive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200'
                      }`}
                    >
                      {u.isActive ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Active
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          Inactive
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setResetTargetId(resetTargetId === u.id ? null : u.id);
                        setResetPasswordInput('');
                      }}
                      className="p-2 rounded-full border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-600 hover:text-white transition-colors"
                      title="Set / Reset temporary password"
                      aria-label={`Reset password for ${u.fullName}`}
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSoftDeleteUser(u)}
                      className="p-2 rounded-full border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors"
                      title="Soft delete user"
                      aria-label={`Delete ${u.fullName}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {sessionTempPasswords[u.id] && (
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                    <span className="font-bold text-emerald-900">
                      Temporary Password: <code className="font-mono bg-white px-2 py-0.5 rounded border border-emerald-200">{sessionTempPasswords[u.id]}</code>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(sessionTempPasswords[u.id]);
                        showToast('info', 'Copied', 'Temporary password copied to clipboard.');
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700 hover:underline"
                    >
                      <Copy className="w-3 h-3" /> Copy
                    </button>
                  </div>
                )}

                {resetTargetId === u.id && (
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={resetPasswordInput}
                      onChange={(e) => setResetPasswordInput(e.target.value)}
                      placeholder="New password (min 6 chars)"
                      className="flex-1 px-3 py-2 text-xs rounded-xl border border-amber-200 bg-amber-50/40 focus:border-amber-500 outline-none font-semibold"
                    />
                    <button
                      type="button"
                      disabled={resettingPassword}
                      onClick={() => handleResetPassword(u)}
                      className="px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-black hover:bg-slate-800 disabled:opacity-60"
                    >
                      {resettingPassword ? 'Saving...' : 'Set Password'}
                    </button>
                  </div>
                )}
              </div>
            ))}
            {!loading && filtered.length === 0 && (
              <div className="col-span-full py-10 text-center text-xs font-semibold text-slate-400">
                No matching user accounts found.
              </div>
            )}
          </div>
        </div>
      </AppCard>
    </div>
  );
};
