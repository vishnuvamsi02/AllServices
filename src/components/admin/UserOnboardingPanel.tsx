'use client';

import React, { useEffect, useState } from 'react';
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
  Store,
  Home,
  Landmark,
  Crown,
  User,
  Lock,
  MapPin,
  Briefcase,
} from 'lucide-react';
import { AppCard, AppCardChip } from '@/components/common/AppCard';
import { MOCK_VILLAGES } from '@/data/mockData';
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

export const UserOnboardingPanel: React.FC = () => {
  const [users, setUsers] = useState<OnboardedUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const initialForm = {
    fullName: '',
    phone: '',
    email: '',
    password: '',
    role: 'provider' as Exclude<UserRole, 'guest'>,
    villageId: MOCK_VILLAGES[0]?.id || 'v_kaza',
    businessName: '',
    category: '',
  };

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

  const handleReset = () => {
    setForm(initialForm);
    setMessage(null);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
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
        setMessage({ type: 'error', text: data.error || 'Failed to onboard user.' });
        return;
      }
      setMessage({
        type: 'success',
        text: `Account created! ${data.user.fullName} is now active as ${data.user.role.replace('_', ' ')}.`,
      });
      setUsers((prev) => [data.user, ...prev]);
      setForm(initialForm);
    } catch {
      setMessage({ type: 'error', text: 'Network error while onboarding user.' });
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
      }
    } catch {
      // ignore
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
  const needsHubField = form.role !== 'super_admin';

  return (
    <div className="space-y-6">
      {/* Redesigned Create User Form inside Signature AppCard */}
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
              Super Admin Only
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
              {ROLE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = form.role === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm({ ...form, role: opt.value })}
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
                  pattern="[0-9+\s-]{10,15}"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:bg-white focus:border-primary outline-none transition-colors"
                />
              </div>

              <div>
                <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1">
                  Email Address <span className="text-slate-400 font-semibold">(Optional)</span>
                </label>
                <input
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
          {(needsHubField || needsPartnerFields) && (
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-[#0F172A] text-amber-300 text-[10px] flex items-center justify-center">
                  3
                </span>
                <span>
                  {needsPartnerFields
                    ? 'Partner Trade & Hub Assignment'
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
                      value={form.villageId}
                      onChange={(e) => setForm({ ...form, villageId: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800 focus:bg-white focus:border-primary outline-none"
                    >
                      {MOCK_VILLAGES.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name} ({v.district})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {needsPartnerFields && (
                  <>
                    <div>
                      <label className="text-[11px] font-extrabold text-slate-700 uppercase flex items-center gap-1 mb-1">
                        <Briefcase className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{form.role === 'business' ? 'Shop / Business Name' : 'Workshop / Brand Name'}</span>
                      </label>
                      <input
                        type="text"
                        value={form.businessName}
                        onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                        placeholder={form.role === 'business' ? 'e.g. Sri Lakshmi Hardware' : 'e.g. Raju Electrical Care'}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:bg-white focus:border-primary outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1">
                        Primary Category
                      </label>
                      <input
                        type="text"
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        placeholder="e.g. Electricians, Bike Repair"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:bg-white focus:border-primary outline-none"
                      />
                    </div>
                  </>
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
      <AppCard>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-amber-200/60">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">Onboarded Accounts</h3>
                <p className="text-[11px] text-slate-500 font-medium">{filtered.length} matching records</p>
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
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-1.5 rounded-full bg-white border border-amber-200 text-xs font-bold text-slate-700 outline-none"
              >
                <option value="all">All Roles</option>
                {ROLE_OPTIONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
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
                className="p-4 rounded-2xl border border-amber-200/75 bg-white flex items-center justify-between gap-3 shadow-2xs hover:shadow-sm transition-all"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-black text-slate-900 truncate">{u.fullName}</p>
                    <AppCardChip className="py-0.5 px-2.5 text-[10px] uppercase text-primary border-primary/25 bg-blue-50/70">
                      {u.role.replace('_', ' ')}
                    </AppCardChip>
                  </div>
                  <p className="text-[11px] text-slate-500 font-semibold truncate">
                    {u.phone} {u.villageName ? `• ${u.villageName}` : ''}
                  </p>
                </div>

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
