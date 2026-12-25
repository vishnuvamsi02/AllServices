'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { CompleteJobModal } from '@/components/common/CompleteJobModal';
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon';
import { SmartImage } from '@/components/common/SmartImage';
import { CalendarMonthFilter } from '@/components/common/CalendarMonthFilter';
import { MembershipLeadsPanel } from '@/components/dashboard/MembershipLeadsPanel';
import { MembershipActivationBanner } from '@/components/dashboard/MembershipActivationBanner';
import { PromoteBusinessSection } from '@/components/dashboard/PromoteBusinessSection';
import { matchesCalendarMonth } from '@/utils/dateFilter';
import { calculateProviderProfileCompletion } from '@/lib/providers/profileCompletion';
import { MOCK_CATEGORIES } from '@/data/mockData';
import { Enquiry, ServiceItem } from '@/data/types';
import {
  Wrench,
  CheckCircle2,
  Clock,
  Phone,
  ShieldCheck,
  Star,
  ArrowRight,
  Calendar,
  MapPin,
  IndianRupee,
  Briefcase,
  Play,
  XCircle,
  Check,
  LogIn,
  Plus,
  Edit3,
  Trash2,
  Tag,
  ClipboardList,
  Sparkles,
  Award,
  X,
  MessageSquareQuote,
} from 'lucide-react';
import Link from 'next/link';

type ProviderViewTab = 'overview' | 'promote' | 'requests' | 'services' | 'reviews';
type BookingStatusFilter = 'all' | 'new' | 'accepted' | 'in_progress' | 'completed' | 'closed';

const LIFECYCLE_STEPS = [
  { key: 'new', en: 'New', te: 'కొత్తవి' },
  { key: 'accepted', en: 'Accepted', te: 'ఆమోదం' },
  { key: 'in_progress', en: 'Ongoing', te: 'పనిలో' },
  { key: 'completed', en: 'Completed', te: 'పూర్తయింది' },
];

function ProviderDashboardContent() {
  const { isTelugu } = useLanguage();
  const { isLoggedIn, role, currentUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    enquiries,
    providers,
    acceptBooking,
    rejectBooking,
    startBooking,
    updateEnquiryStatus,
    addProviderService,
    updateProviderService,
    removeProviderService,
    toggleProviderFeaturedService,
    updateProviderProfile,
    showToast,
  } = useMarketplace();

  const isGuest = !isLoggedIn || role === 'guest';
  const myProfile =
    (currentUser?.id ? providers.find((p) => p.id === currentUser.id) : undefined) ||
    providers.find((p) => p.id === 'p_1') ||
    providers[0];
  const featuredServiceIds =
    myProfile.featuredServiceIds !== undefined
      ? myProfile.featuredServiceIds
      : myProfile.services.slice(0, 3).map((s) => s.id);

  const myBookings = enquiries.filter((e) => e.targetId === myProfile?.id);

  // Sync URL ?tab= query with view state so BottomNav "Requests" works cleanly
  const urlTab = (searchParams?.get('tab') as ProviderViewTab | null) || 'overview';
  const [activeView, setActiveView] = useState<ProviderViewTab>(urlTab);
  const requestsSectionRef = useRef<HTMLDivElement | null>(null);
  const servicesSectionRef = useRef<HTMLDivElement | null>(null);
  const profileSectionRef = useRef<HTMLDivElement | null>(null);
  const reviewsSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveView(urlTab);
    if (urlTab === 'requests') {
      setTimeout(() => {
        requestsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } else if (urlTab === 'services') {
      setTimeout(() => {
        servicesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } else if (urlTab === 'reviews') {
      setTimeout(() => {
        reviewsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  }, [urlTab]);

  const handleViewSwitch = (tab: ProviderViewTab) => {
    setActiveView(tab);
    router.replace(tab === 'overview' ? '/dashboard/provider' : `/dashboard/provider?tab=${tab}`, {
      scroll: false,
    });
  };

  const [bookingTab, setBookingTab] = useState<BookingStatusFilter>('all');
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('all');
  const [completeModalTarget, setCompleteModalTarget] = useState<{
    id: string;
    customerName: string;
    serviceRequested: string;
    vehicleDetails?: string;
  } | null>(null);

  // Provider Services Manager Modal State (Req #8)
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [srvName, setSrvName] = useState('');
  const [srvTeluguName, setSrvTeluguName] = useState('');
  const [srvDescription, setSrvDescription] = useState('');
  const [bizNameInput, setBizNameInput] = useState(myProfile?.name || '');
  const [avatarInput, setAvatarInput] = useState(myProfile?.avatar || '');
  const [categoryInput, setCategoryInput] = useState(myProfile?.category || 'Electricians');
  const [subcategoryInput, setSubcategoryInput] = useState(myProfile?.subcategory || '');
  const [emailInput, setEmailInput] = useState(myProfile?.email || '');
  const [callingCodeInput, setCallingCodeInput] = useState(myProfile?.callingCountryCode || '+91');
  const [callingPhoneInput, setCallingPhoneInput] = useState(myProfile?.phone || '');
  const [waSameAsCalling, setWaSameAsCalling] = useState(
    myProfile?.whatsappSameAsCalling ?? (myProfile?.whatsapp === myProfile?.phone)
  );
  const [waCodeInput, setWaCodeInput] = useState(myProfile?.whatsappCountryCode || '+91');
  const [waPhoneInput, setWaPhoneInput] = useState(myProfile?.whatsapp || '');
  const [addressInput, setAddressInput] = useState(myProfile?.address || '');
  const [cityInput, setCityInput] = useState(myProfile?.city || myProfile?.villageName || '');
  const [stateInput, setStateInput] = useState(myProfile?.state || 'Andhra Pradesh');
  const [pincodeInput, setPincodeInput] = useState(myProfile?.pincode || '');
  const [serviceAreasInput, setServiceAreasInput] = useState(
    (myProfile?.serviceAreas && myProfile.serviceAreas.length > 0
      ? myProfile.serviceAreas
      : myProfile?.villageName
      ? [myProfile.villageName]
      : []
    ).join(', ')
  );
  const [workingDaysInput, setWorkingDaysInput] = useState<string[]>(
    myProfile?.workingDays && myProfile.workingDays.length > 0
      ? myProfile.workingDays
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  );
  const [expYearsInput, setExpYearsInput] = useState(String(myProfile?.experienceYears ?? 5));
  const [workingHoursInput, setWorkingHoursInput] = useState(myProfile?.workingHours || '8:00 AM - 8:00 PM');
  const [aboutInput, setAboutInput] = useState(myProfile?.about || '');
  const [galleryInput, setGalleryInput] = useState((myProfile?.gallery || []).join('\n'));
  const [certificationsInput, setCertificationsInput] = useState((myProfile?.certifications || []).join(', '));

  useEffect(() => {
    if (myProfile) {
      setBizNameInput(myProfile.name || '');
      setAvatarInput(myProfile.avatar || '');
      setCategoryInput(myProfile.category || 'Electricians');
      setSubcategoryInput(myProfile.subcategory || '');
      setEmailInput(myProfile.email || '');
      setCallingCodeInput(myProfile.callingCountryCode || '+91');
      setCallingPhoneInput(myProfile.phone || '');
      const same = myProfile.whatsappSameAsCalling ?? (myProfile.whatsapp === myProfile.phone);
      setWaSameAsCalling(same);
      setWaCodeInput(myProfile.whatsappCountryCode || '+91');
      setWaPhoneInput(myProfile.whatsapp || '');
      setAddressInput(myProfile.address || '');
      setCityInput(myProfile.city || myProfile.villageName || '');
      setStateInput(myProfile.state || 'Andhra Pradesh');
      setPincodeInput(myProfile.pincode || '');
      setServiceAreasInput(
        (myProfile.serviceAreas && myProfile.serviceAreas.length > 0
          ? myProfile.serviceAreas
          : myProfile.villageName
          ? [myProfile.villageName]
          : []
        ).join(', ')
      );
      setWorkingDaysInput(
        myProfile.workingDays && myProfile.workingDays.length > 0
          ? myProfile.workingDays
          : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      );
      setExpYearsInput(String(myProfile.experienceYears ?? 5));
      setWorkingHoursInput(myProfile.workingHours || '8:00 AM - 8:00 PM');
      setAboutInput(myProfile.about || '');
      setGalleryInput((myProfile.gallery || []).join('\n'));
      setCertificationsInput((myProfile.certifications || []).join(', '));
    }
  }, [myProfile?.id]);

  const liveCompletion = calculateProviderProfileCompletion(
    myProfile
      ? {
          ...myProfile,
          name: bizNameInput,
          avatar: avatarInput,
          category: categoryInput,
          subcategory: subcategoryInput,
          email: emailInput,
          callingCountryCode: callingCodeInput,
          phone: callingPhoneInput,
          whatsappSameAsCalling: waSameAsCalling,
          whatsappCountryCode: waSameAsCalling ? callingCodeInput : waCodeInput,
          whatsapp: waSameAsCalling ? callingPhoneInput : waPhoneInput,
          address: addressInput,
          city: cityInput,
          state: stateInput,
          pincode: pincodeInput,
          serviceAreas: serviceAreasInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          workingDays: workingDaysInput,
          workingHours: workingHoursInput,
          experienceYears: Number(expYearsInput) || 0,
          about: aboutInput,
          gallery: galleryInput
            .split(/\r?\n|,/)
            .map((u) => u.trim())
            .filter((u) => u.startsWith('http')),
          certifications: certificationsInput
            .split(',')
            .map((c) => c.trim())
            .filter(Boolean),
        }
      : null
  );
  const [srvStartingPrice, setSrvStartingPrice] = useState('');
  const [srvUnit, setSrvUnit] = useState('per visit');

  const openAddServiceModal = () => {
    setEditingServiceId(null);
    setSrvName('');
    setSrvTeluguName('');
    setSrvDescription('');
    setSrvStartingPrice('');
    setSrvUnit('per visit');
    setServiceModalOpen(true);
  };

  const openEditServiceModal = (srv: ServiceItem) => {
    setEditingServiceId(srv.id);
    setSrvName(srv.name);
    setSrvTeluguName(srv.teluguName || '');
    setSrvDescription(srv.description || '');
    const numeric = srv.startingPrice ?? (parseFloat(String(srv.price || '').replace(/[^0-9.]/g, '')) || 0);
    setSrvStartingPrice(numeric > 0 ? String(numeric) : '');
    setSrvUnit(srv.unit || 'per visit');
    setServiceModalOpen(true);
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = srvName.trim();
    const cleanDesc = srvDescription.trim();
    const priceNum = Number(srvStartingPrice);

    if (!cleanName || isNaN(priceNum) || priceNum <= 0) {
      showToast('error', 'Missing Details', 'Please enter a valid service name and starting price above ₹0.');
      return;
    }

    if (editingServiceId) {
      updateProviderService(myProfile.id, editingServiceId, {
        name: cleanName,
        teluguName: srvTeluguName.trim() || cleanName,
        description: cleanDesc,
        startingPrice: priceNum,
        price: `₹${priceNum.toLocaleString('en-IN')}`,
        unit: srvUnit.trim() || undefined,
      });
    } else {
      addProviderService(myProfile.id, {
        name: cleanName,
        teluguName: srvTeluguName.trim() || cleanName,
        description: cleanDesc,
        startingPrice: priceNum,
        price: `₹${priceNum.toLocaleString('en-IN')}`,
        unit: srvUnit.trim() || undefined,
      });
    }
    setServiceModalOpen(false);
  };

  const handleStatusDropdownChange = (booking: Enquiry, nextStatus: Enquiry['status']) => {
    if (nextStatus === booking.status) return;
    if (nextStatus === 'completed') {
      setCompleteModalTarget({
        id: booking.id,
        customerName: booking.customerName,
        serviceRequested: booking.serviceRequested,
        vehicleDetails: booking.vehicleDetails,
      });
      return;
    }
    if (nextStatus === 'accepted') {
      acceptBooking(booking.id);
    } else if (nextStatus === 'in_progress') {
      startBooking(booking.id);
    } else if (nextStatus === 'rejected') {
      rejectBooking(booking.id);
    } else {
      updateEnquiryStatus(booking.id, nextStatus);
    }
  };

  const filteredBookings = myBookings.filter((b) => {
    if (!matchesCalendarMonth(selectedMonthKey, { dateStrings: [b.completedAt, b.bookingDate, b.createdAt] })) {
      return false;
    }
    if (bookingTab === 'all') return true;
    if (bookingTab === 'closed') return b.status === 'rejected' || b.status === 'cancelled';
    return b.status === bookingTab;
  });

  const completedJobs = myBookings.filter((b) => b.status === 'completed');
  const totalEarnings = completedJobs.reduce((sum, b) => {
    const val = typeof b.amountCharged === 'number' ? b.amountCharged : parseFloat(String(b.amount || '0').replace(/[^0-9.]/g, ''));
    return sum + (isNaN(val) ? 0 : val);
  }, 18450);

  const pendingCount = myBookings.filter((e) => e.status === 'new').length;
  const acceptedCount = myBookings.filter((e) => e.status === 'accepted').length;
  const inProgressCount = myBookings.filter((e) => e.status === 'in_progress').length;
  const closedCount = myBookings.filter((e) => e.status === 'rejected' || e.status === 'cancelled').length;

  // Star breakdown derived from review list for Reviews section
  const ratingBreakdown = [5, 4, 3, 2, 1].map((stars) => {
    const matches = myProfile.reviewsList.filter((r) => r.rating === stars).length;
    const pct =
      myProfile.reviewsList.length > 0
        ? Math.round((matches / myProfile.reviewsList.length) * 100)
        : stars === 5
        ? 88
        : stars === 4
        ? 10
        : stars === 3
        ? 2
        : 0;
    return { stars, pct };
  });

  const getStatusMeta = (status: Enquiry['status']) => {
    switch (status) {
      case 'new':
        return {
          labelEn: 'New / Pending',
          labelTe: 'కొత్త విచారణ (పెండింగ్)',
          pill: 'bg-blue-100 text-blue-800 border-blue-200',
          bar: 'from-blue-500 to-indigo-600',
          stepIdx: 0,
        };
      case 'accepted':
        return {
          labelEn: 'Accepted',
          labelTe: 'ఆమోదించబడింది',
          pill: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          bar: 'from-emerald-500 to-teal-600',
          stepIdx: 1,
        };
      case 'in_progress':
        return {
          labelEn: 'In Progress',
          labelTe: 'పనిలో ఉంది',
          pill: 'bg-amber-100 text-amber-800 border-amber-200',
          bar: 'from-amber-500 to-orange-600',
          stepIdx: 2,
        };
      case 'completed':
        return {
          labelEn: 'Completed',
          labelTe: 'సేవ పూర్తయింది',
          pill: 'bg-emerald-600 text-white border-emerald-700',
          bar: 'from-emerald-500 via-teal-500 to-emerald-600',
          stepIdx: 3,
        };
      case 'rejected':
      case 'cancelled':
      default:
        return {
          labelEn: status === 'cancelled' ? 'Cancelled' : 'Rejected',
          labelTe: status === 'cancelled' ? 'రద్దు చేయబడింది' : 'తిరస్కరించబడింది',
          pill: 'bg-rose-100 text-rose-800 border-rose-200',
          bar: 'from-rose-500 to-red-600',
          stepIdx: -1,
        };
    }
  };

  return (
    <div className="bg-surface-bg pb-20 pt-4 sm:pt-6">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-6">
        {/* Guest Mode Alert Banner */}
        {isGuest && (
          <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 font-bold">
                !
              </div>
              <div>
                <h4 className="text-sm font-black text-amber-950">
                  {isTelugu ? 'సర్వీస్ ప్రొవైడర్ ప్రివ్యూ మోడ్' : 'Service Provider Preview Mode'}
                </h4>
                <p className="text-xs text-amber-800">
                  {isTelugu
                    ? 'మీ స్వంత సర్వీస్ ఆర్డర్లు, ధరలు మరియు కస్టమర్ అభ్యర్థనలను నిర్వహించడానికి లాగిన్ అవ్వండి.'
                    : 'Log in as Provider to accept enquiries, update job status, and manage your services & prices.'}
                </p>
              </div>
            </div>
            <Link
              href="/auth/login"
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{isTelugu ? 'లాగిన్ చేయండి' : 'Login as Provider'}</span>
            </Link>
          </div>
        )}

        {/* Req #4: Completely Redesigned Provider Hero Profile Card (Screenshot 3 Redesign) */}
        <MembershipActivationBanner role="provider" />
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F274A] via-[#174A7E] to-[#0D335B] text-white p-4 sm:p-7 shadow-2xl border border-white/15">
          <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-sky-400/15 blur-3xl pointer-events-none" />
          <div className="absolute -left-10 -bottom-12 w-48 h-48 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            {/* Left Identity Block */}
            <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0">
              <div className="relative shrink-0">
                <SmartImage
                  src={myProfile.avatar}
                  alt={myProfile.name}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-white/30 shadow-lg"
                />
                <span
                  className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#0F274A] flex items-center justify-center shadow-sm"
                  title="Online & Active"
                >
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-white/15 border border-white/20 text-white inline-flex items-center gap-1">
                    <Wrench className="w-3 h-3 text-amber-300" />
                    <span>{isTelugu ? myProfile.categoryTelugu : myProfile.category}</span>
                  </span>
                  {myProfile.isVerified && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-500 text-white inline-flex items-center gap-1 shadow-xs">
                      <ShieldCheck className="w-3 h-3" />
                      <span>{isTelugu ? 'ధృవీకరించబడిన నిపుణుడు' : 'Local Admin Verified'}</span>
                    </span>
                  )}
                </div>

                <h1 className="text-lg sm:text-2xl lg:text-3xl font-black tracking-tight text-white leading-snug">
                  {isTelugu ? myProfile.teluguName : myProfile.name}
                </h1>

                <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-white/85 text-xs mt-1.5">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <MapPin className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    <span>{isTelugu ? `${myProfile.villageTelugu} & సమీప ప్రాంతాలు` : `Serving ${myProfile.villageName} & nearby towns`}</span>
                  </span>
                  <span className="hidden sm:inline text-white/30">•</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-white/80">
                    <Clock className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                    <span>{isTelugu ? myProfile.workingHoursTelugu : myProfile.workingHours}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Right Efficiently Packed 4-Tile Performance Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2 sm:gap-2.5 shrink-0">
              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-3.5 py-2.5 text-left">
                <div className="flex items-center gap-1 text-amber-300 font-black text-base sm:text-lg leading-none">
                  <Star className="w-4 h-4 fill-current shrink-0" />
                  <span>{myProfile.rating}</span>
                </div>
                <span className="text-[10px] text-white/75 font-bold mt-1 block">
                  {myProfile.reviewCount} {isTelugu ? 'సమీక్షలు' : 'Reviews'}
                </span>
              </div>

              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-3.5 py-2.5 text-left">
                <span className="text-base sm:text-lg font-black text-emerald-300 block leading-none">
                  {myProfile.experienceYears}y+
                </span>
                <span className="text-[10px] text-white/75 font-bold mt-1 block">
                  {isTelugu ? 'అనుభవం' : 'Experience'}
                </span>
              </div>

              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-3.5 py-2.5 text-left">
                <span className="text-base sm:text-lg font-black text-sky-300 block leading-none">
                  {myProfile.services.length}
                </span>
                <span className="text-[10px] text-white/75 font-bold mt-1 block">
                  {isTelugu ? 'సేవల జాబితా' : 'Active Services'}
                </span>
              </div>

              <div className="bg-emerald-500/20 backdrop-blur-md border border-emerald-400/35 rounded-2xl px-3.5 py-2.5 text-left">
                <span className="text-base sm:text-lg font-black text-white block leading-none tabular-nums">
                  ₹{totalEarnings.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-emerald-200 font-bold mt-1 block">
                  {isTelugu ? 'మొత్తం ఆదాయం' : 'Total Earnings'}
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Section Switcher Pills (Syncs with BottomNav ?tab=) */}
          <div className="relative z-10 mt-5 pt-4 border-t border-white/15 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {[
              { id: 'overview', en: 'Full Hub Overview', te: 'పూర్తి డ్యాష్‌బోర్డ్', icon: Briefcase },
              { id: 'promote', en: 'Promote / Post Ad (₹499)', te: 'ప్రకటన పోస్ట్ (₹499)', icon: Sparkles },
              { id: 'requests', en: `Requests (${myBookings.length})`, te: `అభ్యర్థనలు (${myBookings.length})`, icon: ClipboardList, badge: pendingCount },
              { id: 'services', en: `My Services (${myProfile.services.length})`, te: `నా సేవలు (${myProfile.services.length})`, icon: Tag },
              { id: 'reviews', en: `Reviews (${myProfile.reviewCount})`, te: `సమీక్షలు (${myProfile.reviewCount})`, icon: Star },
            ].map((item) => {
              const Icon = item.icon;
              const isAct = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleViewSwitch(item.id as ProviderViewTab)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all shrink-0 ${
                    isAct
                      ? 'bg-amber-400 text-slate-950 shadow-md'
                      : 'bg-white/10 hover:bg-white/20 text-white border border-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{isTelugu ? item.te : item.en}</span>
                  {item.badge && item.badge > 0 ? (
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                      isAct ? 'bg-slate-950 text-white' : 'bg-rose-500 text-white'
                    }`}>
                      {item.badge} New
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Profile Completion Progress Bar & Smart Reminder */}
        {myProfile && (
          <div className="mb-6 rounded-3xl bg-gradient-to-br from-[#FFFDF5] via-white to-[#F4FAF7] border-2 border-amber-200/85 p-4 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider border border-amber-200">
                    Profile Completion
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-black border ${
                      liveCompletion.isComplete
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-blue-50 text-blue-800 border-blue-200'
                    }`}
                  >
                    {liveCompletion.percentage}% Complete
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-800">
                  {liveCompletion.reminderMessage}
                </p>
              </div>

              {!liveCompletion.isComplete && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveView('services');
                    setTimeout(() => {
                      profileSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 80);
                  }}
                  className="shrink-0 px-4 py-2.5 rounded-full bg-[#0F172A] hover:bg-slate-800 text-amber-300 text-xs font-black inline-flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <span>Complete Profile</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="w-full h-3 rounded-full bg-slate-200/80 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  liveCompletion.percentage === 100
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600'
                    : liveCompletion.percentage >= 70
                    ? 'bg-gradient-to-r from-blue-500 to-emerald-500'
                    : 'bg-gradient-to-r from-amber-500 to-orange-500'
                }`}
                style={{ width: `${liveCompletion.percentage}%` }}
              />
            </div>

            {(liveCompletion.missingMandatory.length > 0 || liveCompletion.missingOptional.length > 0) && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {liveCompletion.missingMandatory.map((m) => (
                  <span
                    key={m.key}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold"
                    title={m.hint}
                  >
                    <span>* {m.label}</span>
                  </span>
                ))}
                {liveCompletion.missingOptional.map((o) => (
                  <span
                    key={o.key}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-semibold"
                    title={o.hint}
                  >
                    <span>+ {o.label} (Optional)</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Dedicated Promote / Post Ad View */}
        {activeView === 'promote' && (
          <PromoteBusinessSection
            role="provider"
            defaultEntityName={myProfile.name}
            defaultPhone={myProfile.phone}
            defaultVillageId={myProfile.villageId}
          />
        )}

        {/* Pro Hub Overview: Promote Business + Membership & Lead Tracking */}
        {activeView === 'overview' && (
          <div className="space-y-6">
            <PromoteBusinessSection
              role="provider"
              defaultEntityName={myProfile.name}
              defaultPhone={myProfile.phone}
              defaultVillageId={myProfile.villageId}
            />
            <MembershipLeadsPanel
              role="provider"
              onStatusMessage={(type, msg) =>
                showToast(type, type === 'success' ? 'Membership Updated' : 'Membership Notice', msg)
              }
            />
          </div>
        )}

        {/* Compact KPI Summary Strip (Efficient Space Utilization) */}
        {activeView === 'overview' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => {
                setBookingTab('new');
                handleViewSwitch('requests');
              }}
              className="card-interactive text-left bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/90 shadow-xs hover:border-blue-300 flex items-center gap-3"
            >
              <div className="icon-3d-pedestal w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-xl font-black text-slate-900 block leading-none">{pendingCount}</span>
                <span className="text-[11px] font-bold text-slate-500 mt-1 block truncate">
                  {isTelugu ? 'కొత్త అభ్యర్థనలు' : 'New / Pending'}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setBookingTab('accepted');
                handleViewSwitch('requests');
              }}
              className="card-interactive text-left bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/90 shadow-xs hover:border-amber-300 flex items-center gap-3"
            >
              <div className="icon-3d-pedestal w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shrink-0">
                <Wrench className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-xl font-black text-slate-900 block leading-none">{acceptedCount + inProgressCount}</span>
                <span className="text-[11px] font-bold text-slate-500 mt-1 block truncate">
                  {isTelugu ? 'ఆమోదం & పనిలో' : 'Active Jobs'}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setBookingTab('completed');
                handleViewSwitch('requests');
              }}
              className="card-interactive text-left bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/90 shadow-xs hover:border-emerald-300 flex items-center gap-3"
            >
              <div className="icon-3d-pedestal w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-xl font-black text-slate-900 block leading-none">{completedJobs.length}</span>
                <span className="text-[11px] font-bold text-slate-500 mt-1 block truncate">
                  {isTelugu ? 'పూర్తయిన పనులు' : 'Completed Jobs'}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleViewSwitch('services')}
              className="card-interactive text-left bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/90 shadow-xs hover:border-purple-300 flex items-center gap-3"
            >
              <div className="icon-3d-pedestal w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white flex items-center justify-center shrink-0">
                <Tag className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-xl font-black text-slate-900 block leading-none">{myProfile.services.length}</span>
                <span className="text-[11px] font-bold text-slate-500 mt-1 block truncate">
                  {isTelugu ? 'ధరల జాబితా' : 'Priced Services'}
                </span>
              </div>
            </button>
          </div>
        )}

        {/* Req #6, #5, #10: Customer Service Bookings Header + Modern Interactive Cards */}
        {(activeView === 'overview' || activeView === 'requests') && (
          <div ref={requestsSectionRef} className="space-y-4 scroll-mt-20">
            {/* Screenshot 5 Complete UI/UX Revamp */}
            <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/90 shadow-card space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="icon-3d-pedestal w-11 h-11 rounded-2xl bg-gradient-to-br from-primary to-indigo-700 text-white flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
                        {isTelugu ? 'కస్టమర్ సర్వీస్ బుకింగ్‌లు' : 'Customer Service Bookings'}
                      </h2>
                      {pendingCount > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-black border border-blue-200">
                          {pendingCount} {isTelugu ? 'కొత్తవి' : 'Pending'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      {isTelugu
                        ? 'కస్టమర్ విచారణల స్థితిని తక్షణమే అప్‌డేట్ చేయండి & బిల్లులను సమర్పించండి.'
                        : 'Accept, start, complete, or update customer enquiry statuses with instant customer alerts.'}
                    </p>
                  </div>
                </div>

                <div className="self-start sm:self-center shrink-0">
                  <CalendarMonthFilter
                    value={selectedMonthKey}
                    onChange={setSelectedMonthKey}
                    isTelugu={isTelugu}
                  />
                </div>
              </div>

              {/* Clean Single-Row Scrollable Filter Tabs (Inline Counts — No Awkward Wrap) */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 pt-1 border-t border-slate-100">
                {[
                  { id: 'all' as const, en: 'All', te: 'అన్నీ', count: myBookings.length, activeCls: 'bg-primary text-white border-primary' },
                  { id: 'new' as const, en: 'New / Pending', te: 'కొత్తవి', count: pendingCount, activeCls: 'bg-blue-600 text-white border-blue-600' },
                  { id: 'accepted' as const, en: 'Accepted', te: 'ఆమోదం', count: acceptedCount, activeCls: 'bg-emerald-600 text-white border-emerald-600' },
                  { id: 'in_progress' as const, en: 'In Progress', te: 'పనిలో', count: inProgressCount, activeCls: 'bg-amber-500 text-white border-amber-500' },
                  { id: 'completed' as const, en: 'Completed', te: 'పూర్తయింది', count: completedJobs.length, activeCls: 'bg-teal-600 text-white border-teal-600' },
                  { id: 'closed' as const, en: 'Rejected / Cancelled', te: 'రద్దు', count: closedCount, activeCls: 'bg-rose-600 text-white border-rose-600' },
                ].map((tab) => {
                  const isAct = bookingTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setBookingTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-extrabold whitespace-nowrap border transition-all shrink-0 ${
                        isAct
                          ? `${tab.activeCls} shadow-sm`
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span>{isTelugu ? tab.te : tab.en}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-black tabular-nums ${
                          isAct ? 'bg-white/25 text-white' : 'bg-white text-slate-700 border border-slate-200/80'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bookings List */}
            {filteredBookings.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-slate-200/90 shadow-card">
                <CheckCircle2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-700 font-bold text-sm">
                  {isTelugu ? 'ఈ ఫిల్టర్‌లో బుకింగ్‌లు లేవు' : 'No customer enquiries in this status filter'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredBookings.map((b, idx) => {
                  const meta = getStatusMeta(b.status);
                  const isNew = b.status === 'new';
                  const isAccepted = b.status === 'accepted';
                  const isInProgress = b.status === 'in_progress';
                  const isCompleted = b.status === 'completed';
                  const isClosed = b.status === 'rejected' || b.status === 'cancelled';

                  return (
                    <div
                      key={b.id}
                      style={{ animationDelay: `${Math.min(idx * 45, 220)}ms` }}
                      className="card-interactive animate-fade-up rounded-3xl bg-gradient-to-br from-[#FFFDF5] via-white to-[#F7FBF9] border-2 border-amber-200/80 shadow-md hover:shadow-xl hover:border-amber-300/90 overflow-hidden transition-all duration-300"
                    >
                      {/* Signature Top Color Accent */}
                      <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-orange-400 to-emerald-500" />

                      {/* Header Row */}
                      <div className="px-4 sm:px-6 py-3.5 bg-amber-50/40 border-b border-amber-200/60 flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-[11px] font-black text-amber-300 bg-[#0F172A] px-3 py-1 rounded-full shadow-xs">
                            #{b.id}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-[11px] font-black border inline-flex items-center gap-1 shadow-2xs ${meta.pill}`}>
                            {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : isClosed ? <XCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                            <span>{isTelugu ? meta.labelTe : meta.labelEn}</span>
                          </span>
                          {b.urgent && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-700 border border-rose-200 animate-pulse">
                              {isTelugu ? 'అత్యవసరం' : 'Urgent'}
                            </span>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-amber-200/80 text-[11px] text-slate-600 font-bold shadow-2xs">
                          <Clock className="w-3 h-3 text-amber-600" />
                          <span>{b.createdAt}</span>
                        </span>
                      </div>

                      <div className="p-4 sm:p-6 space-y-4">
                        {/* Zero-Overlap Booking Lifecycle Tracker */}
                        {!isClosed && (
                          <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-amber-200/75 shadow-2xs space-y-2.5">
                            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-500">
                              <span>{isTelugu ? 'బుకింగ్ దశలు' : 'Job Progress Tracker'}</span>
                              <span className="px-2 py-0.5 rounded-full bg-[#0F172A] text-amber-300 text-[10px] font-black tabular-nums">
                                {Math.round(((Math.max(meta.stepIdx, 0) + 1) / 4) * 100)}%
                              </span>
                            </div>
                            <div className="w-full h-2.5 bg-slate-100 border border-slate-200/70 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-amber-400 via-orange-400 to-emerald-500 rounded-full transition-all duration-500"
                                style={{ width: `${((Math.max(meta.stepIdx, 0) + 1) / 4) * 100}%` }}
                              />
                            </div>
                            <div className="grid grid-cols-4 gap-1.5 pt-0.5">
                              {LIFECYCLE_STEPS.map((st, sIdx) => {
                                const done = meta.stepIdx > sIdx || (meta.stepIdx === 3 && sIdx === 3);
                                const activeStep = meta.stepIdx === sIdx && meta.stepIdx < 3;
                                return (
                                  <div key={st.key} className="flex flex-col items-center gap-1 min-w-0">
                                    <div
                                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black border transition-all ${
                                        done
                                          ? 'bg-gradient-to-br from-emerald-500 to-teal-600 border-emerald-200 text-white shadow-xs'
                                          : activeStep
                                          ? 'bg-gradient-to-br from-amber-500 to-orange-500 border-amber-200 text-white ring-2 ring-amber-300/50'
                                          : 'bg-slate-50 border-slate-200 text-slate-400'
                                      }`}
                                    >
                                      {done ? <Check className="w-3 h-3" /> : sIdx + 1}
                                    </div>
                                    <span className={`text-[10px] font-extrabold truncate max-w-full ${
                                      done ? 'text-emerald-700' : activeStep ? 'text-amber-700' : 'text-slate-400'
                                    }`}>
                                      {isTelugu ? st.te : st.en}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Structured Two-Column Customer & Service Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                          {/* Customer Contact Card */}
                          <div className="p-4 rounded-2xl bg-white border border-amber-200/75 shadow-2xs flex items-start gap-3.5 hover:border-amber-300 transition-colors">
                            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-black text-base flex items-center justify-center shrink-0 shadow-sm">
                              {b.customerName.charAt(0)}
                            </div>
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                                {isTelugu ? 'కస్టమర్ వివరాలు' : 'Customer Details'}
                              </span>
                              <h4 className="text-sm sm:text-base font-black text-slate-900 truncate leading-tight">
                                {b.customerName}
                              </h4>
                              <p className="text-xs text-slate-600 flex items-center gap-1 truncate font-medium">
                                <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                <span className="truncate">{b.location || `${b.villageName} Local`}</span>
                              </p>
                              <div className="flex items-center gap-2 pt-1">
                                <a
                                  href={`tel:${b.customerPhone}`}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-[11px] font-black transition-all shadow-2xs"
                                >
                                  <Phone className="w-3 h-3 text-amber-300 shrink-0" />
                                  <span>{isTelugu ? 'కాల్' : 'Call'}</span>
                                </a>
                                <a
                                  href={`https://wa.me/91${b.customerPhone}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black transition-all shadow-2xs"
                                >
                                  <WhatsAppIcon className="w-3 h-3 shrink-0" />
                                  <span>WhatsApp</span>
                                </a>
                              </div>
                            </div>
                          </div>

                          {/* Requested Service & Schedule Card */}
                          <div className="p-4 rounded-2xl bg-white border border-amber-200/75 shadow-2xs flex items-start gap-3.5 hover:border-amber-300 transition-colors">
                            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                              <Wrench className="w-5 h-5" />
                            </div>
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                                {isTelugu ? 'అభ్యర్థించిన సేవ & సమయం' : 'Requested Work & Schedule'}
                              </span>
                              <p className="text-sm font-black text-slate-900 leading-snug">
                                {b.serviceRequested}
                              </p>
                              <p className="text-xs text-slate-600 italic leading-relaxed line-clamp-2">
                                &ldquo;{b.message}&rdquo;
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                {b.vehicleDetails && (
                                  <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-black">
                                    {b.vehicleDetails}
                                  </span>
                                )}
                                {b.preferredTime && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-bold">
                                    <Clock className="w-3 h-3 text-amber-600" />
                                    <span>{b.preferredTime}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Completed Job Details Box */}
                        {isCompleted && (
                          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/60 border border-emerald-200/90 space-y-2.5 shadow-2xs">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                              <span className="text-xs font-black text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                <span>{isTelugu ? 'పూర్తయిన పని & బిల్లు' : 'Submitted Completion Receipt'}</span>
                              </span>
                              <span className="px-3.5 py-1 rounded-full bg-[#0F172A] text-amber-300 font-black text-xs shadow-xs tabular-nums">
                                {isTelugu ? 'బిల్లు:' : 'Billed:'} {b.amount || `₹${b.amountCharged}`}
                              </span>
                            </div>
                            <p className="text-xs text-slate-700 font-semibold leading-relaxed">
                              {b.workDescription || (isTelugu ? 'పని విజయవంతంగా పూర్తయింది.' : 'Job completed successfully.')}
                            </p>
                            {b.reviewSubmitted && (
                              <div className="pt-2 border-t border-emerald-200/70 flex items-center gap-2 text-amber-900 bg-amber-50/80 px-3 py-2 rounded-xl border border-amber-200/70 font-bold text-xs">
                                <Star className="w-4 h-4 fill-amber-500 text-amber-500 shrink-0" />
                                <span>
                                  {b.rating}★ Customer Review: &ldquo;{b.reviewComment}&rdquo;
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Interactive Status Management Bar */}
                        <div className="pt-3 border-t border-amber-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <label
                              htmlFor={`status-${b.id}`}
                              className="text-[11px] font-black text-slate-500 uppercase tracking-wider whitespace-nowrap"
                            >
                              {isTelugu ? 'స్థితి మార్చండి:' : 'Status:'}
                            </label>
                            <select
                              id={`status-${b.id}`}
                              value={b.status}
                              onChange={(e) => handleStatusDropdownChange(b, e.target.value as Enquiry['status'])}
                              className="flex-1 sm:flex-none px-3.5 py-2 rounded-full bg-white border border-amber-200/90 hover:border-amber-400 text-xs font-extrabold text-slate-800 focus:outline-none focus:border-primary shadow-2xs"
                            >
                              <option value="new">{isTelugu ? 'కొత్తది / పెండింగ్' : 'New / Pending'}</option>
                              <option value="accepted">{isTelugu ? 'ఆమోదించబడింది' : 'Accepted'}</option>
                              <option value="in_progress">{isTelugu ? 'పనిలో ఉంది' : 'In Progress'}</option>
                              <option value="completed">{isTelugu ? 'పూర్తయింది' : 'Completed'}</option>
                              <option value="rejected">{isTelugu ? 'తిరస్కరించబడింది' : 'Rejected'}</option>
                              <option value="cancelled">{isTelugu ? 'రద్దు చేయబడింది' : 'Cancelled'}</option>
                            </select>
                          </div>

                          {/* Contextual Fast Primary Actions */}
                          <div className="flex items-center flex-wrap gap-2">
                            {isNew && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => rejectBooking(b.id)}
                                  className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-extrabold transition-colors"
                                >
                                  {isTelugu ? 'తిరస్కరించు' : 'Reject'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => acceptBooking(b.id)}
                                  className="btn-shimmer px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-xs flex items-center gap-1.5"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>{isTelugu ? 'ఆమోదించు' : 'Accept Request'}</span>
                                </button>
                              </>
                            )}

                            {isAccepted && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => startBooking(b.id)}
                                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black shadow-xs flex items-center gap-1.5"
                                >
                                  <Play className="w-3.5 h-3.5 fill-current" />
                                  <span>{isTelugu ? 'పని ప్రారంభించు' : 'Start Work'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCompleteModalTarget({
                                      id: b.id,
                                      customerName: b.customerName,
                                      serviceRequested: b.serviceRequested,
                                      vehicleDetails: b.vehicleDetails,
                                    })
                                  }
                                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-xs flex items-center gap-1.5"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>{isTelugu ? 'పూర్తయినట్లు బిల్లు' : 'Complete & Bill'}</span>
                                </button>
                              </>
                            )}

                            {isInProgress && (
                              <button
                                type="button"
                                onClick={() =>
                                  setCompleteModalTarget({
                                    id: b.id,
                                    customerName: b.customerName,
                                    serviceRequested: b.serviceRequested,
                                    vehicleDetails: b.vehicleDetails,
                                  })
                                }
                                className="btn-shimmer px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-sm flex items-center gap-1.5"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{isTelugu ? 'పూర్తయింది & బిల్లు వేయండి' : 'Mark Completed & Bill'}</span>
                              </button>
                            )}

                            {isCompleted && (
                              <span className="text-xs font-extrabold text-emerald-700 flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200/80">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                <span>{isTelugu ? 'బిల్లు & రివ్యూ లింక్ పూర్తయింది' : 'Completed & Verified'}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Complete Business Profile, Separate WhatsApp Contact, Location, Timings & Portfolio */}
        {(activeView === 'overview' || activeView === 'services') && myProfile && (
          <div ref={profileSectionRef} className="bg-white rounded-3xl p-4 sm:p-8 border border-slate-200/90 shadow-card scroll-mt-20">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 mb-6">
              <div className="flex items-start gap-3">
                <div className="icon-3d-pedestal w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                    {isTelugu ? 'పూర్తి వ్యాపార ప్రొఫైల్ & సంప్రదింపు వివరాలు' : 'Complete Business Profile & Contact Details'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Fill mandatory (<span className="text-rose-600 font-bold">*</span>) and optional details to reach 100% profile completion. You can save progress anytime.
                  </p>
                </div>
              </div>
              <span className="px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black self-start sm:self-center">
                {liveCompletion.percentage}% Complete
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const yrs = Math.max(0, Math.min(60, Math.round(Number(expYearsInput) || 0)));
                const cleanCall = callingPhoneInput.replace(/\D/g, '').slice(-15);
                const cleanWa = waSameAsCalling
                  ? cleanCall
                  : waPhoneInput.replace(/\D/g, '').slice(-15);
                updateProviderProfile(myProfile.id, {
                  name: bizNameInput.trim() || myProfile.name,
                  avatar: avatarInput.trim() || myProfile.avatar,
                  category: categoryInput.trim() || myProfile.category,
                  subcategory: subcategoryInput.trim(),
                  email: emailInput.trim(),
                  callingCountryCode: callingCodeInput,
                  ...(cleanCall.length >= 7 ? { phone: cleanCall } : {}),
                  whatsappSameAsCalling: waSameAsCalling,
                  whatsappCountryCode: waSameAsCalling ? callingCodeInput : waCodeInput,
                  ...(cleanWa.length >= 7 ? { whatsapp: cleanWa } : {}),
                  address: addressInput.trim(),
                  city: cityInput.trim(),
                  state: stateInput.trim(),
                  pincode: pincodeInput.trim(),
                  serviceAreas: serviceAreasInput
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                  workingDays: workingDaysInput,
                  workingHours: workingHoursInput.trim() || '8:00 AM - 8:00 PM',
                  experienceYears: yrs,
                  about: aboutInput.trim() || myProfile.about,
                  gallery: galleryInput
                    .split(/\r?\n|,/)
                    .map((u) => u.trim())
                    .filter((u) => u.startsWith('http')),
                  certifications: certificationsInput
                    .split(',')
                    .map((c) => c.trim())
                    .filter(Boolean),
                });
              }}
              className="space-y-6"
            >
              {/* Section 1: Basic Identity */}
              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 border-b border-slate-100 pb-2">
                  1. Business Identity &amp; Specialization
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-6">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                      Provider / Business Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={bizNameInput}
                      onChange={(e) => setBizNameInput(e.target.value)}
                      placeholder="e.g., Sri Sai Electrical Works"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:border-primary outline-none"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                      Category <span className="text-rose-600">*</span>
                    </label>
                    <select
                      value={categoryInput}
                      onChange={(e) => setCategoryInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 bg-white focus:border-primary outline-none"
                    >
                      {MOCK_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                      Subcategory <span className="text-slate-400 font-semibold">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={subcategoryInput}
                      onChange={(e) => setSubcategoryInput(e.target.value)}
                      placeholder="e.g., House Wiring, Inverter"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:border-primary outline-none"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                      Experience (Years) <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={expYearsInput}
                      onChange={(e) => setExpYearsInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:border-primary outline-none"
                    />
                  </div>
                  <div className="sm:col-span-9">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                      Profile Picture / Logo URL <span className="text-slate-400 font-semibold">(Optional)</span>
                    </label>
                    <input
                      type="url"
                      value={avatarInput}
                      onChange={(e) => setAvatarInput(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:border-primary outline-none"
                    />
                  </div>
                  <div className="sm:col-span-12">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                      Business Description <span className="text-rose-600">*</span>
                    </label>
                    <textarea
                      rows={2}
                      value={aboutInput}
                      onChange={(e) => setAboutInput(e.target.value)}
                      placeholder="Describe your services, tools, guarantees, and specialization..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:border-primary outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Separate Calling & WhatsApp Numbers */}
              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 border-b border-slate-100 pb-2">
                  2. Calling &amp; WhatsApp Contact Numbers
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-6">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                      Primary Calling Number <span className="text-rose-600">*</span>
                    </label>
                    <div className="flex gap-2">
                      <select
                        value={callingCodeInput}
                        onChange={(e) => setCallingCodeInput(e.target.value)}
                        className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white outline-none focus:border-primary"
                      >
                        <option value="+91">+91 (IN)</option>
                        <option value="+1">+1 (US)</option>
                        <option value="+971">+971 (UAE)</option>
                      </select>
                      <input
                        type="tel"
                        value={callingPhoneInput}
                        onChange={(e) => setCallingPhoneInput(e.target.value)}
                        placeholder="10-digit calling number"
                        className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:border-primary outline-none"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-6">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                      Business Email <span className="text-slate-400 font-semibold">(Optional)</span>
                    </label>
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="business@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:border-primary outline-none"
                    />
                  </div>

                  <div className="sm:col-span-12 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold text-slate-900">
                        Is your WhatsApp number the same as your calling number?
                      </span>
                      <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 text-xs font-black">
                        <button
                          type="button"
                          onClick={() => setWaSameAsCalling(true)}
                          className={`px-3.5 py-1 rounded-lg transition-colors ${
                            waSameAsCalling ? 'bg-emerald-600 text-white' : 'text-slate-600'
                          }`}
                        >
                          Yes, Same Number
                        </button>
                        <button
                          type="button"
                          onClick={() => setWaSameAsCalling(false)}
                          className={`px-3.5 py-1 rounded-lg transition-colors ${
                            !waSameAsCalling ? 'bg-slate-900 text-white' : 'text-slate-600'
                          }`}
                        >
                          No, Use Different WhatsApp
                        </button>
                      </div>
                    </div>

                    {!waSameAsCalling ? (
                      <div>
                        <label className="block text-[11px] font-black uppercase tracking-wider text-slate-700 mb-1.5">
                          Dedicated WhatsApp Number <span className="text-rose-600">*</span>
                        </label>
                        <div className="flex gap-2 max-w-md">
                          <select
                            value={waCodeInput}
                            onChange={(e) => setWaCodeInput(e.target.value)}
                            className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white outline-none focus:border-primary"
                          >
                            <option value="+91">+91 (IN)</option>
                            <option value="+1">+1 (US)</option>
                            <option value="+971">+971 (UAE)</option>
                          </select>
                          <input
                            type="tel"
                            value={waPhoneInput}
                            onChange={(e) => setWaPhoneInput(e.target.value)}
                            placeholder="Enter separate WhatsApp number"
                            className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-900 focus:border-primary outline-none"
                          />
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs font-semibold text-emerald-800">
                        WhatsApp enquiries will use {callingCodeInput} {callingPhoneInput || 'your calling number'}.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Section 3: Location, Service Coverage & Schedule */}
              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 border-b border-slate-100 pb-2">
                  3. Address, Service Coverage &amp; Working Schedule
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-12">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                      Complete Business Address <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={addressInput}
                      onChange={(e) => setAddressInput(e.target.value)}
                      placeholder="Shop / Door No, Street, Landmark"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:border-primary outline-none"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                      City / Town <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={cityInput}
                      onChange={(e) => setCityInput(e.target.value)}
                      placeholder="e.g., Kaza"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 focus:border-primary outline-none"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                      State <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={stateInput}
                      onChange={(e) => setStateInput(e.target.value)}
                      placeholder="Andhra Pradesh"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 focus:border-primary outline-none"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                      PIN Code <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={pincodeInput}
                      onChange={(e) => setPincodeInput(e.target.value)}
                      placeholder="e.g., 522503"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:border-primary outline-none"
                    />
                  </div>
                  <div className="sm:col-span-7">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                      Service Areas / Locations Covered <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={serviceAreasInput}
                      onChange={(e) => setServiceAreasInput(e.target.value)}
                      placeholder="Comma-separated (e.g., Kaza, Mangalagiri, Pedakakani)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:border-primary outline-none"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                      Business Hours / Timings <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={workingHoursInput}
                      onChange={(e) => setWorkingHoursInput(e.target.value)}
                      placeholder="8:00 AM - 8:00 PM"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 focus:border-primary outline-none"
                    />
                  </div>
                  <div className="sm:col-span-12">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-2">
                      Working Days <span className="text-rose-600">*</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                        const active = workingDaysInput.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() =>
                              setWorkingDaysInput((prev) =>
                                prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
                              )
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-black border transition-colors ${
                              active
                                ? 'bg-[#0F172A] text-amber-300 border-[#0F172A]'
                                : 'bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 4: Portfolio & Certifications (Optional) */}
              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 border-b border-slate-100 pb-2">
                  4. Portfolio Samples &amp; Certifications <span className="text-slate-400 font-semibold">(Optional)</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-6">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                      Portfolio / Work Sample Image URLs
                    </label>
                    <textarea
                      rows={2}
                      value={galleryInput}
                      onChange={(e) => setGalleryInput(e.target.value)}
                      placeholder="One image URL per line (https://...)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 focus:border-primary outline-none"
                    />
                  </div>
                  <div className="sm:col-span-6">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                      Certifications &amp; Licenses
                    </label>
                    <input
                      type="text"
                      value={certificationsInput}
                      onChange={(e) => setCertificationsInput(e.target.value)}
                      placeholder="Comma-separated (e.g., Licensed Wireman, ISO Certified)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:border-primary outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-3 rounded-full bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-black shadow-md transition-colors"
                >
                  {isTelugu ? 'ప్రొఫైల్ సేవ్ చేయండి' : 'Save Business Profile'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Req #8: Provider Service Listing with Starting Prices Manager */}
        {(activeView === 'overview' || activeView === 'services') && (
          <div ref={servicesSectionRef} className="bg-white rounded-3xl p-4 sm:p-8 border border-slate-200/90 shadow-card scroll-mt-20">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100 mb-6">
              <div className="flex items-start gap-3">
                <div className="icon-3d-pedestal w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0">
                  <Tag className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                    {isTelugu ? 'మీరు అందించే సేవలు & ప్రారంభ ధరలు' : 'My Services & Starting Prices'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    {isTelugu
                      ? 'కొత్త సేవలు, వివరణలు & కనీస ప్రారంభ ధరలను జోడించండి — ఇవి కస్టమర్లకు కనిపిస్తాయి.'
                      : 'Add, edit, or remove your service offerings with minimum starting prices shown to customers.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 shrink-0" />
                  <span>
                    {isTelugu
                      ? `కార్డులో ప్రధానం: ${featuredServiceIds.length}/3`
                      : `Top 3 on Customer Card: ${featuredServiceIds.length}/3`}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={openAddServiceModal}
                  className="btn-shimmer btn-cta-glow inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-black shadow-md whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isTelugu ? 'కొత్త సేవను జోడించు' : 'Add New Service'}</span>
                </button>
              </div>
            </div>

            {myProfile.services.length === 0 ? (
              <div className="py-10 text-center space-y-3 bg-slate-50 rounded-2xl border border-slate-200/70">
                <Wrench className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-600">
                  {isTelugu ? 'ఇంకా సేవలు జోడించబడలేదు.' : 'No services listed yet. Add your first service and starting price.'}
                </p>
                <button
                  type="button"
                  onClick={openAddServiceModal}
                  className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-black"
                >
                  + Add Service
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {myProfile.services.map((s) => {
                  const isFeatured = featuredServiceIds.includes(s.id);
                  return (
                  <div
                    key={s.id}
                    className={`card-interactive p-4 sm:p-5 rounded-2xl border flex flex-col justify-between gap-3 shadow-2xs transition-all ${
                      isFeatured
                        ? 'bg-gradient-to-br from-amber-50/70 via-white to-emerald-50/40 border-amber-300 ring-2 ring-amber-400/15'
                        : 'bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 border-slate-200/90'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-black text-sm sm:text-base text-slate-900 leading-snug">
                          {isTelugu ? s.teluguName : s.name}
                        </h4>
                        <span className="px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-200 font-black text-xs whitespace-nowrap shrink-0">
                          {isTelugu ? `ప్రారంభం ${s.price}` : `Starts ${s.price}`}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {s.description ||
                          (isTelugu
                            ? 'నాణ్యమైన పని, పారదర్శక ప్రారంభ ధరతో తక్షణ బుకింగ్ అందుబాటులో ఉంది.'
                            : 'Complete inspection & skilled service with upfront transparent minimum rate.')}
                      </p>

                      {s.unit && (
                        <span className="inline-block text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                          Unit: {s.unit}
                        </span>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleProviderFeaturedService(myProfile.id, s.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black border transition-all ${
                          isFeatured
                            ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-2xs'
                            : 'bg-white hover:bg-amber-50 text-slate-600 hover:text-amber-800 border-slate-200'
                        }`}
                        title={isFeatured ? 'Pinned to Top 3 Customer Card' : 'Pin to Top 3 on Customer Card'}
                      >
                        <Star className={`w-3.5 h-3.5 ${isFeatured ? 'fill-slate-950 text-slate-950' : 'text-amber-500'}`} />
                        <span>{isFeatured ? (isTelugu ? 'ప్రధాన సేవ' : 'Top 3 Pinned') : (isTelugu ? 'టాప్ 3లో చేర్చు' : 'Feature Top 3')}</span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditServiceModal(s)}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-primary/10 text-slate-600 hover:text-primary transition-colors"
                          title="Edit Service & Starting Price"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeProviderService(myProfile.id, s.id)}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 transition-colors"
                          title="Remove Service"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Req #9: Completely Redesigned Verified Customer Reviews Section (Screenshot 6 Redesign) */}
        {(activeView === 'overview' || activeView === 'reviews') && (
          <div ref={reviewsSectionRef} className="bg-white rounded-3xl p-4 sm:p-8 border border-slate-200/90 shadow-card scroll-mt-20">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100 mb-6">
              <div className="flex items-start gap-3">
                <div className="icon-3d-pedestal w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                    {isTelugu ? 'ధృవీకరించబడిన కస్టమర్ సమీక్షలు & రేటింగ్స్' : 'Verified Customer Reviews & Ratings'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    {isTelugu
                      ? 'పూర్తయిన సర్వీస్ బుకింగ్‌ల తర్వాత కస్టమర్లు ఇచ్చిన నిజమైన అభిప్రాయాలు.'
                      : 'Only customers with completed & billed jobs can rate and review your work.'}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black self-start sm:self-center">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{isTelugu ? '100% ధృవీకృత సమీక్షలు' : '100% Verified Bookings'}</span>
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Rating Breakdown Overview */}
              <div className="lg:col-span-4 p-5 rounded-3xl bg-gradient-to-br from-slate-900 via-[#142D52] to-slate-900 text-white space-y-4 shadow-lg">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-4xl font-black tracking-tight text-white leading-none block">
                      {myProfile.rating}
                    </span>
                    <span className="text-xs text-amber-300 font-bold block mt-1">
                      Out of 5.0 ★
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-0.5 text-amber-400 justify-end">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <span className="text-[11px] text-white/75 font-semibold block mt-1">
                      {myProfile.reviewCount} {isTelugu ? 'మొత్తం సమీక్షలు' : 'Total Verified Reviews'}
                    </span>
                  </div>
                </div>

                {/* Star Distribution Bars */}
                <div className="space-y-2 pt-3 border-t border-white/15">
                  {ratingBreakdown.map((row) => (
                    <div key={row.stars} className="flex items-center gap-2 text-xs">
                      <span className="w-7 font-bold text-amber-300 shrink-0">{row.stars}★</span>
                      <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-400 transition-all duration-500"
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-[11px] font-bold text-white/75 tabular-nums">
                        {row.pct}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Customer Reviews Feed */}
              <div className="lg:col-span-8">
                {myProfile.reviewsList.length === 0 ? (
                  <div className="py-10 px-4 rounded-3xl bg-slate-50 border border-slate-200 text-center space-y-2">
                    <MessageSquareQuote className="w-9 h-9 text-slate-300 mx-auto" />
                    <p className="text-xs sm:text-sm font-bold text-slate-600">
                      {isTelugu ? 'ఇంకా సమీక్షలు నమోదు కాలేదు.' : 'No verified reviews recorded yet.'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {myProfile.reviewsList.map((r) => (
                      <div
                        key={r.id}
                        className="card-interactive p-4 rounded-2xl bg-gradient-to-br from-slate-50/90 to-white border border-slate-200/90 space-y-3 shadow-2xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                              {r.author.charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-black text-xs sm:text-sm text-slate-900 truncate">
                                {r.author}
                              </h4>
                              <span className="text-[10px] font-bold text-emerald-700 inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Verified Customer</span>
                              </span>
                            </div>
                          </div>

                          <div className="px-2 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-black text-xs inline-flex items-center gap-1 shrink-0">
                            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                            <span>{r.rating}.0</span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-100 italic">
                          &ldquo;{r.comment}&rdquo;
                        </p>

                        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400 pt-1">
                          <span>Posted {r.date}</span>
                          <span className="text-slate-500">Completion Confirmed ✓</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Service & Starting Price Modal */}
      {serviceModalOpen && (
        <div className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg p-5 sm:p-7 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900">
                    {editingServiceId
                      ? isTelugu
                        ? 'సేవ & ధరను సవరించండి'
                        : 'Edit Service & Starting Price'
                      : isTelugu
                      ? 'కొత్త సేవను జోడించండి'
                      : 'Add Service with Starting Price'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {isTelugu ? 'కస్టమర్లకు స్పష్టమైన కనీస ధర కనిపిస్తుంది.' : 'Customers will see this offering and minimum starting rate.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setServiceModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="space-y-3.5">
              <div>
                <label className="text-xs font-extrabold text-slate-700 block mb-1">
                  {isTelugu ? 'సేవ పేరు *' : 'Service Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={srvName}
                  onChange={(e) => setSrvName(e.target.value)}
                  placeholder="e.g., Bike Full Periodic Service & Oil Tune"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:bg-white focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-extrabold text-slate-700 block mb-1">
                    {isTelugu ? 'ప్రారంభ ధర (₹) *' : 'Starting Price (₹) *'}
                  </label>
                  <div className="relative">
                    <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="number"
                      min="1"
                      required
                      value={srvStartingPrice}
                      onChange={(e) => setSrvStartingPrice(e.target.value)}
                      placeholder="399"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold focus:bg-white focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-extrabold text-slate-700 block mb-1">
                    {isTelugu ? 'ధర యూనిట్' : 'Pricing Unit'}
                  </label>
                  <select
                    value={srvUnit}
                    onChange={(e) => setSrvUnit(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:bg-white focus:outline-none focus:border-primary"
                  >
                    <option value="per visit">per visit</option>
                    <option value="per service">per service</option>
                    <option value="per hour">per hour</option>
                    <option value="per unit">per unit</option>
                    <option value="">Fixed Package</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-extrabold text-slate-700 block mb-1">
                  {isTelugu ? 'సేవ వివరణ' : 'Service Description'}
                </label>
                <textarea
                  rows={3}
                  value={srvDescription}
                  onChange={(e) => setSrvDescription(e.target.value)}
                  placeholder="Describe what is included in this minimum starting price..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-xs font-extrabold text-slate-700 block mb-1">
                  {isTelugu ? 'తెలుగు పేరు (ఐచ్ఛికం)' : 'Telugu Title (Optional)'}
                </label>
                <input
                  type="text"
                  value={srvTeluguName}
                  onChange={(e) => setSrvTeluguName(e.target.value)}
                  placeholder="ఉదా. బైక్ పూర్తి సర్వీసింగ్"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:bg-white focus:outline-none focus:border-primary"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setServiceModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  {isTelugu ? 'రద్దు' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="btn-shimmer px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-black shadow-md"
                >
                  {editingServiceId
                    ? isTelugu
                      ? 'సేవను సేవ్ చేయండి'
                      : 'Save Changes'
                    : isTelugu
                    ? 'సేవను ప్రచురించండి'
                    : 'Publish Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Completion Modal for Providers to Enter Work Details & Final Amount Charged */}
      {completeModalTarget && (
        <CompleteJobModal
          isOpen={true}
          onClose={() => setCompleteModalTarget(null)}
          bookingId={completeModalTarget.id}
          customerName={completeModalTarget.customerName}
          serviceRequested={completeModalTarget.serviceRequested}
          vehicleDetails={completeModalTarget.vehicleDetails}
        />
      )}
    </div>
  );
}

export default function ProviderDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface-bg flex items-center justify-center p-6">
          <div className="w-10 h-10 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
        </div>
      }
    >
      <ProviderDashboardContent />
    </Suspense>
  );
}
