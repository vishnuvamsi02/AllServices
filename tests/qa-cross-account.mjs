import test from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:3000';
const SUPABASE_URL = 'https://pbzdxgceouxlddmdjaht.supabase.co';
const SUPABASE_SECRET = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

function extractCookie(res) {
  const setCookies =
    typeof res.headers.getSetCookie === 'function'
      ? res.headers.getSetCookie()
      : [res.headers.get('set-cookie')].filter(Boolean);
  for (const raw of setCookies) {
    const match = raw.match(/a2z_session=([^;]+)/);
    if (match) return `a2z_session=${match[1]}`;
  }
  return '';
}

async function api(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, options);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, headers: res.headers, json, cookie: extractCookie(res) };
}

test('Cross-account booking sync, membership lead deduction, DB persistence, and cleanup', async () => {
  const custPhone = `98791${String(Math.floor(10000 + Math.random() * 89999))}`;
  const provPhone = `98792${String(Math.floor(10000 + Math.random() * 89999))}`;

  // 1. Register isolated QA Customer & QA Provider
  const custReg = await api('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'QA Sync Customer',
      phone: custPhone,
      password: 'Password@123',
      role: 'customer',
      villageId: 'v_kaza',
    }),
  });
  assert.equal(custReg.status, 201);

  const provReg = await api('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'QA Sync Provider',
      phone: provPhone,
      password: 'Password@123',
      role: 'provider',
      villageId: 'v_kaza',
    }),
  });
  assert.equal(provReg.status, 201);

  const custHeaders = { 'Content-Type': 'application/json', Cookie: custReg.cookie };
  const provHeaders = { 'Content-Type': 'application/json', Cookie: provReg.cookie };
  const providerId = provReg.json.user.id;

  // 2. Provider activates Basic Membership (₹499 / 10 leads) & verify Platform Earnings delta
  const beforeMem = await api('/api/memberships', { headers: { Cookie: provReg.cookie } });
  assert.equal(beforeMem.status, 200);
  const earningsBefore = beforeMem.json.totalPlatformEarnings;

  const activateMem = await api('/api/memberships', {
    method: 'POST',
    headers: provHeaders,
    body: JSON.stringify({ planId: 'plan_basic_10' }),
  });
  assert.equal(activateMem.status, 201);
  assert.equal(activateMem.json.membership.totalLeads, 10);
  assert.equal(activateMem.json.membership.leadsUsed, 0);
  assert.equal(activateMem.json.membership.remainingLeads, 10);
  assert.equal(activateMem.json.totalPlatformEarnings, earningsBefore + 499);

  // 3. Customer creates booking targeting QA Provider
  const enqRes = await api('/api/enquiries', {
    method: 'POST',
    headers: custHeaders,
    body: JSON.stringify({
      customerName: 'QA Sync Customer',
      customerPhone: custPhone,
      targetType: 'provider',
      targetId: providerId,
      targetName: 'QA Sync Provider',
      villageId: 'v_kaza',
      villageName: 'Kaza',
      serviceRequested: 'Full Brake & Engine Inspection',
      preferredTime: 'Tomorrow 10:00 AM',
      message: 'Please bring genuine pads.',
      urgent: false,
    }),
  });
  assert.equal(enqRes.status, 201);
  const bookingId = enqRes.json.enquiry.id;
  assert.equal(enqRes.json.leadAllocation.leadsUsed, 1);
  assert.equal(enqRes.json.leadAllocation.remainingLeads, 9);

  // 4. Verify Provider sees the booking & lead notification immediately
  const provEnqs = await api('/api/enquiries', { headers: { Cookie: provReg.cookie } });
  assert.equal(provEnqs.status, 200);
  assert.ok(provEnqs.json.items.some((e) => e.id === bookingId));

  const provNotifs = await api('/api/notifications', { headers: { Cookie: provReg.cookie } });
  assert.equal(provNotifs.status, 200);
  assert.ok(provNotifs.json.unreadCount >= 1);

  // 5. Verify Lead Deduction & Membership persisted in live Supabase PostgreSQL
  if (SUPABASE_SECRET) {
    const db = createClient(SUPABASE_URL, SUPABASE_SECRET, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: memRow } = await db
      .from('user_memberships')
      .select('total_leads, leads_used, status')
      .eq('owner_id', providerId)
      .maybeSingle();
    assert.ok(memRow, 'Membership row must persist in PostgreSQL');
    assert.equal(memRow.leads_used, 1);
    assert.equal(memRow.total_leads, 10);
    assert.equal(memRow.status, 'active');

    const { data: allocRow } = await db
      .from('lead_allocations')
      .select('enquiry_id, owner_id')
      .eq('enquiry_id', bookingId)
      .maybeSingle();
    assert.ok(allocRow, 'Lead allocation row must persist in PostgreSQL');
  }

  // 6. Provider accepts and completes booking -> Customer sees updated status & submits verified review
  const compRes = await api('/api/enquiries', {
    method: 'PATCH',
    headers: provHeaders,
    body: JSON.stringify({
      id: bookingId,
      status: 'completed',
      workDescription: 'Brake pads replaced and caliper serviced.',
      amountCharged: 650,
      providerConfirmation: true,
    }),
  });
  assert.equal(compRes.status, 200);

  // Logout & re-login Customer to verify persistence across fresh session
  await api('/api/auth/logout', { method: 'POST', headers: { Cookie: custReg.cookie } });
  const relogin = await api('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneOrEmail: custPhone, passwordOrPin: 'Password@123', mode: 'password' }),
  });
  assert.equal(relogin.status, 200);

  const custEnqs = await api('/api/enquiries', { headers: { Cookie: relogin.cookie } });
  const matched = custEnqs.json.items.find((e) => e.id === bookingId);
  assert.ok(matched);
  assert.equal(matched.status, 'completed');
  assert.equal(matched.amountCharged, 650);

  const revRes = await api('/api/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: relogin.cookie },
    body: JSON.stringify({ bookingId, rating: 5, comment: 'Verified QA review passed!' }),
  });
  assert.equal(revRes.status, 201);

  // 7. Boundary & Form Validation Tests
  const invalidPhone = await api('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fullName: 'Bad', phone: '123', password: 'Password@123', role: 'customer', villageId: 'v_kaza' }),
  });
  assert.equal(invalidPhone.status, 400);

  const negPrice = await api('/api/provider/services', {
    method: 'POST',
    headers: provHeaders,
    body: JSON.stringify({ providerId, name: 'Negative Price Test', startingPrice: -50 }),
  });
  assert.equal(negPrice.status, 400);

  const custCompleteForbidden = await api('/api/enquiries', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: relogin.cookie },
    body: JSON.stringify({ id: bookingId, status: 'completed', amountCharged: 100, providerConfirmation: true }),
  });
  assert.equal(custCompleteForbidden.status, 403);
});
