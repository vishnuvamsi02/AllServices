'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { MOCK_VILLAGES } from '@/data/mockData';
import { RewardClaim, SupportTicket } from '@/data/types';
import { AnalyticsDashboardView } from '@/components/admin/AnalyticsDashboardView';
import { AdminAdsManager } from '@/components/admin/AdminAdsManager';
import { UserOnboardingPanel } from '@/components/admin/UserOnboardingPanel';
import { AuditTrailPanel } from '@/components/admin/AuditTrailPanel';
import { AdminMembershipsPanel } from '@/components/admin/AdminMembershipsPanel';
import { AdminPaidAdsPanel } from '@/components/admin/AdminPaidAdsPanel';
import { AdminPaymentsPanel } from '@/components/admin/AdminPaymentsPanel';
import { AdminSupportPanel } from '@/components/admin/AdminSupportPanel';
import { AdminRewardManagementPanel } from '@/components/admin/AdminRewardManagementPanel';
import { SpecialOffersBanner } from '@/components/offers/SpecialOffersBanner';
import { RedeemCustomerCouponCard } from '@/components/rewards/RedeemCustomerCouponCard';
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon';
import { CalendarMonthFilter } from '@/components/common/CalendarMonthFilter';
import { CustomSelect } from '@/components/common/CustomSelect';
import { matchesCalendarMonth } from '@/utils/dateFilter';
import {
  Landmark,
  Crown,
  ShieldCheck,
  Users,
  Wrench,
  Store,
  Building,
  MessageSquare,
  CheckCircle,
  XCircle,
  FileText,
  AlertCircle,
  Lock,
  Gift,
  Award,
  CheckCircle2,
  Clock,
  Eye,
  Check,
  X,
  Receipt,
  Car,
  Filter,
  PackageCheck,
  HelpCircle,
  Send,
  Paperclip,
  Phone,
  MessageCircle,
  AlertTriangle,
  Flame,
  CheckSquare,
  BarChart3,
  TrendingUp,
  LogIn,
  Search,
  Star,
} from 'lucide-react';

function VillageAdminDashboardContent() {
  const { t, isTelugu } = useLanguage();
  const { currentUser, role, isLoggedIn, switchRole } = useAuth();
  const searchParams = useSearchParams();
  const {
    pendingApprovals,
    approvePendingItem,
    rejectPendingItem,
    enquiries,
    providers,
    businesses,
    rewardClaims,
    adminApproveRewardClaim,
    adminRejectRewardClaim,
    markRewardRedeemed,
    serviceCompletions,
    supportTickets,
    updateSupportTicket,
  } = useMarketplace();

  // Live users scoped to this Local Admin's hub (enforced server-side by /api/admin/users)
  const [hubUsers, setHubUsers] = useState<Array<{ id: string; role: string; villageId?: string }>>([]);
  const [hubUsersLoading, setHubUsersLoading] = useState(false);

  useEffect(() => {
    if (!isLoggedIn || (role !== 'village_admin' && role !== 'super_admin')) return;
    let active = true;
    const loadHubUsers = async () => {
      setHubUsersLoading(true);
      try {
        const res = await fetch('/api/admin/users', { cache: 'no-store' });
        const data = await res.json();
        if (active && res.ok && Array.isArray(data.items)) {
          setHubUsers(data.items);
        }
      } catch {
        // leave current state intact on network error
      } finally {
        if (active) setHubUsersLoading(false);
      }
    };
    void loadHubUsers();
    return () => {
      active = false;
    };
  }, [isLoggedIn, role]);

  // Active admin tab
  const [adminTab, setAdminTab] = useState<'rewards' | 'approvals' | 'enquiries' | 'support' | 'analytics' | 'ads' | 'users' | 'memberships' | 'payments' | 'audit'>('rewards');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['rewards', 'approvals', 'enquiries', 'support', 'analytics', 'ads', 'users', 'memberships', 'payments', 'audit'].includes(tabParam)) {
      setAdminTab(tabParam as any);
    }
  }, [searchParams]);

  // Strict village data isolation: Derives village from logged in admin's account
  const assignedVillageId = currentUser?.villageId || 'v_kaza';
  const village = MOCK_VILLAGES.find((v) => v.id === assignedVillageId) || MOCK_VILLAGES[0];
  const [rewardFilter, setRewardFilter] = useState<'all' | 'pending_admin_approval' | 'approved' | 'redeemed' | 'rejected'>('all');
  const [rewardTypeFilter, setRewardTypeFilter] = useState<'all' | 'bike_wash' | 'ac' | 'tank' | 'biryani'>('all');
  const [claimSearch, setClaimSearch] = useState<string>('');
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('all');

  // Support tickets filter & resolution modal state
  const [ticketFilter, setTicketFilter] = useState<'all' | 'submitted' | 'in_progress' | 'resolved'>('all');
  const [ticketSearch, setTicketSearch] = useState('');
  const [activeTicketForModal, setActiveTicketForModal] = useState<SupportTicket | null>(null);
  const [resolutionReplyText, setResolutionReplyText] = useState('');
  const [resolutionStatus, setResolutionStatus] = useState<'resolved' | 'in_progress'>('resolved');

  // Inspection modal
  const [inspectClaim, setInspectClaim] = useState<RewardClaim | null>(null);

  // Reject modal
  const [rejectingClaimId, setRejectingClaimId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // Only show pending approvals strictly for this village
  const villageApprovals = pendingApprovals.filter((a) => a.villageId === village.id);

  // Only show enquiries strictly for this village filtered by calendar month
  const villageEnquiries = enquiries.filter(
    (e) =>
      e.villageId === village.id &&
      matchesCalendarMonth(selectedMonthKey, { dateStrings: [e.completedAt, e.bookingDate, e.createdAt] })
  );

  // Top 5 live hub-scoped statistics
  const hubCustomerCount = hubUsers.filter((u) => u.role === 'customer' && (!u.villageId || u.villageId === village.id)).length;
  const hubProviderCount = providers.filter((p) => p.villageId === village.id).length;
  const hubBusinessCount = businesses.filter((b) => b.villageId === village.id).length;

  // Filter reward claims by hub isolation, status, reward category, search query & calendar month
  const filteredClaims = rewardClaims.filter((claim) => {
    if ((claim as { villageId?: string }).villageId && (claim as { villageId?: string }).villageId !== village.id) {
      return false;
    }
    if (!matchesCalendarMonth(selectedMonthKey, { month: claim.month, year: claim.year, dateStrings: [claim.requestedAt] })) {
      return false;
    }
    if (rewardFilter !== 'all' && claim.status !== rewardFilter) {
      return false;
    }
    const rTitle = `${claim.rewardTitle || claim.rewardName}`.toLowerCase();
    if (rewardTypeFilter === 'bike_wash' && !rTitle.includes('bike')) return false;
    if (rewardTypeFilter === 'ac' && !rTitle.includes('ac')) return false;
    if (rewardTypeFilter === 'tank' && !rTitle.includes('tank')) return false;
    if (rewardTypeFilter === 'biryani' && !rTitle.includes('biryani')) return false;

    if (claimSearch.trim()) {
      const q = claimSearch.toLowerCase();
      return (
        claim.id.toLowerCase().includes(q) ||
        claim.uniqueClaimId.toLowerCase().includes(q) ||
        claim.customerName.toLowerCase().includes(q) ||
        claim.customerPhone.includes(q) ||
        rTitle.includes(q)
      );
    }
    return true;
  });

  const handleConfirmReject = () => {
    if (!rejectingClaimId || !rejectionReason.trim()) return;
    adminRejectRewardClaim(rejectingClaimId, rejectionReason, village.adminName || 'Local Admin');
    setRejectingClaimId(null);
    setRejectionReason('');
    if (inspectClaim?.id === rejectingClaimId) {
      setInspectClaim(null);
    }
  };

  const handleApprove = (claimId: string) => {
    adminApproveRewardClaim(claimId, village.adminName || 'Local Admin');
    if (inspectClaim?.id === claimId) {
      setInspectClaim(null);
    }
  };

  const handleRedeem = (claimId: string) => {
    markRewardRedeemed(claimId, `${village.name} A to Z Services Hub`);
  };

  // Filter support tickets
  const filteredTickets = supportTickets.filter((ticket) => {
    if (ticketFilter !== 'all' && ticket.status !== ticketFilter) return false;
    if (ticketSearch.trim()) {
      const q = ticketSearch.toLowerCase();
      return (
        ticket.ticketCode.toLowerCase().includes(q) ||
        ticket.customerName.toLowerCase().includes(q) ||
        ticket.subject.toLowerCase().includes(q) ||
        ticket.customerPhone.includes(q) ||
        (ticket.villageName && ticket.villageName.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleOpenResolveModal = (ticket: SupportTicket) => {
    setActiveTicketForModal(ticket);
    setResolutionReplyText(ticket.adminResponse || '');
    setResolutionStatus('resolved');
  };

  const handleConfirmResolution = () => {
    if (!activeTicketForModal || !resolutionReplyText.trim()) return;
    updateSupportTicket(
      activeTicketForModal.id,
      {
        status: resolutionStatus,
        adminResponse: resolutionReplyText.trim(),
        resolvedBy: `${village.name} Administration (${village.adminName || 'Admin Officer'})`,
      },
      village.adminName || 'Village Admin'
    );
    setActiveTicketForModal(null);
    setResolutionReplyText('');
  };

  const handleQuickMarkInProgress = (ticketId: string) => {
    updateSupportTicket(
      ticketId,
      {
        status: 'in_progress',
      },
      village.adminName || 'Village Admin'
    );
  };

  const claimStatusBadge = (status: RewardClaim['status']) => {
    switch (status) {
      case 'pending_admin_approval':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-100 text-amber-900 flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-600" />
            <span>Pending Verification</span>
          </span>
        );
      case 'approved':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Voucher Active</span>
          </span>
        );
      case 'redeemed':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-200 text-slate-800 flex items-center gap-1">
            <PackageCheck className="w-3 h-3 text-slate-600" />
            <span>Redeemed & Delivered</span>
          </span>
        );
      case 'rejected':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 flex items-center gap-1">
            <XCircle className="w-3 h-3 text-rose-600" />
            <span>Rejected</span>
          </span>
        );
    }
  };

  // Protected Route Access Guard
  if (!isLoggedIn || (role !== 'village_admin' && role !== 'super_admin')) {
    return (
      <div className="bg-surface-bg min-h-[75vh] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full text-center border border-slate-200/90 shadow-card">
          <div className="w-16 h-16 rounded-3xl bg-indigo-50 text-indigo-700 flex items-center justify-center mx-auto mb-4 border border-indigo-100 shadow-xs">
            <Landmark className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-slate-900">
            {isTelugu ? 'లోకల్ అడ్మిన్ లాగిన్ అవసరం' : 'Restricted Local Admin Portal'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
            {isTelugu
              ? 'ఈ విభాగాన్ని ఉపయోగించడానికి అధికారిక లోకల్ అడ్మిన్ ఖాతాతో లాగిన్ అవ్వాలి.'
              : 'This area is restricted to authorized Local Administrators. Please log in with your official administrator credentials.'}
          </p>

          <div className="pt-6 space-y-2.5">
            <Link
              href="/admin/login?role=village_admin"
              className="w-full py-3 px-4 bg-primary hover:bg-primary-hover text-white text-xs font-black rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>{isTelugu ? 'అడ్మిన్ లాగిన్ పేజీకి వెళ్లండి' : 'Log In to Local Admin Portal'}</span>
            </Link>

            <button
              type="button"
              onClick={() => switchRole('village_admin')}
              className="w-full py-2.5 px-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 text-xs font-bold rounded-xl transition-colors border border-indigo-200"
            >
              ⚡ Instant Demo Local Admin Access
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface-bg pb-16 pt-4 sm:pt-6">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        
        {/* Dynamic Targeted Special Offers & Discounts */}
        <SpecialOffersBanner compact />

        {/* Village Admin Header with Strict Data Isolation Notice */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-card mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/20 text-white flex items-center gap-1.5">
                  <Landmark className="w-3.5 h-3.5" />
                  <span>{isTelugu ? 'లోకల్ నిర్వాహక పోర్టల్' : 'Local Administration'}</span>
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-slate-950 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" />
                  <span>{isTelugu ? 'పరిమిత ప్రాప్యత (Isolated)' : 'Strict Local Isolation'}</span>
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-400 text-slate-950 flex items-center gap-1">
                  <Gift className="w-3.5 h-3.5" />
                  <span>Loyalty Rewards Authority</span>
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                {isTelugu ? `${village.teluguName} లోకల్ కమాండ్ సెంటర్` : `${village.name} Local Admin Command Center`}
              </h1>

              <p className="text-white/80 text-xs sm:text-sm mt-1">
                {isTelugu 
                  ? `పరిపాలనా అధికారి: ${village.adminName} • ఫోన్: ${village.adminPhone} • పిన్‌కోడ్: ${village.pincode}` 
                  : `Assigned Administrator: ${village.adminName} • Mandal: ${village.mandal} • PIN: ${village.pincode}`}
              </p>
            </div>

            <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md text-right shrink-0">
              <span className="text-[11px] font-bold text-white/70 uppercase tracking-wider block">
                {t('dashboards.villageAdmin.villageLabel')}
              </span>
              <span className="text-2xl font-black text-amber-300">
                {isTelugu ? village.teluguName : village.name}
              </span>
              <span className="text-xs text-white/80 block mt-0.5">
                {village.district} District, AP
              </span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-2 text-xs text-indigo-200">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Strict counting audit active: Only bookings with provider confirmation and billed amount qualify for monthly loyalty rewards.</span>
          </div>
        </div>

        {/* Top 5 Live Village Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-5 mb-6">
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-card">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
              <Gift className="w-5 h-5" />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Reward Claims
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 block tabular-nums">
              {filteredClaims.length}
            </span>
          </div>

          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-card">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider block">
              {t('dashboards.villageAdmin.totalCustomers')}
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 block tabular-nums">
              {hubUsersLoading ? '—' : hubCustomerCount}
            </span>
          </div>

          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-card">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
              <Wrench className="w-5 h-5" />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider block">
              {t('dashboards.villageAdmin.totalProviders')}
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 block tabular-nums">
              {hubProviderCount}
            </span>
          </div>

          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-card">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
              <Store className="w-5 h-5" />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider block">
              {t('dashboards.villageAdmin.totalBusinesses')}
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 block tabular-nums">
              {hubBusinessCount}
            </span>
          </div>

          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-card col-span-2 lg:col-span-1">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Pending Approvals
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 block tabular-nums">
              {villageApprovals.length}
            </span>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex items-center gap-2 p-1.5 bg-white rounded-2xl border border-slate-200/90 shadow-xs mb-6 overflow-x-auto no-scrollbar scrollbar-none">
          <button
            type="button"
            onClick={() => setAdminTab('rewards')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              adminTab === 'rewards'
                ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Gift className="w-4 h-4 text-amber-600" />
            <span>Monthly Reward Claims ({rewardClaims.length})</span>
            {rewardClaims.some(c => c.status === 'pending_admin_approval') && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setAdminTab('approvals')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              adminTab === 'approvals'
                ? 'bg-primary text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Local Registrations ({villageApprovals.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setAdminTab('enquiries')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              adminTab === 'enquiries'
                ? 'bg-primary text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Local Bookings & Enquiries ({villageEnquiries.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setAdminTab('support')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              adminTab === 'support'
                ? 'bg-rose-600 text-white shadow-xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Customer Grievances & Support ({supportTickets.length})</span>
            {supportTickets.some((t) => t.status === 'submitted' || t.priority === 'urgent') && (
              <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setAdminTab('analytics')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              adminTab === 'analytics'
                ? 'bg-emerald-600 text-white shadow-xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Local Analytics & Growth</span>
          </button>

          <button
            type="button"
            onClick={() => setAdminTab('ads')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              adminTab === 'ads'
                ? 'bg-primary text-white shadow-xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Star className="w-4 h-4" />
            <span>Poster / Advertisement Management</span>
          </button>

          <button
            type="button"
            onClick={() => setAdminTab('users')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              adminTab === 'users'
                ? 'bg-primary text-white shadow-xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Users & Logins</span>
          </button>

          <button
            type="button"
            onClick={() => setAdminTab('memberships')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              adminTab === 'memberships'
                ? 'bg-primary text-white shadow-xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Crown className="w-4 h-4" />
            <span>Memberships</span>
          </button>

          <button
            type="button"
            onClick={() => setAdminTab('payments')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              adminTab === 'payments'
                ? 'bg-primary text-white shadow-xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>Payments</span>
          </button>

          <button
            type="button"
            onClick={() => setAdminTab('audit')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              adminTab === 'audit'
                ? 'bg-primary text-white shadow-xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Audit Trail</span>
          </button>
        </div>

        {/* TAB: LOCAL ADMIN MEMBERSHIPS */}
        {adminTab === 'memberships' && <AdminMembershipsPanel mode="village_admin" />}

        {/* TAB: LOCAL ADMIN PAYMENTS */}
        {adminTab === 'payments' && <AdminPaymentsPanel />}

        {/* TAB: LOCAL ADMIN AUDIT TRAIL */}
        {adminTab === 'audit' && <AuditTrailPanel />}

        {/* TAB: LOCAL ADMIN USERS & LOGINS */}
        {adminTab === 'users' && (
          <UserOnboardingPanel mode="village_admin" assignedVillageId={village.id} />
        )}

        {/* TAB: LOCAL ADMIN POSTER / ADVERTISEMENT MANAGEMENT */}
        {adminTab === 'ads' && (
          <div className="space-y-6">
            <AdminPaidAdsPanel mode="village_admin" />
            <AdminAdsManager adminRole="village_admin" assignedVillageId={village.id} />
          </div>
        )}

        {/* TAB 1: MONTHLY REWARD CLAIMS VERIFICATION (Req #7: Redesigned Individual Cards + Multi-Attribute Filters) */}
        {adminTab === 'rewards' && (
          <div className="space-y-4">
            <AdminRewardManagementPanel />
            {/* Header + Multi-Attribute Filter Card */}
            <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/90 shadow-card space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-slate-900">
                      Customer Loyalty Reward Claims Verification
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Verify all 10 completed service records, issue vouchers, or track reward delivery.
                    </p>
                  </div>
                </div>

                <CalendarMonthFilter
                  value={selectedMonthKey}
                  onChange={setSelectedMonthKey}
                  isTelugu={isTelugu}
                />
              </div>

              {/* Search, Category & Status Filter Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-3 border-t border-slate-100">
                <div className="sm:col-span-7 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={claimSearch}
                    onChange={(e) => setClaimSearch(e.target.value)}
                    placeholder="Search Claim ID, Customer Name, Phone..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="sm:col-span-5">
                  <CustomSelect
                    compact
                    value={rewardTypeFilter}
                    onChange={(val) => setRewardTypeFilter(val as typeof rewardTypeFilter)}
                    ariaLabel="Filter by reward category"
                    options={[
                      { value: 'all', label: 'Category: All Rewards' },
                      { value: 'bike_wash', label: 'Reward: Bike Wash' },
                      { value: 'ac', label: 'Reward: Basic AC Cleaning' },
                      { value: 'tank', label: 'Reward: Basic Water Tank Cleaning' },
                      { value: 'biryani', label: 'Reward: Biryani' },
                    ]}
                  />
                </div>
              </div>

              {/* Status Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {[
                  { id: 'all' as const, label: `All (${rewardClaims.length})`, active: 'bg-slate-900 text-white border-slate-900' },
                  { id: 'pending_admin_approval' as const, label: `Pending Approval (${rewardClaims.filter(c => c.status === 'pending_admin_approval').length})`, active: 'bg-amber-500 text-slate-950 border-amber-500' },
                  { id: 'approved' as const, label: `Voucher Active (${rewardClaims.filter(c => c.status === 'approved').length})`, active: 'bg-emerald-600 text-white border-emerald-600' },
                  { id: 'redeemed' as const, label: `Redeemed (${rewardClaims.filter(c => c.status === 'redeemed').length})`, active: 'bg-indigo-600 text-white border-indigo-600' },
                  { id: 'rejected' as const, label: `Rejected (${rewardClaims.filter(c => c.status === 'rejected').length})`, active: 'bg-rose-600 text-white border-rose-600' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setRewardFilter(f.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border transition-all shrink-0 ${
                      rewardFilter === f.id
                        ? `${f.active} shadow-xs`
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Individual Structured Claim Cards (Zero Cramped Table Wrapping!) */}
            {filteredClaims.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-slate-200/90 shadow-card space-y-2">
                <Award className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-600">
                  No reward claim records match the selected filters.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredClaims.map((claim) => (
                  <div
                    key={claim.id}
                    className="card-interactive bg-white rounded-3xl border border-slate-200/90 shadow-card hover:shadow-xl overflow-hidden flex flex-col justify-between"
                  >
                    {/* Card Status Top Strip */}
                    <div
                      className={`h-1.5 ${
                        claim.status === 'pending_admin_approval'
                          ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                          : claim.status === 'approved'
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                          : claim.status === 'redeemed'
                          ? 'bg-gradient-to-r from-indigo-500 to-purple-500'
                          : 'bg-gradient-to-r from-rose-500 to-red-500'
                      }`}
                    />

                    <div className="p-4 sm:p-5 space-y-3.5">
                      {/* Row 1: ID + Qualifying Period + Status */}
                      <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-[11px] font-black text-slate-800 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200/80 whitespace-nowrap">
                            {claim.id}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 text-[11px] font-black border border-blue-200/70 whitespace-nowrap">
                            Period: {claim.month}/{claim.year}
                          </span>
                        </div>
                        {claimStatusBadge(claim.status)}
                      </div>

                      {/* Row 2: Customer Tile + Chosen Reward Tile */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 flex flex-col justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                              Customer Details
                            </span>
                            <h4 className="text-sm font-black text-slate-900 leading-snug mt-0.5">
                              {claim.customerName}
                            </h4>
                          </div>
                          <p className="text-xs font-bold text-slate-600 flex items-center gap-1.5 whitespace-nowrap">
                            <Phone className="w-3.5 h-3.5 text-primary shrink-0" />
                            <span className="tabular-nums">+91 {claim.customerPhone}</span>
                          </p>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50/85 to-white border border-emerald-200/80 flex flex-col justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-black text-emerald-700 uppercase tracking-wider block">
                              Reward Chosen
                            </span>
                            <h4 className="text-sm font-black text-slate-900 leading-snug mt-0.5">
                              {claim.rewardTitle || claim.rewardName}
                            </h4>
                          </div>
                          <div className="flex items-center justify-between flex-wrap gap-1.5">
                            <span className="text-[11px] font-extrabold text-emerald-700 whitespace-nowrap">
                              Free Loyalty Reward
                            </span>
                            {(claim.voucherCode || claim.redemptionCode) && (
                              <span className="font-mono font-black text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300/80 text-[11px] whitespace-nowrap">
                                {claim.voucherCode || claim.redemptionCode}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Row 3: Inspect Proof + Action Buttons */}
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setInspectClaim(claim)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-black text-xs border border-indigo-200/80 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect {claim.contributingBookingsCount || 10} Services</span>
                        </button>

                        <div className="flex items-center flex-wrap gap-2">
                          {claim.status === 'pending_admin_approval' && (
                            <>
                              <button
                                type="button"
                                onClick={() => setRejectingClaimId(claim.id)}
                                className="px-3 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 font-bold text-xs transition-colors"
                              >
                                Reject
                              </button>
                              <button
                                type="button"
                                onClick={() => handleApprove(claim.id)}
                                className="btn-shimmer px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-xs transition-colors"
                              >
                                Approve & Issue
                              </button>
                            </>
                          )}

                          {claim.status === 'approved' && (
                            <button
                              type="button"
                              onClick={() => handleRedeem(claim.id)}
                              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs shadow-xs transition-colors flex items-center gap-1.5"
                            >
                              <PackageCheck className="w-3.5 h-3.5 text-amber-400" />
                              <span>Mark Delivered</span>
                            </button>
                          )}

                          {claim.status === 'redeemed' && (
                            <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                              Fulfilled: {claim.fulfilledBy || claim.redeemedBy || 'Workshop'}
                            </span>
                          )}

                          {claim.status === 'rejected' && (
                            <span className="text-[11px] text-rose-600 italic font-medium">
                              {claim.rejectionReason || claim.rejectedReason || 'Rejected'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PENDING REGISTRATIONS */}
        {adminTab === 'approvals' && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                  {t('dashboards.villageAdmin.pendingApprovals')}
                </h2>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                {villageApprovals.length} {isTelugu ? 'ఆమోదం కోసం' : 'Pending'}
              </span>
            </div>

            {villageApprovals.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">
                  {isTelugu ? 'అన్ని దరఖాస్తులు ఆమోదించబడ్డాయి!' : 'All applications approved!'}
                </p>
                <p className="text-xs text-slate-400">
                  {isTelugu ? 'ప్రస్తుతం ఎలాంటి పెండింగ్ దరఖాస్తులు లేవు.' : 'No pending registrations for this local area.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {villageApprovals.map((appr) => (
                  <div
                    key={appr.id}
                    className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800 uppercase">
                          {appr.type}
                        </span>
                        <h3 className="font-bold text-sm text-slate-900 mt-1">
                          {appr.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {appr.category} • {appr.phone} • {appr.submittedAt}
                        </p>
                      </div>

                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200">
                        {appr.aadhaarProof}
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/60">
                      <button
                        type="button"
                        onClick={() => rejectPendingItem(appr.id)}
                        className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold flex items-center gap-1 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{t('dashboards.villageAdmin.reject')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => approvePendingItem(appr.id)}
                        className="px-4 py-1.5 rounded-xl bg-secondary hover:bg-secondary-hover text-white text-xs font-bold flex items-center gap-1 shadow-sm transition-colors"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>{t('dashboards.villageAdmin.approve')}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: VILLAGE BOOKINGS & ENQUIRIES */}
        {adminTab === 'enquiries' && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-card space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                  {t('dashboards.villageAdmin.activeEnquiries')}
                </h2>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <CalendarMonthFilter
                  value={selectedMonthKey}
                  onChange={setSelectedMonthKey}
                  isTelugu={isTelugu}
                />
                <span className="text-xs font-bold text-slate-500">
                  {villageEnquiries.length} {isTelugu ? 'నమోదయ్యాయి' : 'Total'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {villageEnquiries.map((enq) => (
                <div key={enq.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-slate-500">{enq.id}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                      enq.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : enq.status === 'in_progress'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {enq.status}
                    </span>
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">
                      {enq.customerName} → {enq.targetName}
                    </p>
                    <p className="text-primary font-medium mt-0.5">
                      {enq.serviceRequested}
                    </p>
                  </div>
                  {enq.vehicleDetails && (
                    <div className="text-[11px] text-slate-600 bg-white p-2 rounded-lg border border-slate-200">
                      Vehicle: {enq.vehicleDetails}
                    </div>
                  )}
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-200/60">
                    <span>{enq.createdAt}</span>
                    {enq.amount && <span className="font-black text-slate-900">Amount: ₹{enq.amount}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: CITIZEN GRIEVANCES & SUPPORT RESOLUTION */}
        {adminTab === 'support' && <AdminSupportPanel mode="village_admin" />}
        {false && adminTab === 'support' && (
          <div className="space-y-4">
            
            {/* Header Card with Stats */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-card">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                    <HelpCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-slate-900 tracking-tight">
                      Customer Grievances, Complaints & Support Hub
                    </h2>
                    <p className="text-xs text-slate-500">
                      Manage citizen issues, inspect service bills, and dispatch official resolution replies directly.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap text-xs font-bold">
                  <div className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700">
                    Total: <strong className="text-slate-900">{supportTickets.length}</strong>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    Pending: <strong className="text-amber-900">{supportTickets.filter((t) => t.status === 'submitted').length}</strong>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-800 border border-blue-200 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    In Progress: <strong className="text-blue-900">{supportTickets.filter((t) => t.status === 'in_progress').length}</strong>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Resolved: <strong className="text-emerald-900">{supportTickets.filter((t) => t.status === 'resolved').length}</strong>
                  </div>
                </div>
              </div>

              {/* Filter Tabs & Search */}
              <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => setTicketFilter('all')}
                    className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                      ticketFilter === 'all'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    All ({supportTickets.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTicketFilter('submitted')}
                    className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                      ticketFilter === 'submitted'
                        ? 'bg-white text-amber-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Pending Review ({supportTickets.filter((t) => t.status === 'submitted').length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTicketFilter('in_progress')}
                    className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                      ticketFilter === 'in_progress'
                        ? 'bg-white text-blue-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    In Progress ({supportTickets.filter((t) => t.status === 'in_progress').length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTicketFilter('resolved')}
                    className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                      ticketFilter === 'resolved'
                        ? 'bg-white text-emerald-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Resolved ({supportTickets.filter((t) => t.status === 'resolved').length})
                  </button>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    value={ticketSearch}
                    onChange={(e) => setTicketSearch(e.target.value)}
                    placeholder="Search by ID, name, subject, phone..."
                    className="w-full sm:w-64 pl-3 pr-8 py-1.5 rounded-xl text-xs border border-slate-200 focus:outline-none focus:border-rose-500 bg-slate-50 focus:bg-white transition-all"
                  />
                  {ticketSearch && (
                    <button
                      type="button"
                      onClick={() => setTicketSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Tickets Grid / List */}
            {filteredTickets.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/90 shadow-card">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900">
                  No grievances found matching this filter
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  All customer queries and complaints in this category are up to date.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-card hover:border-slate-300 transition-all space-y-3.5"
                  >
                    {/* Top Row: Ticket Code, Priority, Category, Status */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-black px-2.5 py-1 bg-slate-900 text-white rounded-lg">
                          #{ticket.ticketCode}
                        </span>

                        {/* Priority Badge */}
                        {ticket.priority === 'urgent' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1 animate-pulse">
                            <Flame className="w-3 h-3 text-rose-600" />
                            Urgent Priority
                          </span>
                        )}
                        {ticket.priority === 'high' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-amber-600" />
                            High Priority
                          </span>
                        )}
                        {ticket.priority === 'normal' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            Normal Priority
                          </span>
                        )}

                        {/* Category Label */}
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 capitalize">
                          {ticket.categoryLabel || ticket.category.replace('_', ' ')}
                        </span>
                      </div>

                      {/* Status Badge */}
                      <div>
                        {ticket.status === 'submitted' && (
                          <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-900 border border-amber-200 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            Pending Review
                          </span>
                        )}
                        {ticket.status === 'in_progress' && (
                          <span className="px-3 py-1 rounded-full text-xs font-black bg-blue-100 text-blue-900 border border-blue-200 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-blue-600" />
                            In Progress
                          </span>
                        )}
                        {ticket.status === 'resolved' && (
                          <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-200 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            Resolved
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Customer Info Strip with Direct Phone & WhatsApp Contacts */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-50 p-3 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 text-slate-900 font-extrabold">
                          <Users className="w-4 h-4 text-slate-400" />
                          <span>{ticket.customerName}</span>
                        </div>
                        <span className="text-slate-300">•</span>
                        <a
                          href={`tel:${ticket.customerPhone}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-900 font-bold transition-colors"
                        >
                          <Phone className="w-3 h-3 text-blue-600" />
                          +91 {ticket.customerPhone}
                        </a>
                        <a
                          href={`https://wa.me/91${ticket.customerPhone}?text=Hello%20${encodeURIComponent(ticket.customerName)},%20regarding%20your%20support%20ticket%20${ticket.ticketCode}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-bold transition-colors"
                        >
                          <WhatsAppIcon className="w-3 h-3 text-emerald-600" />
                          WhatsApp
                        </a>
                      </div>

                      <div className="flex items-center gap-2 text-slate-500 font-medium text-[11px]">
                        <span>Local Area: <strong className="text-slate-800">{ticket.villageName || village.name}</strong></span>
                        <span>•</span>
                        <span>{ticket.createdAt}</span>
                      </div>
                    </div>

                    {/* Related Booking Badge if present */}
                    {ticket.relatedBookingId && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-50 text-purple-900 border border-purple-200 text-xs font-bold">
                        <Car className="w-3.5 h-3.5 text-purple-600" />
                        <span>Related Service Booking: <strong className="font-mono text-purple-950 font-black">#{ticket.relatedBookingId}</strong></span>
                      </div>
                    )}

                    {/* Subject & Description */}
                    <div>
                      <h4 className="text-sm font-black text-slate-900 mb-1.5">
                        {ticket.subject}
                      </h4>
                      <p className="text-xs text-slate-700 bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100 leading-relaxed whitespace-pre-wrap">
                        {ticket.description}
                      </p>
                    </div>

                    {/* Attached Photo/Bill if present */}
                    {ticket.attachmentName && (
                      <div className="flex items-center gap-2 text-xs bg-amber-50 border border-amber-200/80 p-2.5 rounded-xl text-amber-900">
                        <Paperclip className="w-4 h-4 text-amber-600 shrink-0" />
                        <span className="font-bold">Attached Bill / Proof:</span>
                        <span className="underline font-mono">{ticket.attachmentName}</span>
                        {ticket.attachmentSize && (
                          <span className="text-[11px] text-amber-700">({ticket.attachmentSize})</span>
                        )}
                        <span className="ml-auto text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
                          Uploaded by Customer
                        </span>
                      </div>
                    )}

                    {/* Official Resolution Response Box */}
                    {ticket.adminResponse && (
                      <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                          <span className="font-black text-emerald-950 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            Official Administrative Resolution:
                          </span>
                          <span className="text-[11px] font-bold text-emerald-800">
                            By {ticket.resolvedBy || 'Local Admin'} • {ticket.resolvedAt}
                          </span>
                        </div>
                        <p className="text-xs text-emerald-900 font-medium leading-relaxed whitespace-pre-wrap">
                          {ticket.adminResponse}
                        </p>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                      {ticket.status === 'submitted' && (
                        <button
                          type="button"
                          onClick={() => handleQuickMarkInProgress(ticket.id)}
                          className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-xl transition-colors"
                        >
                          Mark In Progress
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleOpenResolveModal(ticket)}
                        className={`px-4 py-2 rounded-xl text-xs font-black shadow-xs transition-colors flex items-center gap-1.5 ${
                          ticket.status === 'resolved'
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{ticket.status === 'resolved' ? 'Update Official Resolution' : 'Respond & Resolve Grievance'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: VILLAGE ANALYTICS & GROWTH ENGINE */}
        {adminTab === 'analytics' && (
          <AnalyticsDashboardView
            initialVillageScope={village.id}
            isSuperAdmin={false}
          />
        )}

      </div>

      {/* INSPECT 10 CONTRIBUTING SERVICES MODAL */}
      {inspectClaim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-7 shadow-2xl border border-slate-100 relative max-h-[90vh] flex flex-col">
            <button
              type="button"
              onClick={() => setInspectClaim(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-xl hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center">
                <Gift className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Inspect Qualifying Services • Claim #{inspectClaim.id}
                </h3>
                <p className="text-xs text-slate-500">
                  Customer: <span className="font-bold text-slate-800">{inspectClaim.customerName}</span> (+91 {inspectClaim.customerPhone}) • Reward: <span className="font-bold text-slate-800">{inspectClaim.rewardTitle}</span>
                </p>
              </div>
            </div>

            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-950 mb-4">
              <strong>Admin Audit Notice:</strong> Verify that all 10 service entries contain authentic provider sign-off checkboxes, legitimate workshop billing, and match distinct calendar month appointments.
            </div>

            <div className="overflow-y-auto flex-1 pr-1 border border-slate-200 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider bg-slate-50 sticky top-0">
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">Booking ID</th>
                    <th className="py-2.5 px-3">Service Name</th>
                    <th className="py-2.5 px-3">Workshop / Provider</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Amount Charged</th>
                    <th className="py-2.5 px-3">Confirmation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {serviceCompletions
                    .filter(r => (inspectClaim.eligibleBookingIds || inspectClaim.contributingBookingIds || []).includes(r.bookingId))
                    .map((rec, i) => (
                      <tr key={rec.bookingId} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-bold text-slate-900">#{i + 1}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-600">{rec.bookingId}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{rec.serviceName}</td>
                        <td className="py-2.5 px-3 text-slate-600">{rec.providerName}</td>
                        <td className="py-2.5 px-3 text-slate-500">{rec.completedAt}</td>
                        <td className="py-2.5 px-3 font-black text-slate-900">₹{rec.actualAmount}</td>
                        <td className="py-2.5 px-3">
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 text-[10px]">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Provider Confirmed
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setInspectClaim(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors"
              >
                Close Inspection
              </button>

              {inspectClaim.status === 'pending_admin_approval' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRejectingClaimId(inspectClaim.id);
                    }}
                    className="px-4 py-2 border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold rounded-xl transition-colors"
                  >
                    Reject Claim
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApprove(inspectClaim.id)}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Approve 10 Services & Issue Voucher</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* REJECT CLAIM MODAL */}
      {rejectingClaimId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative">
            <button
              type="button"
              onClick={() => {
                setRejectingClaimId(null);
                setRejectionReason('');
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-xl hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Reject Reward Claim
                </h3>
                <p className="text-xs text-slate-500">Claim ID: {rejectingClaimId}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 mb-3">
              Please enter an audit reason for rejecting this claim (e.g. duplicate booking IDs, unverifiable provider bill, or outside calendar month).
            </p>

            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason for customer and audit logs..."
              rows={3}
              className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none resize-none mb-4"
            />

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setRejectingClaimId(null);
                  setRejectionReason('');
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!rejectionReason.trim()}
                onClick={handleConfirmReject}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-black rounded-xl shadow-xs transition-colors"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESOLVE GRIEVANCE MODAL */}
      {activeTicketForModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 relative">
            <button
              type="button"
              onClick={() => {
                setActiveTicketForModal(null);
                setResolutionReplyText('');
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-xl hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Respond & Resolve Citizen Grievance
                </h3>
                <p className="text-xs text-slate-500">
                  Ticket #{activeTicketForModal.ticketCode} • {activeTicketForModal.customerName}
                </p>
              </div>
            </div>

            {/* Ticket Subject summary */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 mb-3 text-xs space-y-1">
              <span className="font-black text-slate-900 block truncate">
                {activeTicketForModal.subject}
              </span>
              <p className="text-slate-600 line-clamp-2">
                {activeTicketForModal.description}
              </p>
            </div>

            {/* Quick response templates */}
            <div className="mb-3">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                Quick Resolution Templates:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Technician contacted & re-inspection scheduled at your doorstep today.',
                  'Refund voucher of ₹200 processed to your wallet due to service delay.',
                  'Explanation provided over phone call; grievance settled satisfactorily.',
                  'Genuine spare part replacement warranty confirmed by certified mechanic.',
                ].map((template) => (
                  <button
                    key={template}
                    type="button"
                    onClick={() => setResolutionReplyText(template)}
                    className="text-[11px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 rounded-lg text-left"
                  >
                    + {template.substring(0, 38)}...
                  </button>
                ))}
              </div>
            </div>

            {/* Textarea */}
            <div className="space-y-1.5 mb-4">
              <label className="text-xs font-bold text-slate-700">
                Official Administrative Resolution Note:
              </label>
              <textarea
                value={resolutionReplyText}
                onChange={(e) => setResolutionReplyText(e.target.value)}
                placeholder="Type resolution explanation, technician action taken, or voucher details..."
                rows={4}
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none resize-none"
              />
            </div>

            {/* Status radio */}
            <div className="flex items-center gap-4 mb-4 text-xs font-bold">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="resolutionStatus"
                  checked={resolutionStatus === 'resolved'}
                  onChange={() => setResolutionStatus('resolved')}
                  className="accent-emerald-600"
                />
                <span className="text-emerald-900">Mark as Resolved</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="resolutionStatus"
                  checked={resolutionStatus === 'in_progress'}
                  onChange={() => setResolutionStatus('in_progress')}
                  className="accent-blue-600"
                />
                <span className="text-blue-900">Keep as In Progress</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTicketForModal(null);
                  setResolutionReplyText('');
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!resolutionReplyText.trim()}
                onClick={handleConfirmResolution}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-black rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save & Notify Citizen</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default function VillageAdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface-bg flex items-center justify-center p-4 text-xs font-bold text-slate-500">
          Loading Local Admin Console...
        </div>
      }
    >
      <VillageAdminDashboardContent />
    </Suspense>
  );
}
