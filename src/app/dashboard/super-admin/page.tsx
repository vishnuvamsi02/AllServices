'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { MOCK_VILLAGES, MOCK_CATEGORIES } from '@/data/mockData';
import { Village } from '@/data/types';
import { AnalyticsDashboardView } from '@/components/admin/AnalyticsDashboardView';
import { CustomerHomePreview } from '@/components/admin/CustomerHomePreview';
import { UserOnboardingPanel } from '@/components/admin/UserOnboardingPanel';
import { AdminAdsManager } from '@/components/admin/AdminAdsManager';
import { AuditTrailPanel } from '@/components/admin/AuditTrailPanel';
import { AdminMembershipsPanel } from '@/components/admin/AdminMembershipsPanel';
import { AdminPaidAdsPanel } from '@/components/admin/AdminPaidAdsPanel';
import { AdminPaymentsPanel } from '@/components/admin/AdminPaymentsPanel';
import { AdminSupportPanel } from '@/components/admin/AdminSupportPanel';
import { AdminRewardManagementPanel } from '@/components/admin/AdminRewardManagementPanel';
import { AdminSpecialOffersPanel } from '@/components/admin/AdminSpecialOffersPanel';
import { RedeemCustomerCouponCard } from '@/components/rewards/RedeemCustomerCouponCard';
import { CategoryServiceIcon, getCategoryStyle } from '@/components/common/CategoryServiceIcon';
import { CalendarMonthFilter } from '@/components/common/CalendarMonthFilter';
import { CustomSelect } from '@/components/common/CustomSelect';
import { matchesCalendarMonth } from '@/utils/dateFilter';
import {
  Crown,
  Landmark,
  Users,
  Wrench,
  Store,
  Building,
  MessageSquare,
  Plus,
  Search,
  CheckCircle,
  TrendingUp,
  Settings,
  Grid,
  Shield,
  Layers,
  ChevronRight,
  Filter,
  Gift,
  Award,
  CheckCircle2,
  Clock,
  ShieldCheck,
  FileText,
  Megaphone,
  PackageCheck,
  Check,
  BarChart3,
  Activity,
  LogIn,
  Eye,
  MapPin,
  IndianRupee,
  BadgePercent,
} from 'lucide-react';

type SuperAdminTab = 'state_hub' | 'analytics' | 'villages' | 'categories' | 'rewards_config' | 'special_offers' | 'customer_preview' | 'onboarding' | 'ads' | 'memberships' | 'payments' | 'support' | 'audit';

function SuperAdminDashboardContent() {
  const { t, isTelugu } = useLanguage();
  const { villages } = useLocation();
  const { currentUser, role, isSuperAdmin, isLoggedIn, switchRole } = useAuth();
  const searchParams = useSearchParams();
  const {
    enquiries,
    providers,
    businesses,
    properties,
    rewardConfig,
    rewardDefinitions,
    rewardAuditLogs,
    updateRewardConfig,
    updateRewardDefinition,
    showToast,
  } = useMarketplace();

  const [selectedVillageScope, setSelectedVillageScope] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<SuperAdminTab>('state_hub');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (
      tabParam &&
      ['state_hub', 'analytics', 'villages', 'categories', 'rewards_config', 'special_offers', 'customer_preview', 'onboarding', 'ads', 'memberships', 'payments', 'support', 'audit'].includes(tabParam)
    ) {
      setActiveTab(tabParam as SuperAdminTab);
    } else if (tabParam === 'overview') {
      setActiveTab('state_hub');
    } else {
      setActiveTab('state_hub');
    }
  }, [searchParams]);

  const [showAddVillageModal, setShowAddVillageModal] = useState(false);
  const [auditMonthKey, setAuditMonthKey] = useState<string>('all');

  // Reward Config Form State
  const [servicesThreshold, setServicesThreshold] = useState(rewardConfig?.servicesRequiredCount || 10);
  const [resetDay, setResetDay] = useState(rewardConfig?.resetDayOfMonth || 1);
  const [loyaltyEnabled, setLoyaltyEnabled] = useState(rewardConfig?.enabled ?? true);

  // New Village form state
  const [newVillageName, setNewVillageName] = useState('');
  const [newVillageTelugu, setNewVillageTelugu] = useState('');
  const [newVillageMandal, setNewVillageMandal] = useState('');
  const [newVillageDistrict, setNewVillageDistrict] = useState('Guntur');
  const [newVillagePincode, setNewVillagePincode] = useState('');
  const [newVillageAdmin, setNewVillageAdmin] = useState('');

  // Active village list & live users from backend
  const [allVillagesList, setAllVillagesList] = useState<Village[]>(MOCK_VILLAGES);
  const [adminUsers, setAdminUsers] = useState<Array<{ id: string; role: string; villageId?: string; isActive?: boolean }>>([]);
  const [usersLoading, setUsersLoading] = useState(false);

  useEffect(() => {
    if (!isLoggedIn || role !== 'super_admin') return;
    let active = true;
    const loadAdminUsers = async () => {
      setUsersLoading(true);
      try {
        const res = await fetch('/api/admin/users', { cache: 'no-store' });
        const data = await res.json();
        if (active && res.ok && Array.isArray(data.items)) {
          setAdminUsers(data.items);
        }
      } catch {
        // leave current state intact on network error
      } finally {
        if (active) setUsersLoading(false);
      }
    };
    void loadAdminUsers();
    return () => {
      active = false;
    };
  }, [isLoggedIn, role, activeTab]);

  const handleAddVillage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVillageName.trim()) return;

    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newVillageName.trim(),
          mandal: newVillageMandal.trim() || newVillageName.trim(),
          district: newVillageDistrict.trim() || 'Guntur',
          pincode: newVillagePincode.trim(),
          adminName: newVillageAdmin.trim() || 'Assigned Officer',
          adminPhone: '9848099881',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', 'Failed to Create Hub', data.error || 'Please check the hub details and try again.');
        return;
      }

      const createdVillage: Village = data.village || {
        id: `v_${Date.now()}`,
        name: newVillageName.trim(),
        teluguName: newVillageTelugu.trim() || newVillageName.trim(),
        code: `AP-${newVillageDistrict.substring(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`,
        mandal: newVillageMandal.trim(),
        district: newVillageDistrict.trim(),
        pincode: newVillagePincode.trim(),
        population: 0,
        adminName: newVillageAdmin.trim() || 'Assigned Officer',
        adminPhone: '9848099881',
        status: 'active',
        registeredCount: {
          customers: 0,
          providers: 0,
          businesses: 0,
          properties: 0,
          enquiries: 0,
        },
      };

      setAllVillagesList((prev) => [createdVillage, ...prev]);
      showToast('success', 'Local Hub Created', `${createdVillage.name} has been added to the platform.`);
      setShowAddVillageModal(false);
      setNewVillageName('');
      setNewVillageTelugu('');
      setNewVillageMandal('');
      setNewVillagePincode('');
      setNewVillageAdmin('');
    } catch {
      showToast('error', 'Network Error', 'Unable to reach server while creating the hub.');
    }
  };

  // Dynamic, live-computed totals scoped by selectedVillageScope
  const scopeMatches = (villageId?: string) =>
    selectedVillageScope === 'all' || villageId === selectedVillageScope;

  const scopedUsers = adminUsers.filter((u) => scopeMatches(u.villageId));
  const scopedProviders = providers.filter((p) => scopeMatches(p.villageId));
  const scopedBusinesses = businesses.filter((b) => scopeMatches(b.villageId));
  const scopedEnquiries = enquiries.filter((e) => scopeMatches(e.villageId));
  const respondedEnquiries = scopedEnquiries.filter((e) => e.status !== 'new').length;
  const responseRatePercent =
    scopedEnquiries.length > 0 ? Math.round((respondedEnquiries / scopedEnquiries.length) * 100) : 0;

  const totalVillageAdmins = scopedUsers.filter((u) => u.role === 'village_admin').length;
  const totalCustomers = scopedUsers.filter((u) => u.role === 'customer').length;
  const totalProviders = scopedProviders.length;
  const totalBusinesses = scopedBusinesses.length;
  const totalEnquiries = scopedEnquiries.length;
  const totalPop = allVillagesList.reduce((acc, v) => acc + (v.population || 0), 0);
  const totalProperties = properties.filter((p) => scopeMatches(p.villageId)).length;

  // Protected Route Access Guard for Super Admin
  if (!isLoggedIn || role !== 'super_admin') {
    return (
      <div className="bg-surface-bg min-h-[75vh] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full text-center border border-slate-200/90 shadow-card">
          <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto mb-4 border border-amber-200 shadow-xs">
            <Crown className="w-8 h-8 text-amber-600" />
          </div>
          <h2 className="text-xl font-black text-slate-900">
            {isTelugu ? 'రాష్ట్ర సూపర్ అడ్మిన్ లాగిన్ అవసరం' : 'Restricted State Command Portal'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
            {isTelugu
              ? 'ఈ విభాగాన్ని ఉపయోగించడానికి ఆంధ్రప్రదేశ్ రాష్ట్ర స్థాయి సూపర్ అడ్మిన్ ఆధారాలతో లాగిన్ అవ్వాలి.'
              : 'This console is strictly restricted to authorized Andhra Pradesh State Directorate administrators. Please authenticate with 2FA.'}
          </p>

          <div className="pt-6 space-y-2.5">
            <Link
              href="/admin/login?role=super_admin"
              className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-amber-400 text-xs font-black rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 border border-amber-400/30"
            >
              <LogIn className="w-4 h-4" />
              <span>{isTelugu ? 'సూపర్ అడ్మిన్ లాగిన్ పేజీకి వెళ్లండి' : 'Log In to Super Admin Console'}</span>
            </Link>

            <button
              type="button"
              onClick={() => switchRole('super_admin')}
              className="w-full py-2.5 px-4 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold rounded-xl transition-colors border border-amber-200"
            >
              ⚡ Instant Demo Super Admin Access
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface-bg pb-10 pt-4 sm:pt-6">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        
        {/* Super Admin Master Header */}
        <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-card mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-500/30 text-purple-200 border border-purple-500/40 flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isTelugu ? 'ఆంధ్రప్రదేశ్ రాష్ట్ర సమగ్ర వేదిక' : 'State-Wide Master Control Console'}</span>
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-white">
                  {allVillagesList.length} {isTelugu ? 'క్రియాశీల ప్రాంతాలు' : 'Active Local Areas'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                {t('dashboards.superAdmin.title')}
              </h1>
              <p className="text-white/80 text-xs sm:text-sm mt-1">
                {t('dashboards.superAdmin.subtitle')}
              </p>
            </div>

            {/* Village Scope Dropdown */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 min-w-[200px]">
                <span className="text-[10px] font-bold text-white/60 uppercase tracking-wider block px-1 mb-1">
                  {t('dashboards.superAdmin.viewingVillage')}
                </span>
                <CustomSelect
                  compact
                  variant="dark"
                  value={selectedVillageScope}
                  onChange={setSelectedVillageScope}
                  ariaLabel={t('dashboards.superAdmin.viewingVillage')}
                  options={[
                    { value: 'all', label: t('dashboards.superAdmin.allVillagesOption') },
                    ...allVillagesList.map((v) => ({
                      value: v.id,
                      label: isTelugu ? v.teluguName : v.name,
                    })),
                  ]}
                />
              </div>

              <button
                type="button"
                onClick={() => setShowAddVillageModal(true)}
                className="px-5 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs sm:text-sm font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-transform hover:scale-105 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>{t('dashboards.superAdmin.addVillage')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 6 High-Level Live Statistics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mb-8">
          <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/90 shadow-card">
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              {t('dashboards.superAdmin.totalVillages')}
            </span>
            <span className="text-2xl font-black text-purple-700 mt-1 block tabular-nums">
              {selectedVillageScope === 'all' ? allVillagesList.length : 1}
            </span>
            <span className="text-[10px] text-emerald-600 font-semibold">
              {selectedVillageScope === 'all' ? 'Active Hubs' : 'Filtered Hub'}
            </span>
          </div>

          <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/90 shadow-card">
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              {t('dashboards.superAdmin.totalVillageAdmins')}
            </span>
            <span className="text-2xl font-black text-indigo-700 mt-1 block tabular-nums">
              {usersLoading ? '—' : totalVillageAdmins}
            </span>
            <span className="text-[10px] text-slate-500">Assigned officers</span>
          </div>

          <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/90 shadow-card">
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              {isTelugu ? 'మొత్తం వినియోగదారులు' : 'Total Customers'}
            </span>
            <span className="text-2xl font-black text-primary mt-1 block tabular-nums">
              {usersLoading ? '—' : totalCustomers}
            </span>
            <span className="text-[10px] text-slate-500 font-semibold">Registered accounts</span>
          </div>

          <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/90 shadow-card">
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              {isTelugu ? 'సేవా నిపుణులు' : 'Providers'}
            </span>
            <span className="text-2xl font-black text-emerald-600 mt-1 block tabular-nums">
              {totalProviders}
            </span>
            <span className="text-[10px] text-emerald-600 font-semibold">Live listings</span>
          </div>

          <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/90 shadow-card">
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              {isTelugu ? 'గ్రామ దుకాణాలు' : 'Businesses'}
            </span>
            <span className="text-2xl font-black text-amber-600 mt-1 block tabular-nums">
              {totalBusinesses}
            </span>
            <span className="text-[10px] text-slate-500">Live shops</span>
          </div>

          <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/90 shadow-card">
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              {isTelugu ? 'మొత్తం విచారణలు' : 'Total Enquiries'}
            </span>
            <span className="text-2xl font-black text-rose-600 mt-1 block tabular-nums">
              {totalEnquiries}
            </span>
            <span className="text-[10px] text-emerald-600 font-semibold">
              {totalEnquiries > 0 ? `${responseRatePercent}% Responded` : 'No enquiries yet'}
            </span>
          </div>
        </div>

        {/* Navigation Tabs for Super Admin */}
        <div className="flex items-center gap-2 p-1.5 bg-white rounded-2xl border border-slate-200/90 shadow-sm mb-8 overflow-x-auto no-scrollbar scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('state_hub')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              activeTab === 'state_hub'
                ? 'bg-gradient-to-r from-purple-700 to-indigo-700 text-white shadow-sm font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Crown className="w-4 h-4 text-amber-300" />
            <span>{isTelugu ? 'రాష్ట్ర హబ్ (ప్రాంతాలు)' : 'State Hub & Coverage'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              activeTab === 'analytics'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-sm font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-emerald-400" />
            <span>{isTelugu ? 'ప్లాట్‌ఫాం విశ్లేషణలు' : 'Platform Analytics'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('customer_preview')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              activeTab === 'customer_preview'
                ? 'bg-slate-900 text-amber-300 shadow-sm font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye className="w-4 h-4 text-amber-500" />
            <span>{isTelugu ? 'కస్టమర్ హోమ్ ప్రివ్యూ' : 'Customer Home Preview'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('villages')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              activeTab === 'villages'
                ? 'bg-purple-900 text-white shadow-sm font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Landmark className="w-4 h-4" />
            <span>{t('dashboards.superAdmin.manageVillages')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('categories')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              activeTab === 'categories'
                ? 'bg-purple-900 text-white shadow-sm font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Grid className="w-4 h-4" />
            <span>{t('dashboards.superAdmin.globalCategories')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('rewards_config')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              activeTab === 'rewards_config'
                ? 'bg-amber-500 text-slate-950 shadow-sm font-black'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Gift className="w-4 h-4 text-amber-600" />
            <span>Loyalty Rewards & Audits</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-300 text-slate-950 font-black">
              {rewardConfig?.servicesRequiredCount || 10} Services
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('onboarding')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              activeTab === 'onboarding'
                ? 'bg-primary text-white shadow-sm font-black'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Users & Onboarding</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ads')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              activeTab === 'ads'
                ? 'bg-primary text-white shadow-sm font-black'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Megaphone className="w-4 h-4" />
            <span>Poster / Advertisement Management</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('memberships')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              activeTab === 'memberships'
                ? 'bg-primary text-white shadow-sm font-black'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Crown className="w-4 h-4" />
            <span>Memberships</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('payments')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              activeTab === 'payments'
                ? 'bg-primary text-white shadow-sm font-black'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <IndianRupee className="w-4 h-4" />
            <span>Payments & Refunds</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('special_offers')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              activeTab === 'special_offers'
                ? 'bg-rose-600 text-white shadow-sm font-black'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <BadgePercent className="w-4 h-4" />
            <span>Special Offers &amp; Discounts</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('support')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              activeTab === 'support'
                ? 'bg-rose-600 text-white shadow-sm font-black'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Suggestions &amp; Complaints</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              activeTab === 'audit'
                ? 'bg-primary text-white shadow-sm font-black'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Audit Trail</span>
          </button>
        </div>

        {/* TAB: SUPER ADMIN MEMBERSHIPS */}
        {activeTab === 'memberships' && <AdminMembershipsPanel mode="super_admin" />}

        {/* TAB: SUPER ADMIN PAYMENTS & REFUNDS */}
        {activeTab === 'payments' && <AdminPaymentsPanel />}

        {/* TAB: SUPER ADMIN SPECIAL OFFERS & DISCOUNTS */}
        {activeTab === 'special_offers' && <AdminSpecialOffersPanel />}

        {/* TAB: SUPER ADMIN SUGGESTIONS & COMPLAINTS */}
        {activeTab === 'support' && <AdminSupportPanel mode="super_admin" />}

        {/* TAB: SUPER ADMIN AUDIT TRAIL */}
        {activeTab === 'audit' && <AuditTrailPanel />}

        {/* TAB: SUPER ADMIN USER ONBOARDING */}
        {activeTab === 'onboarding' && <UserOnboardingPanel />}

        {/* TAB: SUPER ADMIN ADVERTISEMENT MANAGEMENT */}
        {activeTab === 'ads' && (
          <div className="space-y-6">
            <AdminPaidAdsPanel mode="super_admin" />
            <AdminAdsManager adminRole="super_admin" />
          </div>
        )}

        {/* TAB: STATE HUB — Geographical, District & Administrative Operations (Distinct from Analytics) */}
        {activeTab === 'state_hub' && (
          <div className="space-y-6">
            {/* District-Wise Regional Coverage Summary Cards */}
            <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-card space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-black uppercase tracking-wider mb-1">
                    <MapPin className="w-3 h-3" />
                    <span>Geographical & Administrative Hub</span>
                  </div>
                  <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
                    {isTelugu ? 'రాష్ట్రవ్యాప్త జిల్లాలు & స్థానిక పరిపాలనా కేంద్రాలు' : 'District Coverage, Local Hubs & Service Availability'}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    {isTelugu
                      ? 'జిల్లాల వారీగా క్రియాశీల కేంద్రాలు, నమోదైన వ్యాపారాలు, నిపుణులు మరియు సేవా లభ్యత.'
                      : 'Administrative overview across Andhra Pradesh districts, local service availability, and regional hub health.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('customer_preview')}
                  className="btn-shimmer inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-black shadow-md shrink-0"
                >
                  <Eye className="w-4 h-4" />
                  <span>Preview Customer Home</span>
                </button>
              </div>

              {/* Dynamic District Aggregated Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from(new Set(allVillagesList.map((v) => v.district))).map((districtName) => {
                  const hubs = allVillagesList.filter((v) => v.district === districtName);
                  const hubIds = new Set(hubs.map((h) => h.id));
                  const distProviders = providers.filter((p) => hubIds.has(p.villageId)).length;
                  const distBiz = businesses.filter((b) => hubIds.has(b.villageId)).length;
                  const distEnq = enquiries.filter((e) => hubIds.has(e.villageId)).length;

                  return (
                    <div
                      key={districtName}
                      className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-purple-50/70 via-white to-indigo-50/40 border border-purple-200/80 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-black text-purple-600 uppercase tracking-wider block">
                            District Zone
                          </span>
                          <h3 className="text-base font-black text-slate-900">
                            {districtName} District
                          </h3>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black border border-emerald-200">
                          {hubs.length} {hubs.length === 1 ? 'Hub' : 'Hubs'} Live
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center bg-white rounded-xl p-2.5 border border-slate-200/70 text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold block">Pros</span>
                          <span className="font-black text-emerald-700">{distProviders}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold block">Shops</span>
                          <span className="font-black text-amber-700">{distBiz}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold block">Enquiries</span>
                          <span className="font-black text-indigo-700">{distEnq}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {hubs.map((h) => (
                          <button
                            key={h.id}
                            type="button"
                            onClick={() => {
                              setSelectedVillageScope(h.id);
                              setActiveTab('customer_preview');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-primary/10 text-slate-700 hover:text-primary text-[11px] font-bold transition-colors"
                          >
                            {h.name} ↗
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Regional Administrative Benchmark Table */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-card">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                    {isTelugu ? 'ప్రాంతాల సమగ్ర పరిపాలన పట్టిక' : 'Regional Hubs Administrative Directory'}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    {isTelugu
                      ? 'ప్రతి ప్రాంతం యొక్క అడ్మిన్, నిపుణులు, దుకాణాలు & కస్టమర్ల లభ్యత'
                      : 'Inspect hub coverage, assigned administrators, business listings, and customer-side availability'}
                  </p>
                </div>

                <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl">
                  {allVillagesList.length} Local Areas in Andhra Pradesh
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="py-3.5 px-4 rounded-l-xl">Local Area & Code</th>
                      <th className="py-3.5 px-4">Mandal / District</th>
                      <th className="py-3.5 px-4">Local Admin</th>
                      <th className="py-3.5 px-4 text-center">Customers</th>
                      <th className="py-3.5 px-4 text-center">Providers</th>
                      <th className="py-3.5 px-4 text-center">Businesses</th>
                      <th className="py-3.5 px-4 text-center">Enquiries</th>
                      <th className="py-3.5 px-4 rounded-r-xl text-right">Customer View</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {allVillagesList
                      .filter((v) => selectedVillageScope === 'all' || v.id === selectedVillageScope)
                      .map((v) => (
                        <tr key={v.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-4 px-4">
                            <div className="font-extrabold text-slate-900">
                              {isTelugu ? v.teluguName : v.name}
                            </div>
                            <div className="font-mono text-[11px] text-slate-400">{v.code}</div>
                          </td>

                          <td className="py-4 px-4 text-slate-600">
                            <div>{v.mandal}</div>
                            <div className="text-[11px] text-slate-400">{v.district} District • {v.pincode}</div>
                          </td>

                          <td className="py-4 px-4">
                            <div className="font-semibold text-slate-800">{v.adminName}</div>
                            <div className="text-[11px] text-slate-400">{v.adminPhone}</div>
                          </td>

                          <td className="py-4 px-4 text-center font-bold text-slate-800 tabular-nums">
                            {adminUsers.filter((u) => u.role === 'customer' && u.villageId === v.id).length}
                          </td>

                          <td className="py-4 px-4 text-center font-bold text-emerald-700 tabular-nums">
                            {providers.filter((p) => p.villageId === v.id).length}
                          </td>

                          <td className="py-4 px-4 text-center font-bold text-amber-700 tabular-nums">
                            {businesses.filter((b) => b.villageId === v.id).length}
                          </td>

                          <td className="py-4 px-4 text-center font-bold text-purple-700 tabular-nums">
                            {enquiries.filter((e) => e.villageId === v.id).length}
                          </td>

                          <td className="py-4 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedVillageScope(v.id);
                                setActiveTab('customer_preview');
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-primary/10 hover:bg-primary text-primary hover:text-white text-[11px] font-black transition-colors"
                            >
                              <Eye className="w-3 h-3" />
                              <span>Preview Home</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB: PLATFORM ANALYTICS — Dedicated Performance, Registrations & Conversion Trends */}
        {activeTab === 'analytics' && (
          <AnalyticsDashboardView
            isSuperAdmin={true}
            initialVillageScope={selectedVillageScope}
          />
        )}

        {/* TAB: CUSTOMER HOME SCREEN PREVIEW (Super Admin Scoped View) */}
        {activeTab === 'customer_preview' && (
          <CustomerHomePreview
            scopeVillageId={selectedVillageScope}
            onScopeChange={setSelectedVillageScope}
            allowScopeSelect={true}
          />
        )}

        {/* Tab 2: Village Management */}
        {activeTab === 'villages' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                {isTelugu ? 'ప్రాంతాల జాబితా & నిర్వాహకుల నిర్వహణ' : 'Local Area Management & Administrator Assignment'}
              </h2>
              <button
                type="button"
                onClick={() => setShowAddVillageModal(true)}
                className="px-4 py-2 bg-primary text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow"
              >
                <Plus className="w-4 h-4" />
                <span>{t('dashboards.superAdmin.addVillage')}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {allVillagesList.map((v) => (
                <div key={v.id} className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-card space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-extrabold text-lg text-slate-900">
                        {isTelugu ? v.teluguName : v.name}
                        <span className="text-xs text-slate-400 font-normal ml-1">({v.name})</span>
                      </h3>
                      <p className="text-xs text-slate-500">{v.mandal}, {v.district} • {v.pincode}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {v.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl text-xs space-y-1">
                    <span className="text-slate-400 font-bold uppercase">{isTelugu ? 'కేటాయించిన లోకల్ అడ్మిన్:' : 'Assigned Local Admin:'}</span>
                    <p className="font-bold text-slate-900">{v.adminName}</p>
                    <p className="text-slate-500">Phone: {v.adminPhone}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs pt-2 border-t border-slate-100">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Providers</span>
                      <span className="font-bold text-slate-900">{v.registeredCount.providers}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Shops</span>
                      <span className="font-bold text-slate-900">{v.registeredCount.businesses}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Enquiries</span>
                      <span className="font-bold text-slate-900">{v.registeredCount.enquiries}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Global Categories */}
        {activeTab === 'categories' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-card">
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight mb-4">
              {t('dashboards.superAdmin.globalCategories')}
            </h2>
            <p className="text-sm text-slate-500 mb-6">
              {isTelugu 
                ? 'ఆంధ్రప్రదేశ్ రాష్ట్రవ్యాప్తంగా వర్తించే ప్రామాణిక సేవా కేటగిరీలు' 
                : 'Master categories configured by Super Admin, available across all local areas'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {MOCK_CATEGORIES.map((c) => (
                <div key={c.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80">
                  <h4 className="font-bold text-sm text-slate-900">
                    {isTelugu ? c.teluguName : c.name}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {c.description}
                  </p>
                  <span className="inline-block mt-2 text-[11px] font-bold text-primary">
                    {c.popularServices.length} sub-services
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Loyalty Rewards Engine & Statewide Audits */}
        {activeTab === 'rewards_config' && (
          <div className="space-y-6">
            <AdminRewardManagementPanel />
            
            {/* Global Engine Configuration Form */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-card">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-400 text-slate-950">
                      Master Loyalty Engine Policy
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                      Statewide Active
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-slate-900 mt-2">
                    Monthly 10 Services Loyalty Reward Rules
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Controls customer eligibility thresholds, monthly calendar reset schedules, and mandatory provider confirmation rules.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    updateRewardConfig({
                      servicesRequiredCount: Number(servicesThreshold),
                      resetDayOfMonth: Number(resetDay),
                      enabled: loyaltyEnabled,
                    });
                    showToast('success', 'Policy Updated', 'Master Loyalty Policy configuration updated successfully!');
                  }}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black rounded-xl shadow-xs transition-colors shrink-0 flex items-center gap-2"
                >
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Save Engine Settings</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Services Required Count per Month
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={servicesThreshold}
                    onChange={(e) => setServicesThreshold(Number(e.target.value))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    Customers must complete exactly this number of verified services within a calendar month to claim.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Monthly Reset Calendar Day
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={28}
                    value={resetDay}
                    onChange={(e) => setResetDay(Number(e.target.value))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    Day 1 of every month resets counts back to 0 while archiving prior vouchers.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Program Status
                  </label>
                  <button
                    type="button"
                    onClick={() => setLoyaltyEnabled(!loyaltyEnabled)}
                    className={`w-full p-3 rounded-xl border text-sm font-black transition-all flex items-center justify-between ${
                      loyaltyEnabled
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-rose-50 border-rose-300 text-rose-800'
                    }`}
                  >
                    <span>{loyaltyEnabled ? 'Active & Enforcing' : 'Program Paused'}</span>
                    <span className={`w-3 h-3 rounded-full ${loyaltyEnabled ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  </button>
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    Strict audit enforces: Provider Confirmation checkbox = true, and actualAmount &gt; 0.
                  </p>
                </div>
              </div>
            </div>

            {/* Rewards Catalog & Allocation */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-card">
              <h3 className="text-lg font-black text-slate-900 mb-1 flex items-center gap-2">
                <Gift className="w-5 h-5 text-amber-500" />
                <span>Rewards Catalog & Partner Workshop Fulfillment Inventory</span>
              </h3>
              <p className="text-xs text-slate-500 mb-6">
                Active loyalty catalog offerings unlocked once 10 completed services are verified.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {rewardDefinitions.map((reward) => {
                  const iconStyle = getCategoryStyle(reward.icon);
                  return (
                  <div
                    key={reward.id}
                    className="p-5 rounded-3xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className={`w-12 h-12 rounded-2xl ${iconStyle.iconGradient} text-slate-800 flex items-center justify-center shadow-sm border border-slate-200/70`}>
                          <CategoryServiceIcon iconName={reward.icon} className="w-7 h-7" />
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-black ${
                          reward.active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {reward.active ? 'Active' : 'Disabled'}
                        </span>
                      </div>
                      <h4 className="text-base font-black text-slate-900">{isTelugu ? reward.teluguName : reward.name}</h4>
                      <p className="text-xs text-slate-600 mt-1">{isTelugu ? reward.teluguDescription : reward.description}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200 text-xs space-y-2">
                      <div className="flex justify-between font-bold">
                        <span className="text-slate-500">Customer Cost:</span>
                        <span className="text-emerald-700 font-black">FREE</span>
                      </div>
                      <div className="flex justify-between font-bold">
                        <span className="text-slate-500">Voucher Validity:</span>
                        <span className="text-slate-900">60 Days</span>
                      </div>
                      <div className="flex justify-between font-bold">
                        <span className="text-slate-500">Available Stock:</span>
                        <span className="text-emerald-700 font-black">{reward.inventoryCount} Units</span>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const nextActive = !reward.active;
                          try {
                            const res = await fetch('/api/rewards', {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                action: 'toggle_reward',
                                rewardId: reward.id,
                                active: nextActive,
                              }),
                            });
                            if (!res.ok) {
                              showToast('error', 'Update Failed', 'Could not update reward status on server.');
                              return;
                            }
                            updateRewardDefinition(reward.id, { active: nextActive });
                            showToast('info', 'Reward Status Updated', `"${reward.name}" is now ${nextActive ? 'Active' : 'Disabled'}`);
                          } catch {
                            showToast('error', 'Network Error', 'Unable to update reward status right now.');
                          }
                        }}
                        className="w-full mt-2 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-800 text-xs font-bold transition-colors"
                      >
                        {reward.active ? 'Disable Reward' : 'Enable Reward'}
                      </button>
                    </div>
                  </div>
                );
                })}
              </div>
            </div>

            {/* Audit Trail Log */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 mb-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-indigo-600" />
                    <span>Real-Time Statewide Loyalty Audit Trail</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Immutable event log capturing all claim creations, admin approvals, rejections, and redemptions.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <CalendarMonthFilter
                    value={auditMonthKey}
                    onChange={setAuditMonthKey}
                    isTelugu={isTelugu}
                  />
                  <span className="px-2.5 py-1 rounded-full text-xs font-black bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {rewardAuditLogs.filter((l) => matchesCalendarMonth(auditMonthKey, { dateStrings: [l.timestamp] })).length} Events
                  </span>
                </div>
              </div>

              {/* Mobile Stacked Cards */}
              <div className="md:hidden space-y-2.5">
                {rewardAuditLogs
                  .filter((log) => matchesCalendarMonth(auditMonthKey, { dateStrings: [log.timestamp] }))
                  .map((log) => (
                    <div key={log.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          log.action === 'CLAIM_APPROVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : log.action === 'REWARD_REDEEMED'
                            ? 'bg-blue-100 text-blue-800'
                            : log.action === 'CLAIM_REJECTED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-900'
                        }`}>
                          {log.action.replace('_', ' ')}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500">{log.timestamp}</span>
                      </div>
                      <p className="font-bold text-slate-900 break-words">{log.actor}</p>
                      <p className="text-[11px] text-slate-600 break-words">{log.details}</p>
                      {log.claimId && (
                        <p className="font-mono text-[10px] font-bold text-slate-500">{log.claimId}</p>
                      )}
                    </div>
                  ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider bg-slate-50/60">
                      <th className="py-2.5 px-3">Timestamp</th>
                      <th className="py-2.5 px-3">Event Action</th>
                      <th className="py-2.5 px-3">Claim ID</th>
                      <th className="py-2.5 px-3">Actor / Admin</th>
                      <th className="py-2.5 px-3">Audit Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {rewardAuditLogs
                      .filter((log) => matchesCalendarMonth(auditMonthKey, { dateStrings: [log.timestamp] }))
                      .map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50">
                        <td className="py-3 px-3 font-mono text-slate-500">{log.timestamp}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                            log.action === 'CLAIM_APPROVED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : log.action === 'REWARD_REDEEMED'
                              ? 'bg-blue-100 text-blue-800'
                              : log.action === 'CLAIM_REJECTED'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-900'
                          }`}>
                            {log.action.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-slate-800">{log.claimId || '—'}</td>
                        <td className="py-3 px-3 font-bold text-slate-900">{log.actor}</td>
                        <td className="py-3 px-3 text-slate-600 max-w-xs truncate">{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* Add Village Modal */}
        {showAddVillageModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-slate-100 shadow-2xl">
              <h3 className="text-xl font-extrabold text-slate-900 mb-1">
                {isTelugu ? 'కొత్త ప్రాంతాన్ని జోడించండి' : 'Add New Local Area to Platform'}
              </h3>
              <p className="text-xs text-slate-500 mb-6">
                {isTelugu ? 'ఆంధ్రప్రదేశ్ లోని కొత్త ప్రాంతాన్ని మరియు అడ్మిన్‌ను నమోదు చేయండి' : 'Configure local boundaries and assign an official Local Admin'}
              </p>

              <form onSubmit={handleAddVillage} className="space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Local Area Name (English) *
                  </label>
                  <input
                    type="text"
                    value={newVillageName}
                    onChange={(e) => setNewVillageName(e.target.value)}
                    placeholder="e.g. Bapatla Rural"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    ప్రాంతం పేరు (తెలుగు) *
                  </label>
                  <input
                    type="text"
                    value={newVillageTelugu}
                    onChange={(e) => setNewVillageTelugu(e.target.value)}
                    placeholder="ఉదా: బాపట్ల గ్రామీణ"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Mandal *
                    </label>
                    <input
                      type="text"
                      value={newVillageMandal}
                      onChange={(e) => setNewVillageMandal(e.target.value)}
                      placeholder="e.g. Bapatla"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                      PIN Code *
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={newVillagePincode}
                      onChange={(e) => setNewVillagePincode(e.target.value)}
                      placeholder="522101"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Assign Local Admin Name *
                  </label>
                  <input
                    type="text"
                    value={newVillageAdmin}
                    onChange={(e) => setNewVillageAdmin(e.target.value)}
                    placeholder="e.g. K. Prasad Rao"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                    required
                  />
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowAddVillageModal(false)}
                    className="flex-1 py-2.5 bg-slate-100 rounded-xl font-bold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-primary text-white rounded-xl font-bold shadow"
                  >
                    Create Local Area
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default function SuperAdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface-bg flex items-center justify-center p-4 text-xs font-bold text-slate-500">
          Loading Super Admin Console...
        </div>
      }
    >
      <SuperAdminDashboardContent />
    </Suspense>
  );
}

