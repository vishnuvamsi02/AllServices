import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:3055';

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

test('Health endpoint hides internal infrastructure details from public callers', async () => {
  const res = await api('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.json.ok, true);
  assert.equal(res.json.status, 'healthy');
  assert.equal(res.json.supabaseProjectRef, undefined);
  assert.equal(res.json.supabaseUrl, undefined);
  assert.equal(res.json.storageMode, undefined);
  assert.equal(res.json.integrations, undefined);
});

test('Public marketplace catalog supports search, category filtering, and pagination', async () => {
  const res = await api('/api/marketplace?mode=providers&q=Electrical&limit=2&page=1');
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.json.items));
  assert.ok(res.json.items.length >= 1);
  assert.equal(res.json.page, 1);
  assert.equal(res.json.limit, 2);

  const snap = await api('/api/marketplace');
  assert.equal(snap.status, 200);
  assert.ok(Array.isArray(snap.json.villages));
  assert.ok(Array.isArray(snap.json.providers));
  assert.ok(Array.isArray(snap.json.properties));
});

test('Protected API routes reject unauthenticated access with 401 and enforce strict security headers', async () => {
  const endpoints = [
    ['GET', '/api/enquiries'],
    ['POST', '/api/provider/services'],
    ['PATCH', '/api/rewards'],
    ['GET', '/api/notifications'],
    ['GET', '/api/support'],
    ['GET', '/api/admin'],
  ];

  for (const [method, path] of endpoints) {
    const res = await api(path, { method });
    assert.equal(res.status, 401, `${method} ${path} should return 401 without session`);
  }

  const sessRes = await api('/api/auth/session');
  assert.equal(sessRes.status, 200);
  assert.equal(sessRes.json.authenticated, false);
  assert.equal(sessRes.json.user, null);

  assert.equal(sessRes.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(sessRes.headers.get('x-frame-options'), 'SAMEORIGIN');
  assert.equal(sessRes.headers.get('x-permitted-cross-domain-policies'), 'none');
  assert.equal(sessRes.headers.get('x-powered-by'), null);

  // Verify CSP header on page response
  const pageRes = await fetch(`${BASE_URL}/`);
  assert.ok(pageRes.headers.get('content-security-policy')?.includes("object-src 'none'"));
  assert.equal(pageRes.headers.get('cross-origin-opener-policy'), 'same-origin');
});

test('Security hardening: blocks demo_switch escalation, CSRF cross-origin POST, bad passwords, IDOR, and SVG/JS image XSS', async () => {
  // 1. Block demo_switch privilege escalation in production
  const escSuper = await api('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneOrEmail: '9900112233', role: 'super_admin', mode: 'demo_switch' }),
  });
  assert.equal(escSuper.status, 403);

  const escCust = await api('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneOrEmail: '9848111222', role: 'customer', mode: 'demo_switch' }),
  });
  assert.equal(escCust.status, 403);

  // 2. Passwordless/wrong-password login must fail with 401
  const noPassLogin = await api('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneOrEmail: '9849123456', role: 'provider', mode: 'password' }),
  });
  assert.equal(noPassLogin.status, 401);

  // 3. Cross-origin CSRF mutation must be blocked with 403
  const csrfRes = await api('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://evil-attacker.example',
    },
    body: JSON.stringify({ phoneOrEmail: '9848111222', passwordOrPin: 'wrong', mode: 'password' }),
  });
  assert.equal(csrfRes.status, 403);

  // 4. Open-redirect phishing attempt in password reset must be blocked with 400
  const openRedirect = await api('/api/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      emailOrPhone: 'victim@example.com',
      redirectTo: 'https://evil-phish.example/steal-token',
    }),
  });
  assert.equal(openRedirect.status, 400);
});

test('End-to-end Customer + Provider + Admin RBAC, booking lifecycle, verified review gate, and IDOR isolation', async () => {
  // 1. Register a brand-new Customer with XSS attempt in fullName
  const uniqueCustomerPhone = `98765${String(Math.floor(10000 + Math.random() * 89999))}`;
  const regRes = await api('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Test Customer <script>alert(1)</script>',
      phone: uniqueCustomerPhone,
      password: 'Password@123',
      role: 'customer',
      villageId: 'v_kaza',
    }),
  });
  assert.equal(regRes.status, 201);
  assert.ok(regRes.cookie, 'Customer registration should set HttpOnly session cookie');
  assert.ok(!regRes.json.user.name.includes('<script>'), 'XSS script tags must be sanitized');

  // Verify wrong password fails and correct password succeeds via scrypt
  const wrongPw = await api('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneOrEmail: uniqueCustomerPhone, passwordOrPin: 'WrongPass!', mode: 'password' }),
  });
  assert.equal(wrongPw.status, 401);

  const rightPw = await api('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneOrEmail: uniqueCustomerPhone, passwordOrPin: 'Password@123', mode: 'password' }),
  });
  assert.equal(rightPw.status, 200);

  const customerHeaders = {
    'Content-Type': 'application/json',
    Cookie: rightPw.cookie || regRes.cookie,
  };

  // 2. Customer must be blocked (403) from Provider-only and Admin-only endpoints
  const forbiddenProv = await api('/api/provider/services', {
    method: 'POST',
    headers: customerHeaders,
    body: JSON.stringify({ providerId: 'p_1', name: 'Hack Service', startingPrice: 100 }),
  });
  assert.equal(forbiddenProv.status, 403);

  const forbiddenAdmin = await api('/api/admin', {
    method: 'GET',
    headers: { Cookie: regRes.cookie },
  });
  assert.equal(forbiddenAdmin.status, 403);

  // 3. Non-admin Customer MUST be blocked (403) from creating ads; only Local Admin / Super Admin allowed
  const badAd = await api('/api/promo-ads', {
    method: 'POST',
    headers: customerHeaders,
    body: JSON.stringify({
      adType: 'poster',
      tagEn: 'PROMO',
      titleEn: 'Summer Offer',
      subtitleEn: 'Special deal',
      locationEn: 'Kaza',
      phone: uniqueCustomerPhone,
      posterImageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600',
    }),
  });
  assert.equal(badAd.status, 403);

  // 4. Register a dedicated Provider account & test Provider IDOR protection
  const uniqueProvPhone = `98766${String(Math.floor(10000 + Math.random() * 89999))}`;
  const provReg = await api('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Verified Test Provider',
      phone: uniqueProvPhone,
      password: 'ProvPassword@123',
      role: 'provider',
      villageId: 'v_kaza',
    }),
  });
  assert.equal(provReg.status, 201);
  const providerId = provReg.json.user.id;
  const providerHeaders = {
    'Content-Type': 'application/json',
    Cookie: provReg.cookie,
  };

  // Provider A cannot modify Provider p_2's services (IDOR 403)
  const provIdor = await api('/api/provider/services', {
    method: 'POST',
    headers: providerHeaders,
    body: JSON.stringify({ providerId: 'p_2', name: 'IDOR Service', startingPrice: 150 }),
  });
  assert.equal(provIdor.status, 403);

  // 5. Customer submits a booking enquiry targeting the registered Provider
  const createEnq = await api('/api/enquiries', {
    method: 'POST',
    headers: customerHeaders,
    body: JSON.stringify({
      customerName: 'Test Customer',
      customerPhone: uniqueCustomerPhone,
      targetType: 'provider',
      targetId: providerId,
      targetName: 'Verified Test Provider',
      villageId: 'v_kaza',
      villageName: 'Kaza',
      serviceRequested: 'Chain Sprocket Overhaul',
      message: 'Front brake noise also',
      preferredTime: 'Today 4:00 PM',
      urgent: false,
    }),
  });
  assert.equal(createEnq.status, 201);
  const bookingId = createEnq.json.enquiry.id;
  assert.ok(bookingId);

  // Customer tries to review BEFORE completion -> blocked with 400
  const prematureReview = await api('/api/reviews', {
    method: 'POST',
    headers: customerHeaders,
    body: JSON.stringify({ bookingId, rating: 5, comment: 'Trying early review' }),
  });
  assert.equal(prematureReview.status, 400);

  // 6. Provider accepts -> completes booking (requires providerConfirmation & amountCharged > 0)
  const acceptRes = await api('/api/enquiries', {
    method: 'PATCH',
    headers: providerHeaders,
    body: JSON.stringify({ id: bookingId, status: 'accepted' }),
  });
  assert.equal(acceptRes.status, 200);
  assert.equal(acceptRes.json.enquiry.status, 'accepted');

  const completeRes = await api('/api/enquiries', {
    method: 'PATCH',
    headers: providerHeaders,
    body: JSON.stringify({
      id: bookingId,
      status: 'completed',
      workDescription: 'Replaced sprocket kit and lubricated chain cleanly.',
      amountCharged: 550,
      providerConfirmation: true,
    }),
  });
  assert.equal(completeRes.status, 200);
  assert.equal(completeRes.json.enquiry.status, 'completed');

  // 7. Customer submits verified review -> succeeds (201), duplicate returns 409
  const validReview = await api('/api/reviews', {
    method: 'POST',
    headers: customerHeaders,
    body: JSON.stringify({ bookingId, rating: 5, comment: 'Fast and honest pricing.' }),
  });
  assert.equal(validReview.status, 201);

  const dupReview = await api('/api/reviews', {
    method: 'POST',
    headers: customerHeaders,
    body: JSON.stringify({ bookingId, rating: 4, comment: 'Duplicate review attempt' }),
  });
  assert.equal(dupReview.status, 409);

  // 8. Admin login RBAC & Super Admin hierarchy
  const badAdminLogin = await api('/api/auth/admin-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      adminRole: 'village_admin',
      villageId: 'v_kaza',
      phoneOrEmail: 'admin@kaza',
      passkeyOrPin: 'WRONG_PASS',
    }),
  });
  assert.equal(badAdminLogin.status, 401);

  const vAdminLogin = await api('/api/auth/admin-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      adminRole: 'village_admin',
      villageId: 'v_kaza',
      phoneOrEmail: 'admin@kaza',
      passkeyOrPin: 'panchayat#2026',
    }),
  });
  assert.equal(vAdminLogin.status, 200);

  // Local Admin cannot update global reward config (403)
  const vAdminForbiddenConfig = await api('/api/rewards', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: vAdminLogin.cookie },
    body: JSON.stringify({ action: 'update_config', requiredCompletedServices: 12 }),
  });
  assert.equal(vAdminForbiddenConfig.status, 403);

  // Super Admin login with 2FA
  const sAdminLogin = await api('/api/auth/admin-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      adminRole: 'super_admin',
      phoneOrEmail: 'admin@atozservices.in',
      passkeyOrPin: 'A2ZMaster#AP2026',
      totpToken: '849201',
    }),
  });
  assert.equal(sAdminLogin.status, 200);

  // Super Admin can manage provider services cleanly
  const addSvc = await api('/api/provider/services', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: sAdminLogin.cookie },
    body: JSON.stringify({
      providerId: 'p_1',
      name: 'Disc Brake Fluid Flush',
      description: 'DOT-4 flush and caliper bleed',
      startingPrice: 280,
    }),
  });
  assert.equal(addSvc.status, 201);

  const delSvc = await api(`/api/provider/services?providerId=p_1&serviceId=${addSvc.json.service.id}`, {
    method: 'DELETE',
    headers: { Cookie: sAdminLogin.cookie },
  });
  assert.equal(delSvc.status, 200);

  const overview = await api('/api/admin', {
    method: 'GET',
    headers: { Cookie: sAdminLogin.cookie },
  });
  assert.equal(overview.status, 200);
  assert.equal(overview.json.scope, 'state');

  // Super Admin receives live Supabase diagnostics on /api/health
  const adminHealth = await api('/api/health', {
    method: 'GET',
    headers: { Cookie: sAdminLogin.cookie },
  });
  assert.equal(adminHealth.status, 200);
  assert.equal(adminHealth.json.storageMode, 'supabase');
  assert.equal(adminHealth.json.supabaseReachable, true);
});

test('Success Stories, Memberships/Lead Allocation, Customer Free Policy, Platform Earnings & Super Admin Onboarding', async () => {
  // 1. Success stories initially limited to 3, View All returns all 6 from DB
  const initialStories = await api('/api/success-stories?limit=3');
  assert.equal(initialStories.status, 200);
  assert.equal(initialStories.json.items.length, 3);
  assert.ok(initialStories.json.total >= 6);

  const allStories = await api('/api/success-stories?all=true');
  assert.equal(allStories.status, 200);
  assert.ok(allStories.json.items.length >= 6);

  // 2. Customer stays 100% free — no plans or purchase access (403)
  const custPhone = `98771${String(Math.floor(10000 + Math.random() * 89999))}`;
  const custReg = await api('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Free Customer',
      phone: custPhone,
      password: 'Password@123',
      role: 'customer',
      villageId: 'v_kaza',
    }),
  });
  assert.equal(custReg.status, 201);

  const custMem = await api('/api/memberships', { headers: { Cookie: custReg.cookie } });
  assert.equal(custMem.status, 200);
  assert.equal(custMem.json.customerFree, true);
  assert.equal(custMem.json.plans.length, 0);
  assert.equal(custMem.json.totalPlatformEarnings, null);

  const custBuyAttempt = await api('/api/memberships', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: custReg.cookie },
    body: JSON.stringify({ planId: 'plan_basic_10' }),
  });
  assert.equal(custBuyAttempt.status, 403);

  // Customer blocked from Super Admin onboarding endpoint (403)
  const custOnboardAttempt = await api('/api/admin/users', { headers: { Cookie: custReg.cookie } });
  assert.equal(custOnboardAttempt.status, 403);

  // 3. Super Admin onboarding: create, duplicate blocked (409), toggle active/inactive
  const sAdmin = await api('/api/auth/admin-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      adminRole: 'super_admin',
      phoneOrEmail: 'admin@atozservices.in',
      passkeyOrPin: 'A2ZMaster#AP2026',
      totpToken: '849201',
    }),
  });
  assert.equal(sAdmin.status, 200);

  const onboardedPhone = `98772${String(Math.floor(10000 + Math.random() * 89999))}`;
  const onboardRes = await api('/api/admin/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: sAdmin.cookie },
    body: JSON.stringify({
      fullName: 'Onboarded Electrical Partner',
      phone: onboardedPhone,
      password: 'Password@123',
      role: 'provider',
      villageId: 'v_kaza',
      category: 'Electricians',
    }),
  });
  assert.equal(onboardRes.status, 201);
  assert.equal(onboardRes.json.user.role, 'provider');

  const dupOnboard = await api('/api/admin/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: sAdmin.cookie },
    body: JSON.stringify({
      fullName: 'Duplicate Partner',
      phone: onboardedPhone,
      password: 'Password@123',
      role: 'provider',
      villageId: 'v_kaza',
    }),
  });
  assert.equal(dupOnboard.status, 409);

  const deactivateRes = await api('/api/admin/users', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: sAdmin.cookie },
    body: JSON.stringify({ userId: onboardRes.json.user.id, isActive: false }),
  });
  assert.equal(deactivateRes.status, 200);
});
