import { isSupabaseConfigured, hasServiceRoleKey } from '../env';
import { createSupabaseAdminClient, createSupabaseServerClient } from '../supabase/server';
import { hashPassword } from '../security/crypto';
import { checkGlobalEmailAndPhoneUniqueness, registerOnboardedListingInCatalog, saveRegisteredUser } from './repository';
import {
  recordAuditHistory,
  stampCreate,
  stampSoftDelete,
  stampUpdate,
  SYSTEM_ACTOR,
  type AuditActor,
  type AuditFields,
} from './audit';
import type { UserRole } from '@/data/types';

export interface MembershipPlan {
  id: string;
  code: string;
  name: string;
  teluguName: string;
  description: string;
  leadLimit: number;
  priceInr: number;
  durationDays: number;
  applicableRoles: ('provider' | 'business' | 'property_owner')[];
  features: string[];
  isActive: boolean;
}

export type MembershipStatus =
  | 'not_purchased'
  | 'pending_payment'
  | 'payment_failed'
  | 'active'
  | 'expired'
  | 'exhausted'
  | 'cancelled'
  | 'suspended'
  | 'inactive';

export interface UserMembership {
  id: string;
  ownerId: string;
  ownerRole: 'provider' | 'business' | 'property_owner';
  planId: string;
  planName: string;
  totalLeads: number;
  leadsUsed: number;
  remainingLeads: number;
  activatedAt: string;
  expiresAt: string;
  status: MembershipStatus;
}

export interface MembershipPaymentRecord {
  id: string;
  membershipId: string | null;
  ownerId: string;
  ownerRole: 'provider' | 'business' | 'property_owner';
  planId: string;
  amountInr: number;
  paymentStatus: 'succeeded' | 'pending' | 'failed' | 'refunded' | 'cancelled';
  paymentRef: string;
  paidAt: string | null;
}

export interface SuccessStoryRecord {
  id: string;
  name: string;
  teluguName: string;
  owner: string;
  category: string;
  segment: 'repairs' | 'retail' | 'home';
  location: string;
  avatar: string;
  beforeStat: string;
  afterStat: string;
  growthMetric: string;
  secondaryMetric: string;
  quoteEn: string;
  quoteTe: string;
  accentGradient: string;
  badgeClass: string;
}

export interface OnboardedUserRecord extends Partial<AuditFields> {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  role: UserRole;
  villageId?: string;
  villageName?: string;
  businessName?: string;
  category?: string;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
}

interface MembershipMemoryStore {
  plans: MembershipPlan[];
  memberships: UserMembership[];
  payments: MembershipPaymentRecord[];
  allocations: Set<string>;
  stories: SuccessStoryRecord[];
  onboardedUsers: (OnboardedUserRecord & { passwordHash?: string })[];
}

const g = globalThis as unknown as { __a2zMembershipStore?: MembershipMemoryStore };

const SEED_PLANS: MembershipPlan[] = [
  {
    id: 'plan_basic_10',
    code: 'basic_10',
    name: 'Basic Membership',
    teluguName: 'బేసిక్ మెంబర్‌షిప్',
    description: 'Start receiving verified customer leads with 0% job commission.',
    leadLimit: 10,
    priceInr: 499,
    durationDays: 0,
    applicableRoles: ['provider', 'business', 'property_owner'],
    features: [
      'Up to 10 verified leads',
      'Listed in customer search & discovery',
      'Instant booking notifications',
      '0% commission on completed jobs',
    ],
    isActive: true,
  },
  {
    id: 'plan_growth_30',
    code: 'growth_30',
    name: 'Growth Membership',
    teluguName: 'గ్రోత్ మెంబర్‌షిప్',
    description: 'Ideal for busy workshops and growing local stores.',
    leadLimit: 30,
    priceInr: 1199,
    durationDays: 0,
    applicableRoles: ['provider', 'business', 'property_owner'],
    features: [
      'Up to 30 verified leads',
      'Priority local hub visibility',
      'Instant booking & WhatsApp alerts',
      'Dedicated earnings & lead dashboard',
    ],
    isActive: true,
  },
  {
    id: 'plan_pro_100',
    code: 'pro_100',
    name: 'Pro Membership',
    teluguName: 'ప్రో మెంబర్‌షిప్',
    description: 'Maximum lead capacity for established service teams and retailers.',
    leadLimit: 100,
    priceInr: 2999,
    durationDays: 0,
    applicableRoles: ['provider', 'business', 'property_owner'],
    features: [
      'Up to 100 verified leads',
      'Top discovery placement',
      'Featured promotional banner eligibility',
      'Full analytics & priority support',
    ],
    isActive: true,
  },
];

function getMemStore(): MembershipMemoryStore {
  if (!g.__a2zMembershipStore) {
    const now = Date.now();
    const days = (n: number) => new Date(now + n * 86400_000).toISOString();
    g.__a2zMembershipStore = {
      plans: structuredClone(SEED_PLANS),
      memberships: [
        { id: 'mem_p_2', ownerId: 'p_2', ownerRole: 'provider', planId: 'plan_growth_30', planName: 'Growth Membership', totalLeads: 30, leadsUsed: 11, remainingLeads: 19, activatedAt: days(-15), expiresAt: days(45), status: 'active' },
        { id: 'mem_p_3', ownerId: 'p_3', ownerRole: 'provider', planId: 'plan_basic_10', planName: 'Basic Membership', totalLeads: 10, leadsUsed: 4, remainingLeads: 6, activatedAt: days(-7), expiresAt: days(23), status: 'active' },
        { id: 'mem_b_2', ownerId: 'b_2', ownerRole: 'business', planId: 'plan_basic_10', planName: 'Basic Membership', totalLeads: 10, leadsUsed: 5, remainingLeads: 5, activatedAt: days(-8), expiresAt: days(22), status: 'active' },
        { id: 'mem_b_3', ownerId: 'b_3', ownerRole: 'business', planId: 'plan_pro_100', planName: 'Pro Membership', totalLeads: 100, leadsUsed: 24, remainingLeads: 76, activatedAt: days(-20), expiresAt: days(70), status: 'active' },
      ],
      payments: [
        { id: 'pay_2', membershipId: 'mem_p_2', ownerId: 'p_2', ownerRole: 'provider', planId: 'plan_growth_30', amountInr: 1199, paymentStatus: 'succeeded', paymentRef: 'A2Z-PAY-1002', paidAt: days(-15) },
        { id: 'pay_3', membershipId: 'mem_p_3', ownerId: 'p_3', ownerRole: 'provider', planId: 'plan_basic_10', amountInr: 499, paymentStatus: 'succeeded', paymentRef: 'A2Z-PAY-1003', paidAt: days(-7) },
        { id: 'pay_5', membershipId: 'mem_b_2', ownerId: 'b_2', ownerRole: 'business', planId: 'plan_basic_10', amountInr: 499, paymentStatus: 'succeeded', paymentRef: 'A2Z-PAY-1005', paidAt: days(-8) },
        { id: 'pay_6', membershipId: 'mem_b_3', ownerId: 'b_3', ownerRole: 'business', planId: 'plan_pro_100', amountInr: 2999, paymentStatus: 'succeeded', paymentRef: 'A2Z-PAY-1006', paidAt: days(-20) },
        { id: 'pay_failed', membershipId: null, ownerId: 'b_2', ownerRole: 'business', planId: 'plan_growth_30', amountInr: 1199, paymentStatus: 'failed', paymentRef: 'A2Z-PAY-1008', paidAt: null },
        { id: 'pay_refunded', membershipId: null, ownerId: 'p_3', ownerRole: 'provider', planId: 'plan_basic_10', amountInr: 499, paymentStatus: 'refunded', paymentRef: 'A2Z-PAY-1009', paidAt: days(-25) },
      ],
      allocations: new Set(),
      stories: [
        {
          id: 'story_1',
          name: 'Babu Rao Multi-Service Hub',
          teluguName: 'బాబు రావు మల్టీ-సర్వీస్ హబ్',
          owner: 'N. Babu Rao • Lead Technician',
          category: 'Auto & Field Repairs',
          segment: 'repairs',
          location: 'Kaza & Nearby Towns',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
          beforeStat: '12 jobs/mo',
          afterStat: '41 jobs/mo',
          growthMetric: '+3.4x Monthly Bookings',
          secondaryMetric: '₹0 Commission',
          quoteEn: 'Customers used to find me only by word-of-mouth on one street. With A to Z Services, verified homeowners and commuters from 6 nearby towns book me every day.',
          quoteTe: 'ఏ టు జెడ్ సర్వీసెస్ లో చేరిన తర్వాత రోజువారీ బుకింగ్‌లు 3.4 రెట్లు పెరిగాయి. ఎలాంటి కమీషన్ లేకుండా 100% ఆదాయం నాకే వస్తోంది.',
          accentGradient: 'from-blue-600 to-indigo-700',
          badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
        },
        {
          id: 'story_2',
          name: 'Sri Vijaya Agro & Hardware Store',
          teluguName: 'శ్రీ విజయ ఆగ్రో & హార్డ్‌వేర్ స్టోర్',
          owner: 'M. Krishna Murthy • Proprietor',
          category: 'Local Retail Shop',
          segment: 'retail',
          location: 'Chinchinaada Hub',
          avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=300',
          beforeStat: '45 calls/mo',
          afterStat: '180+ calls/mo',
          growthMetric: '+180 Store Enquiries',
          secondaryMetric: '4.9 ★ Verified Shop',
          quoteEn: 'Sharing our seasonal poster ad on the home feed brought 180+ direct WhatsApp enquiries within three weeks. Both store walk-ins and home deliveries doubled.',
          quoteTe: 'మా దుకాణం పోస్టర్ ప్రకటన ద్వారా కేవలం మూడు వారాల్లోనే 180+ కొత్త కస్టమర్ల నుండి విచారణలు వచ్చాయి.',
          accentGradient: 'from-emerald-600 to-teal-700',
          badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        },
        {
          id: 'story_3',
          name: 'Godavari Cooling & Home Care Team',
          teluguName: 'గోదావరి కూలింగ్ & హోమ్ కేర్ టీమ్',
          owner: 'S. Ramesh Naidu • AC & Appliance Tech',
          category: 'AC, RO & Electrical',
          segment: 'home',
          location: 'Palakollu & Bhimavaram',
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300',
          beforeStat: '38% repeat',
          afterStat: '92% repeat',
          growthMetric: '92% Repeat Customers',
          secondaryMetric: 'Rewards Partner',
          quoteEn: 'Transparent starting prices plus 10-service monthly loyalty rewards encourage families to book verified professionals directly instead of risky unverified contacts.',
          quoteTe: 'స్పష్టమైన ప్రారంభ ధరలు మరియు నెలవారీ 10 సేవల లాయల్టీ ప్రోగ్రామ్ వల్ల కస్టమర్లు మళ్లీ మళ్లీ మమ్మల్నే బుక్ చేసుకుంటున్నారు.',
          accentGradient: 'from-amber-500 to-orange-600',
          badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
        },
        {
          id: 'story_4',
          name: 'Lakshmi Electrical & Inverter Solutions',
          teluguName: 'లక్ష్మి ఎలక్ట్రికల్ & ఇన్వర్టర్ సొల్యూషన్స్',
          owner: 'P. Subba Rao • Licensed Wireman',
          category: 'Electrical & Solar',
          segment: 'home',
          location: 'Kaza & Pedakakani',
          avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=300',
          beforeStat: '9 jobs/mo',
          afterStat: '29 jobs/mo',
          growthMetric: '+220% House Wiring Calls',
          secondaryMetric: 'Aadhaar Verified',
          quoteEn: 'Before joining A2Z Services my inverter installation business slowed down every off-season. Verified local leads keep our two-person team booked all week.',
          quoteTe: 'ఆఫ్-సీజన్ లో కూడా ఇప్పుడు ప్రతి వారం పూర్తి పని లభిస్తోంది. స్థానిక కుటుంబాల నుండి నేరుగా కాల్స్ వస్తున్నాయి.',
          accentGradient: 'from-indigo-600 to-violet-700',
          badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        },
        {
          id: 'story_5',
          name: 'Srinivasa Motors & Tyre Point',
          teluguName: 'శ్రీనివాస మోటార్స్ & టైర్ పాయింట్',
          owner: 'V. Appa Rao • Workshop Owner',
          category: 'Two-Wheeler & Car Care',
          segment: 'repairs',
          location: 'Vijayawada Rural',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300',
          beforeStat: '25 visits/mo',
          afterStat: '78 visits/mo',
          growthMetric: '3x Workshop Footfall',
          secondaryMetric: '100% Lead Tracking',
          quoteEn: 'Tracking our remaining Basic membership leads inside the dashboard helps us plan spare-parts stock and upgrade right before peak festival weeks.',
          quoteTe: 'డ్యాష్‌బోర్డ్‌లో మిగిలిన లీడ్స్ సులభంగా కనిపించడం వల్ల మా వర్క్‌షాప్ పనులను ముందుగానే ప్లాన్ చేసుకోగలుగుతున్నాము.',
          accentGradient: 'from-rose-600 to-pink-700',
          badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
        },
        {
          id: 'story_6',
          name: 'Annapurna Catering & Event Essentials',
          teluguName: 'అన్నపూర్ణ క్యాటరింగ్ & ఈవెంట్స్',
          owner: 'G. Padmavathi • Founder',
          category: 'Events & Catering',
          segment: 'retail',
          location: 'Bhimavaram & Nearby',
          avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300',
          beforeStat: '3 events/mo',
          afterStat: '11 events/mo',
          growthMetric: '+8 Monthly Event Orders',
          secondaryMetric: 'Verified Local Brand',
          quoteEn: 'Families love checking verified ratings before booking wedding and housewarming catering. We grew from small orders to full mandal coverage in two months.',
          quoteTe: 'పెళ్లిళ్లు & గృహప్రవేశాలకు మాకు ఇప్పుడు సమీప గ్రామాల నుండి కూడా ఆర్డర్లు వస్తున్నాయి.',
          accentGradient: 'from-teal-600 to-cyan-700',
          badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
        },
      ],
      onboardedUsers: [
        { id: 'v_admin_kaza', fullName: 'Chalasani Venkateswara Rao', phone: '9848022331', role: 'village_admin', villageId: 'v_kaza', villageName: 'Kaza', isActive: true, isVerified: true, createdAt: days(-60) },
      ],
    };
  }
  return g.__a2zMembershipStore;
}

async function getDb() {
  if (!isSupabaseConfigured()) return null;
  if (hasServiceRoleKey()) return createSupabaseAdminClient();
  return createSupabaseServerClient();
}

function normalizeStatus(m: { totalLeads: number; leadsUsed: number; expiresAt?: string; status: string }): UserMembership['status'] {
  if (
    m.status === 'not_purchased' ||
    m.status === 'pending_payment' ||
    m.status === 'payment_failed' ||
    m.status === 'expired' ||
    m.status === 'cancelled' ||
    m.status === 'suspended' ||
    m.status === 'inactive'
  ) {
    return m.status;
  }
  if (m.leadsUsed >= m.totalLeads) return 'exhausted';
  return 'active';
}

export async function listMembershipPlans(): Promise<MembershipPlan[]> {
  const db = await getDb();
  if (db) {
    try {
      const { data, error } = await db
        .from('membership_plans')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });
      if (!error && data && data.length > 0) {
        return data.map((row: any) => ({
          id: row.id,
          code: row.code,
          name: row.name,
          teluguName: row.telugu_name,
          description: row.description || '',
          leadLimit: Number(row.lead_limit),
          priceInr: Number(row.price_inr),
          durationDays: Number(row.duration_days),
          applicableRoles: Array.isArray(row.applicable_roles)
            ? Array.from(new Set([...row.applicable_roles, 'property_owner']))
            : ['provider', 'business', 'property_owner'],
          features: Array.isArray(row.features) ? row.features : [],
          isActive: Boolean(row.is_active),
        }));
      }
    } catch {
      // fall through
    }
  }
  return getMemStore().plans.filter((p) => p.isActive);
}

export async function getMembershipForOwner(ownerId: string): Promise<UserMembership | null> {
  const memExisting = getMemStore().memberships.find((m) => m.ownerId === ownerId);
  if (memExisting) {
    const status = normalizeStatus(memExisting);
    return { ...memExisting, status, remainingLeads: Math.max(0, memExisting.totalLeads - memExisting.leadsUsed) };
  }

  const db = await getDb();
  if (db) {
    try {
      const { data, error } = await db
        .from('user_memberships')
        .select('*, membership_plans(name)')
        .eq('owner_id', ownerId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!error && data) {
        const totalLeads = Number(data.total_leads);
        const leadsUsed = Number(data.leads_used);
        const status = normalizeStatus({
          totalLeads,
          leadsUsed,
          expiresAt: data.expires_at,
          status: data.status,
        });
        return {
          id: data.id,
          ownerId: data.owner_id,
          ownerRole: data.owner_role,
          planId: data.plan_id,
          planName: (data as any).membership_plans?.name || 'Membership Plan',
          totalLeads,
          leadsUsed,
          remainingLeads: Math.max(0, totalLeads - leadsUsed),
          activatedAt: data.activated_at,
          expiresAt: data.expires_at,
          status,
        };
      }
    } catch {
      // fall through
    }
  }

  const mem = getMemStore().memberships.find((m) => m.ownerId === ownerId);
  if (!mem) return null;
  const status = normalizeStatus(mem);
  return { ...mem, status, remainingLeads: Math.max(0, mem.totalLeads - mem.leadsUsed) };
}

export async function getEligibleOwnerIds(ownerRole: 'provider' | 'business' | 'property_owner'): Promise<Set<string>> {
  const eligible = new Set<string>();
  const memOverridden = new Set<string>();

  for (const m of getMemStore().memberships) {
    if (m.ownerRole === ownerRole) {
      memOverridden.add(m.ownerId);
      if (normalizeStatus(m) === 'active') {
        eligible.add(m.ownerId);
      }
    }
  }

  const db = await getDb();
  if (db) {
    try {
      const { data, error } = await db
        .from('user_memberships')
        .select('owner_id, total_leads, leads_used, expires_at, status')
        .eq('owner_role', ownerRole);
      if (!error && data && data.length > 0) {
        for (const row of data as any[]) {
          if (memOverridden.has(row.owner_id)) continue;
          const st = normalizeStatus({
            totalLeads: Number(row.total_leads),
            leadsUsed: Number(row.leads_used),
            expiresAt: row.expires_at,
            status: row.status,
          });
          if (st === 'active') eligible.add(row.owner_id);
        }
      }
    } catch {
      // fall through
    }
  }

  return eligible;
}

export async function getTotalPlatformEarnings(): Promise<number> {
  const db = await getDb();
  if (db) {
    try {
      const { data, error } = await db
        .from('membership_payments')
        .select('amount_inr')
        .eq('payment_status', 'succeeded');
      if (!error && data) {
        return data.reduce((sum: number, row: any) => sum + Number(row.amount_inr || 0), 0);
      }
    } catch {
      // fall through
    }
  }
  return getMemStore()
    .payments.filter((p) => p.paymentStatus === 'succeeded')
    .reduce((sum, p) => sum + p.amountInr, 0);
}

export async function purchaseMembershipPlan(params: {
  ownerId: string;
  ownerRole: 'provider' | 'business' | 'property_owner';
  planId: string;
  actor?: AuditActor;
  paymentOutcome?: 'succeeded' | 'pending' | 'failed' | 'cancelled';
  idempotencyKey?: string;
}): Promise<{ success: boolean; membership?: UserMembership; totalPlatformEarnings?: number; error?: string; statusCode?: number }> {
  const plans = await listMembershipPlans();
  const plan = plans.find((p) => p.id === params.planId || p.code === params.planId);
  if (!plan || !plan.isActive) {
    return { success: false, error: 'Selected membership plan is not available.', statusCode: 404 };
  }
  if (!plan.applicableRoles.includes(params.ownerRole)) {
    return { success: false, error: 'This membership plan is not valid for your account role.', statusCode: 403 };
  }

  const store = getMemStore();
  if (params.idempotencyKey) {
    const existingPay = store.payments.find((p) => p.paymentRef === params.idempotencyKey);
    if (existingPay) {
      const existingMem = store.memberships.find((m) => m.ownerId === params.ownerId);
      const totalPlatformEarnings = await getTotalPlatformEarnings();
      return {
        success: existingPay.paymentStatus === 'succeeded',
        membership: existingMem,
        totalPlatformEarnings,
        ...(existingPay.paymentStatus !== 'succeeded'
          ? { error: 'Duplicate payment callback ignored; membership not activated.', statusCode: 409 }
          : {}),
      };
    }
  }

  const outcome = params.paymentOutcome || 'succeeded';
  const now = new Date();
  const auditActor = params.actor || { id: params.ownerId, role: params.ownerRole, name: params.ownerRole };
  const audit = stampCreate(auditActor, now.toISOString());
  const expiresAt = new Date(now.getTime() + 36500 * 86400_000).toISOString();
  const membershipId = `mem_${params.ownerId}_${Date.now()}`;
  const paymentId = `pay_${Date.now()}_${Math.floor(100 + Math.random() * 899)}`;
  const paymentRef = params.idempotencyKey || `A2Z-PAY-${Date.now()}-${Math.floor(1000 + Math.random() * 8999)}`;

  if (outcome !== 'succeeded') {
    const failedStatus: MembershipStatus =
      outcome === 'pending'
        ? 'pending_payment'
        : outcome === 'cancelled'
        ? 'cancelled'
        : 'payment_failed';
    const paymentStatus: MembershipPaymentRecord['paymentStatus'] =
      outcome === 'pending' ? 'pending' : outcome === 'cancelled' ? 'cancelled' : 'failed';

    const failedMembership: UserMembership = {
      id: membershipId,
      ownerId: params.ownerId,
      ownerRole: params.ownerRole,
      planId: plan.id,
      planName: plan.name,
      totalLeads: 0,
      leadsUsed: 0,
      remainingLeads: 0,
      activatedAt: audit.createdAt,
      expiresAt,
      status: failedStatus,
    };

    store.memberships = [
      failedMembership,
      ...store.memberships.filter((m) => m.ownerId !== params.ownerId),
    ];
    store.payments = [
      {
        id: paymentId,
        membershipId: null,
        ownerId: params.ownerId,
        ownerRole: params.ownerRole,
        planId: plan.id,
        amountInr: plan.priceInr,
        paymentStatus,
        paymentRef,
        paidAt: null,
      },
      ...store.payments,
    ];

    await recordAuditHistory({
      entityType: 'payment',
      entityId: paymentId,
      action: 'payment',
      actor: auditActor,
      changes: {
        paymentStatus: { before: null, after: paymentStatus },
        membershipStatus: { before: null, after: failedStatus },
      },
      createdAt: audit.createdAt,
    });

    return {
      success: false,
      membership: failedMembership,
      error:
        outcome === 'pending'
          ? 'Payment is pending confirmation. Your profile remains hidden until payment succeeds.'
          : outcome === 'cancelled'
          ? 'Payment was cancelled. Membership was not activated.'
          : 'Payment verification failed. Membership was not activated.',
      statusCode: 402,
    };
  }

  const createdMembership: UserMembership = {
    id: membershipId,
    ownerId: params.ownerId,
    ownerRole: params.ownerRole,
    planId: plan.id,
    planName: plan.name,
    totalLeads: plan.leadLimit,
    leadsUsed: 0,
    remainingLeads: plan.leadLimit,
    activatedAt: audit.createdAt,
    expiresAt,
    status: 'active',
  };

  // Update memory store
  store.memberships = [
    createdMembership,
    ...store.memberships.filter((m) => m.ownerId !== params.ownerId),
  ];
  store.payments = [
    {
      id: paymentId,
      membershipId,
      ownerId: params.ownerId,
      ownerRole: params.ownerRole,
      planId: plan.id,
      amountInr: plan.priceInr,
      paymentStatus: 'succeeded',
      paymentRef,
      paidAt: audit.createdAt,
    },
    ...store.payments,
  ];

  const db = await getDb();
  if (db) {
    try {
      await db
        .from('user_memberships')
        .update({ status: 'inactive', updated_at: audit.createdAt })
        .eq('owner_id', params.ownerId)
        .eq('status', 'active');

      await db.from('user_memberships').insert({
        id: membershipId,
        owner_id: params.ownerId,
        owner_role: params.ownerRole,
        plan_id: plan.id,
        total_leads: plan.leadLimit,
        leads_used: 0,
        activated_at: audit.createdAt,
        expires_at: expiresAt,
        status: 'active',
        created_at: audit.createdAt,
        updated_at: audit.updatedAt,
      });

      await db.from('membership_payments').insert({
        id: paymentId,
        membership_id: membershipId,
        owner_id: params.ownerId,
        owner_role: params.ownerRole,
        plan_id: plan.id,
        amount_inr: plan.priceInr,
        payment_status: 'succeeded',
        payment_ref: paymentRef,
        payment_method: 'server_verified',
        paid_at: audit.createdAt,
        created_by: audit.createdBy,
        created_at: audit.createdAt,
        updated_by: audit.updatedBy,
        updated_at: audit.updatedAt,
      });
    } catch {
      // keep memory store synchronized
    }
  }

  await recordAuditHistory({
    entityType: 'membership',
    entityId: membershipId,
    action: 'create',
    actor: auditActor,
    changes: {
      planId: { before: null, after: plan.id },
      totalLeads: { before: null, after: plan.leadLimit },
      status: { before: null, after: 'active' },
    },
    createdAt: audit.createdAt,
  });

  await recordAuditHistory({
    entityType: 'payment',
    entityId: paymentId,
    action: 'payment',
    actor: auditActor,
    changes: {
      amountInr: { before: null, after: plan.priceInr },
      paymentStatus: { before: null, after: 'succeeded' },
      paymentRef: { before: null, after: paymentRef },
    },
    createdAt: audit.createdAt,
  });

  const totalPlatformEarnings = await getTotalPlatformEarnings();
  return { success: true, membership: createdMembership, totalPlatformEarnings };
}

export async function allocateLeadToOwner(params: {
  enquiryId: string;
  ownerId: string;
  ownerRole: 'provider' | 'business';
}): Promise<{ allowed: boolean; membership?: UserMembership; error?: string; statusCode?: number }> {
  const dedupeKey = `${params.enquiryId}:${params.ownerId}`;
  const store = getMemStore();
  if (store.allocations.has(dedupeKey)) {
    const existing = await getMembershipForOwner(params.ownerId);
    return { allowed: true, membership: existing || undefined };
  }

  const current = await getMembershipForOwner(params.ownerId);
  if (!current || current.status !== 'active' || current.remainingLeads <= 0) {
    return {
      allowed: false,
      error:
        current?.status === 'exhausted'
          ? 'This partner has exhausted their membership lead limit and is temporarily unavailable.'
          : 'This partner does not currently have an active membership to receive leads.',
      statusCode: 409,
    };
  }

  const nextUsed = current.leadsUsed + 1;
  const nextStatus: UserMembership['status'] = nextUsed >= current.totalLeads ? 'exhausted' : 'active';
  const updated: UserMembership = {
    ...current,
    leadsUsed: nextUsed,
    remainingLeads: Math.max(0, current.totalLeads - nextUsed),
    status: nextStatus,
  };

  store.allocations.add(dedupeKey);
  store.memberships = store.memberships.map((m) => (m.id === current.id ? updated : m));

  const db = await getDb();
  if (db) {
    try {
      const { error: allocErr } = await db.from('lead_allocations').insert({
        id: `alloc_${Date.now()}_${Math.floor(100 + Math.random() * 899)}`,
        enquiry_id: params.enquiryId,
        owner_id: params.ownerId,
        owner_role: params.ownerRole,
        membership_id: current.id,
      });
      if (!allocErr) {
        await db
          .from('user_memberships')
          .update({ leads_used: nextUsed, status: nextStatus, updated_at: new Date().toISOString() })
          .eq('id', current.id);
      }
    } catch {
      // safe fallback
    }
  }

  return { allowed: true, membership: updated };
}

export async function listSuccessStories(limit?: number): Promise<{ items: SuccessStoryRecord[]; total: number }> {
  const db = await getDb();
  if (db) {
    try {
      const { data, error } = await db
        .from('success_stories')
        .select('*')
        .eq('is_published', true)
        .order('sort_order', { ascending: true });
      if (!error && data && data.length > 0) {
        const mapped: SuccessStoryRecord[] = data.map((s: any) => ({
          id: s.id,
          name: s.name,
          teluguName: s.telugu_name,
          owner: s.owner,
          category: s.category,
          segment: s.segment,
          location: s.location,
          avatar: s.avatar,
          beforeStat: s.before_stat,
          afterStat: s.after_stat,
          growthMetric: s.growth_metric,
          secondaryMetric: s.secondary_metric,
          quoteEn: s.quote_en,
          quoteTe: s.quote_te,
          accentGradient: s.accent_gradient,
          badgeClass: s.badge_class,
        }));
        return {
          items: limit && limit > 0 ? mapped.slice(0, limit) : mapped,
          total: mapped.length,
        };
      }
    } catch {
      // fallback to memory seed
    }
  }

  const all = getMemStore().stories;
  return {
    items: limit && limit > 0 ? all.slice(0, limit) : all,
    total: all.length,
  };
}

export async function listOnboardedUsers(): Promise<OnboardedUserRecord[]> {
  const memUsers = getMemStore()
    .onboardedUsers.filter((u) => !u.deletedAt)
    .map(({ passwordHash: _omitted, ...u }) => u);
  const db = await getDb();
  if (db) {
    try {
      const { data, error } = await db
        .from('profiles')
        .select('id, full_name, phone, email, role, village_id, village_name, is_active, is_verified, created_at')
        .order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        const deletedIds = new Set(
          getMemStore().onboardedUsers.filter((u) => u.deletedAt).map((u) => u.id)
        );
        const dbUsers: OnboardedUserRecord[] = data
          .filter((r: any) => !deletedIds.has(r.id) && r.is_active !== false)
          .map((r: any) => ({
            id: r.id,
            fullName: r.full_name,
            phone: r.phone,
            email: r.email || undefined,
            role: r.role as UserRole,
            villageId: r.village_id || undefined,
            villageName: r.village_name || undefined,
            isActive: r.is_active !== false,
            isVerified: Boolean(r.is_verified),
            createdAt: r.created_at,
          }));
        const seen = new Set(dbUsers.map((u) => u.phone));
        return [...dbUsers, ...memUsers.filter((u) => !seen.has(u.phone))];
      }
    } catch {
      // fallback
    }
  }
  return memUsers;
}

export async function onboardUserByAdmin(payload: {
  fullName: string;
  phone: string;
  email?: string;
  password: string;
  role: Exclude<UserRole, 'guest'>;
  villageId: string;
  villageName: string;
  businessName?: string;
  category?: string;
  actor?: AuditActor;
}): Promise<{ success: boolean; user?: OnboardedUserRecord & Partial<AuditFields>; error?: string; statusCode?: number }> {
  const store = getMemStore();
  const normEmail = payload.email?.trim().toLowerCase() || '';
  const normPhone = payload.phone.replace(/\D/g, '').slice(-10) || payload.phone;

  const existingEmail = normEmail
    ? store.onboardedUsers.find((u) => u.email?.trim().toLowerCase() === normEmail)
    : undefined;
  if (existingEmail) {
    return {
      success: false,
      error: 'This email address is already registered. Please log in using your existing account.',
      statusCode: 409,
    };
  }
  const existingPhone = store.onboardedUsers.find((u) => u.phone.replace(/\D/g, '').slice(-10) === normPhone);
  if (existingPhone) {
    return {
      success: false,
      error: 'This mobile number is already registered. Please use your existing account.',
      statusCode: 409,
    };
  }

  const globalDup = await checkGlobalEmailAndPhoneUniqueness(normEmail || undefined, normPhone);
  if (globalDup.error) {
    return {
      success: false,
      error: globalDup.error,
      statusCode: 409,
    };
  }

  let userId = `usr_${Date.now()}`;
  const passwordHash = hashPassword(payload.password);
  const authEmail = normEmail || `${normPhone}@atozservices.local`;

  const db = await getDb();
  if (db && hasServiceRoleKey()) {
    try {
      const adminClient = createSupabaseAdminClient();
      if (adminClient) {
        const { data: createdAuth, error: authErr } = await adminClient.auth.admin.createUser({
          email: authEmail,
          password: payload.password,
          email_confirm: true,
          user_metadata: {
            full_name: payload.fullName,
            phone: payload.phone,
            role: payload.role,
            village_id: payload.villageId,
          },
        });
        if (authErr) {
          const isDup = authErr.message?.toLowerCase().includes('already') || authErr.status === 422;
          return {
            success: false,
            error: isDup ? 'An account with this phone or email already exists.' : 'Unable to create auth account.',
            statusCode: isDup ? 409 : 400,
          };
        }
        if (createdAuth.user) userId = createdAuth.user.id;
      }
    } catch {
      // continue cleanly
    }
  }

  const auditActor = payload.actor || SYSTEM_ACTOR;
  const audit = stampCreate(auditActor);

  const record: OnboardedUserRecord & Partial<AuditFields> = {
    id: userId,
    fullName: payload.fullName,
    phone: payload.phone,
    email: payload.email?.trim() || undefined,
    role: payload.role,
    villageId: payload.villageId,
    villageName: payload.villageName,
    businessName: payload.businessName,
    category: payload.category,
    isActive: true,
    isVerified: true,
    ...audit,
  };

  store.onboardedUsers = [{ ...record, passwordHash }, ...store.onboardedUsers];
  saveRegisteredUser(
    {
      id: userId,
      name: payload.fullName,
      email: payload.email?.trim() || undefined,
      phone: payload.phone,
      role: payload.role,
      villageId: payload.villageId,
      villageName: payload.villageName,
      languagePreference: 'en',
      isVerified: true,
    },
    passwordHash
  );

  await recordAuditHistory({
    entityType: 'user',
    entityId: userId,
    action: 'create',
    actor: auditActor,
    changes: {
      fullName: { before: null, after: payload.fullName },
      role: { before: null, after: payload.role },
      villageId: { before: null, after: payload.villageId },
      category: { before: null, after: payload.category || null },
    },
    createdAt: audit.createdAt,
  });

  // Registration/onboarding alone does NOT activate a membership.
  // Account remains hidden from Customer/Guest discovery until an eligible membership is purchased & activated.
  if (
    (payload.role === 'provider' || payload.role === 'business' || payload.role === 'property_owner') &&
    payload.category
  ) {
    await registerOnboardedListingInCatalog({
      id: userId,
      role: payload.role,
      fullName: payload.fullName,
      phone: payload.phone,
      villageId: payload.villageId,
      villageName: payload.villageName,
      businessName: payload.businessName,
      category: payload.category,
    });
  }

  return { success: true, user: record };
}

export async function toggleUserActiveStatus(
  userId: string,
  isActive: boolean,
  actor?: AuditActor
): Promise<{ success: boolean; user?: OnboardedUserRecord; error?: string; statusCode?: number }> {
  const store = getMemStore();
  const idx = store.onboardedUsers.findIndex((u) => u.id === userId);
  let updated: OnboardedUserRecord | undefined;
  const auditActor = actor || SYSTEM_ACTOR;
  const prevActive = idx !== -1 ? store.onboardedUsers[idx].isActive : !isActive;
  const audit = stampUpdate(idx !== -1 ? (store.onboardedUsers[idx] as any) : undefined, auditActor);

  if (idx !== -1) {
    store.onboardedUsers[idx] = {
      ...store.onboardedUsers[idx],
      isActive,
      updatedBy: audit.updatedBy,
      updatedAt: audit.updatedAt,
    } as any;
    const { passwordHash: _omitted, ...safe } = store.onboardedUsers[idx];
    updated = safe;
  }

  const db = await getDb();
  if (db) {
    try {
      await db
        .from('profiles')
        .update({ is_active: isActive, updated_at: audit.updatedAt })
        .eq('id', userId);
    } catch {
      // keep consistent
    }
  }

  await recordAuditHistory({
    entityType: 'user',
    entityId: userId,
    action: 'status_change',
    actor: auditActor,
    changes: {
      isActive: { before: prevActive, after: isActive },
    },
    createdAt: audit.updatedAt || undefined,
  });

  if (!updated) {
    return { success: true, user: undefined };
  }
  return { success: true, user: updated };
}

export async function softDeleteOnboardedUser(
  userId: string,
  actor?: AuditActor
): Promise<{ success: boolean; error?: string; statusCode?: number }> {
  const store = getMemStore();
  const idx = store.onboardedUsers.findIndex((u) => u.id === userId && !u.deletedAt);
  const auditActor = actor || SYSTEM_ACTOR;
  const audit = stampSoftDelete(idx !== -1 ? (store.onboardedUsers[idx] as any) : undefined, auditActor);

  if (idx !== -1) {
    store.onboardedUsers[idx] = {
      ...store.onboardedUsers[idx],
      isActive: false,
      updatedBy: audit.updatedBy,
      updatedAt: audit.updatedAt,
      deletedBy: audit.deletedBy,
      deletedAt: audit.deletedAt,
    };
  }

  const db = await getDb();
  if (db) {
    try {
      await db
        .from('profiles')
        .update({
          is_active: false,
          updated_at: audit.updatedAt,
        })
        .eq('id', userId);
    } catch {
      // keep consistent
    }
  }

  await recordAuditHistory({
    entityType: 'user',
    entityId: userId,
    action: 'soft_delete',
    actor: auditActor,
    changes: {
      deletedAt: { before: null, after: audit.deletedAt },
      isActive: { before: true, after: false },
    },
    createdAt: audit.deletedAt || undefined,
  });

  return { success: true };
}

export async function resetUserPasswordByAdmin(
  userId: string,
  newPassword: string,
  actor?: AuditActor
): Promise<{ success: boolean; error?: string; statusCode?: number }> {
  const store = getMemStore();
  const idx = store.onboardedUsers.findIndex((u) => u.id === userId && !u.deletedAt);
  const auditActor = actor || SYSTEM_ACTOR;
  const passwordHash = hashPassword(newPassword);

  let targetUser: OnboardedUserRecord | undefined;
  if (idx !== -1) {
    const audit = stampUpdate(store.onboardedUsers[idx] as any, auditActor);
    store.onboardedUsers[idx] = {
      ...store.onboardedUsers[idx],
      passwordHash,
      updatedBy: audit.updatedBy,
      updatedAt: audit.updatedAt,
    };
    const { passwordHash: _omit, ...safe } = store.onboardedUsers[idx];
    targetUser = safe;
  }

  const db = await getDb();
  if (db) {
    try {
      const { data: profile } = await db
        .from('profiles')
        .select('id, auth_user_id, full_name, phone, email, role, village_id, village_name, is_verified')
        .eq('id', userId)
        .maybeSingle();

      if (profile) {
        if (profile.auth_user_id && hasServiceRoleKey()) {
          await db.auth.admin.updateUserById(profile.auth_user_id, { password: newPassword });
        }
        if (!targetUser) {
          targetUser = {
            id: profile.id,
            fullName: profile.full_name,
            phone: profile.phone,
            email: profile.email || undefined,
            role: profile.role as UserRole,
            villageId: profile.village_id || undefined,
            villageName: profile.village_name || undefined,
            isActive: true,
            isVerified: Boolean(profile.is_verified),
            createdAt: new Date().toISOString(),
          };
        }
      }
    } catch {
      // Fallback to registeredUsers store below
    }
  }

  if (!targetUser) {
    return { success: false, error: 'User account not found.', statusCode: 404 };
  }

  saveRegisteredUser(
    {
      id: targetUser.id,
      name: targetUser.fullName,
      phone: targetUser.phone,
      email: targetUser.email,
      role: targetUser.role,
      villageId: targetUser.villageId,
      villageName: targetUser.villageName,
      languagePreference: 'en',
      isVerified: targetUser.isVerified,
    },
    passwordHash
  );

  await recordAuditHistory({
    entityType: 'user',
    entityId: userId,
    action: 'update',
    actor: auditActor,
    changes: {
      passwordReset: { before: '[REDACTED]', after: '[RESET_BY_ADMIN]' },
    },
    createdAt: new Date().toISOString(),
  });

  return { success: true };
}

export interface AdminMembershipView {
  ownerId: string;
  ownerName: string;
  ownerRole: 'provider' | 'business' | 'property_owner';
  phone: string;
  villageId?: string;
  villageName?: string;
  membership: UserMembership | null;
  effectiveStatus: MembershipStatus;
  lastPaymentStatus: MembershipPaymentRecord['paymentStatus'] | 'none';
}

export async function listAllMembershipsForAdmin(filters?: {
  role?: string;
  villageId?: string;
  status?: string;
}): Promise<AdminMembershipView[]> {
  const store = getMemStore();
  const partnerUsers = await listOnboardedUsers();
  const views: AdminMembershipView[] = [];
  const seenOwnerIds = new Set<string>();

  for (const u of partnerUsers) {
    if (u.role !== 'provider' && u.role !== 'business' && u.role !== 'property_owner') continue;
    seenOwnerIds.add(u.id);
    const mem = store.memberships.find((m) => m.ownerId === u.id) || null;
    const effectiveStatus: MembershipStatus = mem ? normalizeStatus(mem) : 'not_purchased';
    const lastPay = store.payments.find((p) => p.ownerId === u.id);
    views.push({
      ownerId: u.id,
      ownerName: u.businessName || u.fullName,
      ownerRole: u.role,
      phone: u.phone,
      villageId: u.villageId,
      villageName: u.villageName,
      membership: mem ? { ...mem, status: effectiveStatus } : null,
      effectiveStatus,
      lastPaymentStatus: lastPay?.paymentStatus || 'none',
    });
  }

  for (const mem of store.memberships) {
    if (seenOwnerIds.has(mem.ownerId)) continue;
    seenOwnerIds.add(mem.ownerId);
    const effectiveStatus = normalizeStatus(mem);
    const lastPay = store.payments.find((p) => p.ownerId === mem.ownerId);
    views.push({
      ownerId: mem.ownerId,
      ownerName: mem.ownerId,
      ownerRole: mem.ownerRole,
      phone: '',
      membership: { ...mem, status: effectiveStatus },
      effectiveStatus,
      lastPaymentStatus: lastPay?.paymentStatus || 'none',
    });
  }

  return views.filter((v) => {
    if (filters?.role && filters.role !== 'all' && v.ownerRole !== filters.role) return false;
    if (filters?.villageId && filters.villageId !== 'all' && v.villageId && v.villageId !== filters.villageId) {
      return false;
    }
    if (filters?.status && filters.status !== 'all' && v.effectiveStatus !== filters.status) return false;
    return true;
  });
}

export async function adminUpdateMembershipStatus(params: {
  actor: AuditActor;
  ownerId: string;
  ownerRole: 'provider' | 'business' | 'property_owner';
  action: 'activate' | 'suspend' | 'cancel' | 'expire';
  planId?: string;
  reason?: string;
}): Promise<{ success: boolean; membership?: UserMembership; error?: string; statusCode?: number }> {
  const store = getMemStore();
  const existingIdx = store.memberships.findIndex((m) => m.ownerId === params.ownerId);
  const existing = existingIdx !== -1 ? store.memberships[existingIdx] : null;
  const nowIso = new Date().toISOString();

  if (params.action === 'activate') {
    if (!existing || existing.totalLeads <= 0) {
      return purchaseMembershipPlan({
        ownerId: params.ownerId,
        ownerRole: params.ownerRole,
        planId: params.planId || 'plan_basic_10',
        actor: params.actor,
        paymentOutcome: 'succeeded',
      });
    }
    const updated: UserMembership = {
      ...existing,
      status: existing.leadsUsed >= existing.totalLeads ? 'exhausted' : 'active',
    };
    store.memberships[existingIdx] = updated;
    const db = await getDb();
    if (db) {
      try {
        await db
          .from('user_memberships')
          .update({ status: updated.status, updated_at: nowIso })
          .eq('id', updated.id);
      } catch {
        // keep memory store synchronized
      }
    }
    await recordAuditHistory({
      entityType: 'membership',
      entityId: updated.id,
      action: 'approve',
      actor: params.actor,
      changes: {
        status: { before: existing.status, after: updated.status },
        ...(params.reason ? { reason: { before: null, after: params.reason } } : {}),
      },
      createdAt: nowIso,
    });
    return { success: true, membership: updated };
  }

  if (!existing) {
    return { success: false, error: 'No membership record found for this account.', statusCode: 404 };
  }

  const nextStatus: MembershipStatus =
    params.action === 'suspend'
      ? 'suspended'
      : params.action === 'cancel'
      ? 'cancelled'
      : 'expired';

  const updated: UserMembership = { ...existing, status: nextStatus };
  store.memberships[existingIdx] = updated;

  const db = await getDb();
  if (db) {
    try {
      await db
        .from('user_memberships')
        .update({ status: nextStatus, updated_at: nowIso })
        .eq('id', existing.id);
    } catch {
      // keep memory store synchronized
    }
  }

  await recordAuditHistory({
    entityType: 'membership',
    entityId: existing.id,
    action: 'status_change',
    actor: params.actor,
    changes: {
      status: { before: existing.status, after: nextStatus },
      ...(params.reason ? { reason: { before: null, after: params.reason } } : {}),
    },
    createdAt: nowIso,
  });

  return { success: true, membership: updated };
}
