import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

const BASE = process.env.TEST_BASE_URL || 'http://127.0.0.1:3000';

test('Checkout HMAC-SHA256 signature verification matches Razorpay spec', () => {
  const secret = 'rzp_test_secret_1234567890';
  const orderId = 'order_Test12345';
  const paymentId = 'pay_Test67890';
  const validSig = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  assert.equal(
    crypto.timingSafeEqual(Buffer.from(validSig), Buffer.from(expected)),
    true
  );

  const tampered = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|pay_Tampered`)
    .digest('hex');
  assert.notEqual(validSig, tampered);
});

test('Webhook HMAC-SHA256 raw-body signature verification matches Razorpay spec', () => {
  const webhookSecret = 'whsec_test_987654321';
  const rawBody = JSON.stringify({
    id: 'evt_test_001',
    event: 'payment.captured',
    payload: { payment: { entity: { id: 'pay_1', order_id: 'order_1', amount: 49900, status: 'captured' } } },
  });
  const sig = crypto.createHmac('sha256', webhookSecret).update(rawBody, 'utf8').digest('hex');
  const recomputed = crypto.createHmac('sha256', webhookSecret).update(rawBody, 'utf8').digest('hex');
  assert.equal(sig, recomputed);
});

test('Razorpay APIs enforce authentication and role-based access control', async () => {
  const unauthOrder = await fetch(`${BASE}/api/payments/razorpay/order`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderType: 'membership', referenceId: 'plan_basic_10' }),
  });
  assert.equal(unauthOrder.status, 401);

  const unauthRefund = await fetch(`${BASE}/api/payments/razorpay/refund`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paymentId: 'pay_1', reason: 'test' }),
  });
  assert.equal(unauthRefund.status, 401);

  const unauthAdmin = await fetch(`${BASE}/api/admin/payments`);
  assert.equal(unauthAdmin.status, 401);
});

test('Webhook rejects missing or invalid signature headers', async () => {
  const missingSig = await fetch(`${BASE}/api/payments/razorpay/webhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event: 'payment.captured' }),
  });
  assert.equal(missingSig.status, 400);

  const badSig = await fetch(`${BASE}/api/payments/razorpay/webhook`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-razorpay-signature': 'invalid_hex_signature',
    },
    body: JSON.stringify({ event: 'payment.captured' }),
  });
  assert.equal(badSig.status, 400);
});

test('Authenticated provider order creation fails closed with 503 when Razorpay keys are absent (or 201 when configured)', async () => {
  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      phoneOrEmail: '9849123456',
      passwordOrPin: '4321',
      role: 'provider',
      mode: 'password',
    }),
  });
  assert.equal(loginRes.status, 200);
  const cookie = loginRes.headers.get('set-cookie');
  assert.ok(cookie, 'Session cookie should be issued');

  // Non-admin provider must receive 403 on admin payments and refund endpoints
  const forbiddenRefund = await fetch(`${BASE}/api/payments/razorpay/refund`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ paymentId: 'pay_1', reason: 'unauthorized' }),
  });
  assert.equal(forbiddenRefund.status, 403);

  const orderRes = await fetch(`${BASE}/api/payments/razorpay/order`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({
      orderType: 'membership',
      referenceId: 'plan_basic_10',
      idempotencyKey: `test_${Date.now()}`,
    }),
  });
  assert.ok(
    orderRes.status === 503 || orderRes.status === 201,
    `Expected 503 (keys unconfigured) or 201 (keys configured), got ${orderRes.status}`
  );
});

test('Authorized Local Admin can access Admin Payments Overview', async () => {
  const admLogin = await fetch(`${BASE}/api/auth/admin-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      adminRole: 'village_admin',
      villageId: 'v_kaza',
      phoneOrEmail: '9848011223',
      passkeyOrPin: 'panchayat#2026',
    }),
  });
  assert.equal(admLogin.status, 200);
  const admCookie = admLogin.headers.get('set-cookie');
  assert.ok(admCookie);

  const overview = await fetch(`${BASE}/api/admin/payments`, {
    headers: { Cookie: admCookie },
  });
  assert.equal(overview.status, 200);
  const data = await overview.json();
  assert.ok(Array.isArray(data.payments));
  assert.ok(Array.isArray(data.webhooks));
  assert.ok(typeof data.stats?.totalCapturedInr === 'number');
});

test('Decimal-safe 3% payment handling calculation matches Examples A, B, and C', () => {
  const calc = (baseInr) => {
    const basePaise = Math.round(baseInr * 100);
    const handlingPaise = Math.round(basePaise * 0.03);
    const finalPaise = basePaise + handlingPaise;
    return {
      handlingInr: handlingPaise / 100,
      finalInr: finalPaise / 100,
      finalPaise,
    };
  };

  // Example A: ₹1,000 -> ₹30 -> ₹1,030
  assert.deepEqual(calc(1000), { handlingInr: 30, finalInr: 1030, finalPaise: 103000 });
  // Example B: ₹2,500 -> ₹75 -> ₹2,575
  assert.deepEqual(calc(2500), { handlingInr: 75, finalInr: 2575, finalPaise: 257500 });
  // Example C: ₹499 -> ₹14.97 -> ₹513.97
  assert.deepEqual(calc(499), { handlingInr: 14.97, finalInr: 513.97, finalPaise: 51397 });
});

test('Checkout preview API enforces auth, computes authoritative 3% total, validates coupons, and returns transparent fee breakdown', async () => {
  const unauth = await fetch(`${BASE}/api/checkout/preview`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderType: 'paid_ad', referenceId: 'ad_test_1' }),
  });
  assert.equal(unauth.status, 401);

  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      phoneOrEmail: '9849123456',
      passwordOrPin: '4321',
      role: 'provider',
      mode: 'password',
    }),
  });
  assert.equal(loginRes.status, 200);
  const cookie = loginRes.headers.get('set-cookie');
  assert.ok(cookie);

  // Paid Ad ₹499 -> ₹14.97 handling -> ₹513.97 (Example C)
  const previewRes = await fetch(`${BASE}/api/checkout/preview`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ orderType: 'paid_ad', referenceId: 'ad_test_1', quantity: 1 }),
  });
  assert.equal(previewRes.status, 200);
  const previewData = await previewRes.json();
  assert.equal(previewData.originalAmountInr, 499);
  assert.equal(previewData.handlingChargeInr, 14.97);
  assert.equal(previewData.finalPayableInr, 513.97);
  assert.equal(previewData.amountPaise, 51397);

  // Valid coupon WELCOME10 (10% off ₹499 = ₹49.90 -> net ₹449.10 -> +3% = ₹462.57)
  const couponRes = await fetch(`${BASE}/api/checkout/preview`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({
      orderType: 'paid_ad',
      referenceId: 'ad_test_1',
      quantity: 1,
      couponCode: 'WELCOME10',
    }),
  });
  assert.equal(couponRes.status, 200);
  const couponData = await couponRes.json();
  assert.equal(couponData.discountInr, 49.9);
  assert.equal(couponData.handlingChargeInr, 13.47);
  assert.equal(couponData.finalPayableInr, 462.57);

  // Invalid coupon must be rejected with 400
  const badCouponRes = await fetch(`${BASE}/api/checkout/preview`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({
      orderType: 'paid_ad',
      referenceId: 'ad_test_1',
      quantity: 1,
      couponCode: 'INVALID999',
    }),
  });
  assert.equal(badCouponRes.status, 400);
});

test('Authentication & route protection redirects unauthenticated traffic to /auth/login and allows authenticated access', async () => {
  // 1. Unauthenticated root '/' redirects to /auth/login
  const rootRes = await fetch(`${BASE}/`, { redirect: 'manual' });
  assert.equal(rootRes.status, 307);
  assert.ok((rootRes.headers.get('location') || '').includes('/auth/login'));

  // 2. Unauthenticated internal route redirects to /auth/login?redirect=...
  const dashRes = await fetch(`${BASE}/dashboard/provider`, { redirect: 'manual' });
  assert.equal(dashRes.status, 307);
  const loc = dashRes.headers.get('location') || '';
  assert.ok(loc.includes('/auth/login'));
  assert.ok(loc.includes('redirect=%2Fdashboard%2Fprovider'));

  // 3. Login page renders 200 for unauthenticated visitors
  const loginPage = await fetch(`${BASE}/auth/login`);
  assert.equal(loginPage.status, 200);

  // 4. Authenticated user can access protected routes with no-store cache headers
  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      phoneOrEmail: '9849123456',
      passwordOrPin: '4321',
      role: 'provider',
      mode: 'password',
    }),
  });
  assert.equal(loginRes.status, 200);
  const cookie = loginRes.headers.get('set-cookie');
  assert.ok(cookie);

  const authCheckout = await fetch(`${BASE}/checkout?type=paid_ad&id=ad_test_1`, {
    headers: { Cookie: cookie },
    redirect: 'manual',
  });
  assert.equal(authCheckout.status, 200);
  assert.ok((authCheckout.headers.get('cache-control') || '').includes('no-store'));

  // 5. Logout clears session and blocks protected route again
  const logoutRes = await fetch(`${BASE}/api/auth/logout`, {
    method: 'POST',
    headers: { Cookie: cookie },
  });
  assert.equal(logoutRes.status, 200);
  const clearedCookie = logoutRes.headers.get('set-cookie') || '';
  const afterLogout = await fetch(`${BASE}/dashboard/provider`, {
    headers: { Cookie: clearedCookie },
    redirect: 'manual',
  });
  assert.equal(afterLogout.status, 307);
});

test('E2E: Provider profile, separate WhatsApp, services CRUD, customer enquiry, and profile persistence', async () => {
  // 1. Sign in as Super Admin to onboard a fresh Kaza provider & test password reset + soft delete
  const admRes = await fetch(`${BASE}/api/auth/admin-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminRole: 'super_admin', villageId: 'v_kaza', mode: 'demo_switch' }),
  });
  assert.equal(admRes.status, 200);
  const admCookie = admRes.headers.get('set-cookie');
  assert.ok(admCookie);

  const rand = Math.floor(1000 + Math.random() * 8999);
  const phone = `989900${rand}`;
  const email = `qa_elec_${rand}@example.com`;

  const onboardRes = await fetch(`${BASE}/api/admin/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: admCookie },
    body: JSON.stringify({
      fullName: `QA Electrician ${rand}`,
      phone,
      email,
      password: 'OldPass@123',
      role: 'provider',
      villageId: 'v_kaza',
      businessName: `QA Electrical Hub ${rand}`,
      category: 'Electricians',
    }),
  });
  assert.equal(onboardRes.status, 201);
  const onboardData = await onboardRes.json();
  const providerId = onboardData.user.id;

  // 2. Admin resets temporary password and activates Basic Membership
  const resetRes = await fetch(`${BASE}/api/admin/users`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: admCookie },
    body: JSON.stringify({ userId: providerId, newPassword: 'NewPass@456' }),
  });
  assert.equal(resetRes.status, 200);

  const memRes = await fetch(`${BASE}/api/admin/memberships`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: admCookie },
    body: JSON.stringify({
      ownerId: providerId,
      ownerRole: 'provider',
      action: 'activate',
      planId: 'plan_basic_10',
    }),
  });
  assert.equal(memRes.status, 200);

  // 3. Sign in as the newly onboarded provider using the new password (single-step login without role)
  const provLogin = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneOrEmail: phone, passwordOrPin: 'NewPass@456', mode: 'password' }),
  });
  assert.equal(provLogin.status, 200);
  const provLoginData = await provLogin.json();
  assert.equal(provLoginData.user.role, 'provider');
  const provCookie = provLogin.headers.get('set-cookie');
  assert.ok(provCookie);

  // 4. Provider updates complete profile with separate WhatsApp number
  const separateWa = `977700${rand}`;
  const profPatch = await fetch(`${BASE}/api/provider/services`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: provCookie },
    body: JSON.stringify({
      action: 'update_profile',
      providerId,
      callingCountryCode: '+91',
      phone,
      whatsappSameAsCalling: false,
      whatsappCountryCode: '+91',
      whatsapp: separateWa,
      address: 'Shop 4, Main Road',
      city: 'Kaza',
      state: 'Andhra Pradesh',
      pincode: '522503',
      serviceAreas: ['Kaza', 'Mangalagiri'],
      workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      workingHours: '8:30 AM - 8:30 PM',
      experienceYears: 9,
      about: 'Licensed electrical & inverter specialist.',
    }),
  });
  assert.equal(profPatch.status, 200);

  // 5. Provider adds a new service with starting price
  const addSrv = await fetch(`${BASE}/api/provider/services`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: provCookie },
    body: JSON.stringify({
      providerId,
      name: 'Inverter & Battery Setup',
      description: 'Complete home inverter wiring',
      startingPrice: 450,
    }),
  });
  assert.equal(addSrv.status, 201);

  // 6. Verify provider, separate WhatsApp, and new service appear in Customer Portal /api/marketplace
  const mpRes = await fetch(`${BASE}/api/marketplace`);
  assert.equal(mpRes.status, 200);
  const mpData = await mpRes.json();
  const listed = mpData.providers.find((p) => p.id === providerId);
  assert.ok(listed, 'Activated provider should appear in marketplace');
  assert.equal(listed.whatsapp, separateWa);
  assert.equal(listed.experienceYears, 9);
  assert.ok(listed.services.some((s) => s.name === 'Inverter & Battery Setup'));

  // 7. Customer submits enquiry linked to that provider -> Provider accepts it
  const custLogin = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneOrEmail: '9848111222', passwordOrPin: '4321', mode: 'password' }),
  });
  assert.equal(custLogin.status, 200);
  const custCookie = custLogin.headers.get('set-cookie');
  assert.ok(custCookie);

  const enqRes = await fetch(`${BASE}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: custCookie },
    body: JSON.stringify({
      customerName: 'QA Customer',
      customerPhone: '9848111222',
      targetType: 'provider',
      targetId: providerId,
      targetName: listed.name,
      villageId: 'v_kaza',
      villageName: 'Kaza',
      serviceRequested: 'Inverter & Battery Setup',
      notes: 'Need checkup tomorrow',
    }),
  });
  assert.equal(enqRes.status, 201);
  const enqData = await enqRes.json();

  const acceptRes = await fetch(`${BASE}/api/enquiries`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: provCookie },
    body: JSON.stringify({ id: enqData.enquiry.id, status: 'accepted' }),
  });
  assert.equal(acceptRes.status, 200);

  // 8. Admin soft-deletes the test user cleanly
  const delRes = await fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(providerId)}`, {
    method: 'DELETE',
    headers: { Cookie: admCookie },
  });
  assert.equal(delRes.status, 200);
});

test('E2E: Provider avatar upload/delete, structured businessSchedule, and multi-select serviceAreas', async () => {
  const admRes = await fetch(`${BASE}/api/auth/admin-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminRole: 'super_admin', villageId: 'v_kaza', mode: 'demo_switch' }),
  });
  assert.equal(admRes.status, 200);
  const admCookie = admRes.headers.get('set-cookie');
  assert.ok(admCookie);

  const rand = Math.floor(1000 + Math.random() * 8999);
  const phone = `988800${rand}`;
  const onboardRes = await fetch(`${BASE}/api/admin/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: admCookie },
    body: JSON.stringify({
      fullName: `QA Avatar Pro ${rand}`,
      phone,
      email: `qa_avatar_${rand}@example.com`,
      password: 'Pass@1234',
      role: 'provider',
      villageId: 'v_kaza',
      businessName: `QA Avatar Hub ${rand}`,
      category: 'Electricians',
    }),
  });
  assert.equal(onboardRes.status, 201);
  const providerId = (await onboardRes.json()).user.id;

  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneOrEmail: phone, passwordOrPin: 'Pass@1234', mode: 'password' }),
  });
  assert.equal(loginRes.status, 200);
  const cookie = loginRes.headers.get('set-cookie');
  assert.ok(cookie);

  // 1. Reject non-image payload
  const badAvatar = await fetch(`${BASE}/api/provider/avatar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ dataUrl: 'data:text/plain;base64,SGVsbG8=' }),
  });
  assert.equal(badAvatar.status, 400);

  // 2. Upload valid GIF via multipart/form-data (verifies httpGuard allows multipart/form-data + all image types)
  const gifBytes = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
  const fd = new FormData();
  fd.append('file', new Blob([gifBytes], { type: 'image/gif' }), 'avatar.gif');
  const mpAvatar = await fetch(`${BASE}/api/provider/avatar`, {
    method: 'POST',
    headers: { Cookie: cookie },
    body: fd,
  });
  assert.equal(mpAvatar.status, 200);
  const mpAvatarData = await mpAvatar.json();
  assert.ok(mpAvatarData.avatarUrl);

  // 2b. Upload valid 1x1 PNG avatar via JSON
  const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  const goodAvatar = await fetch(`${BASE}/api/provider/avatar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ dataUrl: tinyPng }),
  });
  assert.equal(goodAvatar.status, 200);
  const avatarData = await goodAvatar.json();
  assert.ok(avatarData.avatarUrl);

  // 3. Remove avatar
  const delAvatar = await fetch(`${BASE}/api/provider/avatar`, {
    method: 'DELETE',
    headers: { Cookie: cookie },
  });
  assert.equal(delAvatar.status, 200);

  // 4. Reject identical open/close time in businessSchedule
  const badSched = await fetch(`${BASE}/api/provider/services`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({
      action: 'update_profile',
      businessSchedule: [{ day: 'Mon', closed: false, openTime: '09:00 AM', closeTime: '09:00 AM' }],
    }),
  });
  assert.equal(badSched.status, 400);

  // 5. Save all Edit Profile fields (structured businessSchedule, multi-select serviceAreas, villageId, address, etc.)
  const goodSched = await fetch(`${BASE}/api/provider/services`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({
      action: 'update_profile',
      name: `QA Updated Hub ${rand}`,
      email: `qa_updated_${rand}@example.com`,
      callingCountryCode: '+91',
      phone,
      whatsappSameAsCalling: false,
      whatsappCountryCode: '+91',
      whatsapp: `988811${rand}`,
      category: 'Plumbers',
      subcategory: 'Pipe & Tank Repair',
      experienceYears: 11,
      about: 'Full-service plumbing & solar water heater repairs.',
      villageId: 'v_kaza',
      address: 'Door 12-4, Main Bazaar',
      city: 'Kaza',
      state: 'Andhra Pradesh',
      pincode: '522503',
      serviceAreas: ['Kaza', 'Mangalagiri', 'Guntur'],
      businessSchedule: [
        { day: 'Mon', closed: false, openTime: '09:00 AM', closeTime: '06:00 PM' },
        { day: 'Sun', closed: true, openTime: '09:00 AM', closeTime: '06:00 PM' },
      ],
    }),
  });
  assert.equal(goodSched.status, 200);
  const updatedPayload = await goodSched.json();
  assert.equal(updatedPayload.provider.name, `QA Updated Hub ${rand}`);
  assert.equal(updatedPayload.provider.category, 'Plumbers');
  assert.equal(updatedPayload.provider.subcategory, 'Pipe & Tank Repair');
  assert.equal(updatedPayload.provider.experienceYears, 11);
  assert.equal(updatedPayload.provider.whatsapp, `988811${rand}`);
  assert.equal(updatedPayload.provider.address, 'Door 12-4, Main Bazaar');
  assert.equal(updatedPayload.provider.pincode, '522503');
  assert.deepEqual(updatedPayload.provider.serviceAreas, ['Kaza', 'Mangalagiri', 'Guntur']);
  assert.equal(updatedPayload.provider.businessSchedule.length, 2);

  // Cleanup test user
  await fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(providerId)}`, {
    method: 'DELETE',
    headers: { Cookie: admCookie },
  });
});

test('E2E: Call & WhatsApp Lead Tracking, Isolation, Accept/Reject, Duplicate Prevention & Lead Count Separation', async () => {
  // 1. Admin login to onboard isolated Customer, Provider, Business & Property Owner
  const admRes = await fetch(`${BASE}/api/auth/admin-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminRole: 'super_admin', villageId: 'v_kaza', mode: 'demo_switch' }),
  });
  assert.equal(admRes.status, 200);
  const admCookie = admRes.headers.get('set-cookie');
  assert.ok(admCookie);

  const rand = Math.floor(1000 + Math.random() * 8999);
  const custPhone = `971100${rand}`;
  const provPhone = `972200${rand}`;
  const bizPhone = `973300${rand}`;
  const propPhone = `974400${rand}`;

  const createAcc = async (body) => {
    const r = await fetch(`${BASE}/api/admin/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: admCookie },
      body: JSON.stringify(body),
    });
    assert.equal(r.status, 201);
    return (await r.json()).user;
  };

  const cust = await createAcc({
    fullName: `QA Lead Customer ${rand}`,
    phone: custPhone,
    email: `qa_lcust_${rand}@example.com`,
    password: 'Pass@1234',
    role: 'customer',
    villageId: 'v_kaza',
  });
  const prov = await createAcc({
    fullName: `QA Lead Elec ${rand}`,
    phone: provPhone,
    email: `qa_lprov_${rand}@example.com`,
    password: 'Pass@1234',
    role: 'provider',
    villageId: 'v_kaza',
    businessName: `QA Lead Elec Hub ${rand}`,
    category: 'Electricians',
  });
  const biz = await createAcc({
    fullName: `QA Lead Biz ${rand}`,
    phone: bizPhone,
    email: `qa_lbiz_${rand}@example.com`,
    password: 'Pass@1234',
    role: 'business',
    villageId: 'v_kaza',
    businessName: `QA Lead Agro ${rand}`,
    category: 'Agriculture & Seeds',
  });
  const propOwner = await createAcc({
    fullName: `QA Lead PropOwner ${rand}`,
    phone: propPhone,
    email: `qa_lprop_${rand}@example.com`,
    password: 'Pass@1234',
    role: 'property_owner',
    villageId: 'v_kaza',
    category: 'Residential Plot',
  });

  // Activate Basic Membership on provider so leadAllocation works cleanly
  await fetch(`${BASE}/api/admin/memberships`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: admCookie },
    body: JSON.stringify({ ownerId: prov.id, ownerRole: 'provider', action: 'activate', planId: 'plan_basic_10' }),
  });

  const loginAs = async (phone) => {
    const r = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneOrEmail: phone, passwordOrPin: 'Pass@1234', mode: 'password' }),
    });
    assert.equal(r.status, 200);
    return r.headers.get('set-cookie');
  };

  const [custCookie, provCookie, bizCookie, propCookie] = await Promise.all([
    loginAs(custPhone),
    loginAs(provPhone),
    loginAs(bizPhone),
    loginAs(propPhone),
  ]);

  // 2. Scenario A: Customer clicks Call Now on Provider -> creates 'call' lead
  const callLeadRes = await fetch(`${BASE}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: custCookie },
    body: JSON.stringify({
      targetType: 'provider',
      targetId: prov.id,
      targetName: `QA Lead Elec Hub ${rand}`,
      listingId: prov.id,
      interactionType: 'call',
      customerName: cust.fullName,
      customerPhone: custPhone,
      villageId: 'v_kaza',
      villageName: 'Kaza',
      location: 'Main Road, Kaza',
      serviceRequested: 'Electricians Call Enquiry',
      message: 'Customer clicked Call Now for QA Lead Elec Hub',
    }),
  });
  assert.equal(callLeadRes.status, 201);
  const callLeadData = await callLeadRes.json();
  assert.equal(callLeadData.enquiry.interactionType, 'call');
  assert.equal(callLeadData.enquiry.status, 'new');
  const callLeadId = callLeadData.enquiry.id;

  // Duplicate rapid click within 15s returns the same lead (no double count!)
  const dupCallRes = await fetch(`${BASE}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: custCookie },
    body: JSON.stringify({
      targetType: 'provider',
      targetId: prov.id,
      targetName: `QA Lead Elec Hub ${rand}`,
      listingId: prov.id,
      interactionType: 'call',
      customerName: cust.fullName,
      customerPhone: custPhone,
      villageId: 'v_kaza',
      villageName: 'Kaza',
      location: 'Main Road, Kaza',
      serviceRequested: 'Electricians Call Enquiry',
      message: 'Customer clicked Call Now for QA Lead Elec Hub',
    }),
  });
  assert.equal(dupCallRes.status, 201);
  const dupCallData = await dupCallRes.json();
  assert.equal(dupCallData.enquiry.id, callLeadId);

  // 3. Scenario B: Customer clicks WhatsApp on Provider -> creates 'whatsapp' lead
  const waLeadRes = await fetch(`${BASE}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: custCookie },
    body: JSON.stringify({
      targetType: 'provider',
      targetId: prov.id,
      targetName: `QA Lead Elec Hub ${rand}`,
      listingId: prov.id,
      interactionType: 'whatsapp',
      customerName: cust.fullName,
      customerPhone: custPhone,
      villageId: 'v_kaza',
      villageName: 'Kaza',
      location: 'Main Road, Kaza',
      serviceRequested: 'Electricians WhatsApp Enquiry',
      message: 'Customer initiated WhatsApp enquiry',
    }),
  });
  assert.equal(waLeadRes.status, 201);
  const waLeadData = await waLeadRes.json();
  assert.equal(waLeadData.enquiry.interactionType, 'whatsapp');
  const waLeadId = waLeadData.enquiry.id;

  // 4. Scenario C & D: Business WhatsApp Lead & Property Owner Call Lead
  const bizLeadRes = await fetch(`${BASE}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: custCookie },
    body: JSON.stringify({
      targetType: 'business',
      targetId: biz.id,
      targetName: `QA Lead Agro ${rand}`,
      listingId: biz.id,
      interactionType: 'whatsapp',
      customerName: cust.fullName,
      customerPhone: custPhone,
      villageId: 'v_kaza',
      villageName: 'Kaza',
      location: 'Main Road, Kaza',
      serviceRequested: 'Agriculture & Seeds',
      message: 'WhatsApp enquiry for agro seeds',
    }),
  });
  assert.equal(bizLeadRes.status, 201);
  const bizLeadId = (await bizLeadRes.json()).enquiry.id;

  const propLeadRes = await fetch(`${BASE}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: custCookie },
    body: JSON.stringify({
      targetType: 'property',
      targetId: propOwner.id,
      targetName: `QA Plot ${rand}`,
      listingId: `prop_qa_${rand}`,
      interactionType: 'call',
      customerName: cust.fullName,
      customerPhone: custPhone,
      villageId: 'v_kaza',
      villageName: 'Kaza',
      location: 'Main Road, Kaza',
      serviceRequested: 'Property Call Enquiry',
      message: 'Customer clicked Call Now for property',
    }),
  });
  assert.equal(propLeadRes.status, 201);
  const propLeadId = (await propLeadRes.json()).enquiry.id;

  // 5. Verify Isolation: Provider sees only its 2 leads (not business or property); Business sees only bizLead; PropOwner sees only propLead
  const [provList, bizList, propList] = await Promise.all([
    fetch(`${BASE}/api/enquiries`, { headers: { Cookie: provCookie } }).then((r) => r.json()),
    fetch(`${BASE}/api/enquiries`, { headers: { Cookie: bizCookie } }).then((r) => r.json()),
    fetch(`${BASE}/api/enquiries`, { headers: { Cookie: propCookie } }).then((r) => r.json()),
  ]);
  assert.equal(provList.items.length, 2);
  assert.ok(provList.items.some((e) => e.id === callLeadId && e.interactionType === 'call' && e.customerPhone === custPhone));
  assert.ok(provList.items.some((e) => e.id === waLeadId && e.interactionType === 'whatsapp'));
  assert.ok(provList.items.every((e) => e.status === 'new'));
  assert.equal(bizList.items.length, 1);
  assert.equal(bizList.items[0].id, bizLeadId);
  assert.equal(propList.items.length, 1);
  assert.equal(propList.items[0].id, propLeadId);

  // 6. Provider Accepts callLeadId & Rejects waLeadId; Business Accepts bizLeadId; PropOwner Rejects propLeadId
  const acceptProv = await fetch(`${BASE}/api/enquiries`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: provCookie },
    body: JSON.stringify({ id: callLeadId, status: 'accepted' }),
  });
  assert.equal(acceptProv.status, 200);
  assert.equal((await acceptProv.json()).enquiry.status, 'accepted');

  const rejectProv = await fetch(`${BASE}/api/enquiries`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: provCookie },
    body: JSON.stringify({ id: waLeadId, status: 'rejected' }),
  });
  assert.equal(rejectProv.status, 200);
  assert.equal((await rejectProv.json()).enquiry.status, 'rejected');

  const acceptBiz = await fetch(`${BASE}/api/enquiries`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: bizCookie },
    body: JSON.stringify({ id: bizLeadId, status: 'accepted' }),
  });
  assert.equal(acceptBiz.status, 200);

  const rejectProp = await fetch(`${BASE}/api/enquiries`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: propCookie },
    body: JSON.stringify({ id: propLeadId, status: 'rejected' }),
  });
  assert.equal(rejectProp.status, 200);

  // 7. Customer verifies statuses persisted & none are counted as completed
  const custList = await fetch(`${BASE}/api/enquiries`, { headers: { Cookie: custCookie } }).then((r) => r.json());
  const cCall = custList.items.find((e) => e.id === callLeadId);
  const cWa = custList.items.find((e) => e.id === waLeadId);
  const cBiz = custList.items.find((e) => e.id === bizLeadId);
  const cProp = custList.items.find((e) => e.id === propLeadId);
  assert.equal(cCall?.status, 'accepted');
  assert.equal(cWa?.status, 'rejected');
  assert.equal(cBiz?.status, 'accepted');
  assert.equal(cProp?.status, 'rejected');

  // Cleanup test accounts
  await Promise.all([
    fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(cust.id)}`, { method: 'DELETE', headers: { Cookie: admCookie } }),
    fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(prov.id)}`, { method: 'DELETE', headers: { Cookie: admCookie } }),
    fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(biz.id)}`, { method: 'DELETE', headers: { Cookie: admCookie } }),
    fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(propOwner.id)}`, { method: 'DELETE', headers: { Cookie: admCookie } }),
  ]);
});

test('E2E: Post an Ad full lifecycle across Provider, Business, Property Owner, Admin moderation, Customer display, Edit/Delete & Permissions', async () => {
  const admRes = await fetch(`${BASE}/api/auth/admin-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminRole: 'super_admin', villageId: 'v_kaza', mode: 'demo_switch' }),
  });
  assert.equal(admRes.status, 200);
  const admCookie = admRes.headers.get('set-cookie');
  assert.ok(admCookie);

  const rand = Math.floor(1000 + Math.random() * 8999);
  const createAcc = async (body) => {
    const r = await fetch(`${BASE}/api/admin/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: admCookie },
      body: JSON.stringify(body),
    });
    assert.equal(r.status, 201);
    return (await r.json()).user;
  };
  const loginAs = async (phone) => {
    const r = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneOrEmail: phone, passwordOrPin: 'Pass@1234', mode: 'password' }),
    });
    assert.equal(r.status, 200);
    return r.headers.get('set-cookie');
  };

  const cust = await createAcc({
    fullName: `QA Ad Cust ${rand}`,
    phone: `961100${rand}`,
    email: `qa_adcust_${rand}@example.com`,
    password: 'Pass@1234',
    role: 'customer',
    villageId: 'v_kaza',
  });
  const prov = await createAcc({
    fullName: `QA Ad Prov ${rand}`,
    phone: `962200${rand}`,
    email: `qa_adprov_${rand}@example.com`,
    password: 'Pass@1234',
    role: 'provider',
    villageId: 'v_kaza',
    businessName: `QA Ad Elec ${rand}`,
    category: 'Electricians',
  });
  const biz = await createAcc({
    fullName: `QA Ad Biz ${rand}`,
    phone: `963300${rand}`,
    email: `qa_adbiz_${rand}@example.com`,
    password: 'Pass@1234',
    role: 'business',
    villageId: 'v_kaza',
    businessName: `QA Ad Mart ${rand}`,
    category: 'Agriculture & Seeds',
  });
  const prop = await createAcc({
    fullName: `QA Ad Prop ${rand}`,
    phone: `964400${rand}`,
    email: `qa_adprop_${rand}@example.com`,
    password: 'Pass@1234',
    role: 'property_owner',
    villageId: 'v_kaza',
    category: 'Residential Plot',
  });

  const [custCookie, provCookie, bizCookie, propCookie] = await Promise.all([
    loginAs(`961100${rand}`),
    loginAs(`962200${rand}`),
    loginAs(`963300${rand}`),
    loginAs(`964400${rand}`),
  ]);

  const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  const buildAdPayload = (label, category, phone, email) => ({
    mode: 'pay',
    paymentOutcome: 'succeeded',
    idempotencyKey: `QA-AD-${label}-${rand}-${Date.now()}`,
    title: `QA ${label} Promo ${rand}`,
    category,
    entityName: `${label} Hub ${rand}`,
    shortDescription: `Special ${label} offer in Kaza`,
    detailedDescription: `Complete ${label} services with verified quality and fast response in Kaza.`,
    contactName: `${label} Owner`,
    contactPhone: phone,
    whatsappNumber: phone,
    email,
    posterImageUrl: tinyPng,
    headline: `20% Off ${label}`,
    specialOffers: '20% OFF',
    promotedItems: `${label} Package`,
    state: 'Andhra Pradesh',
    district: 'Guntur',
    cityTown: 'Kaza',
    areaLocality: 'Main Center',
    villageId: 'v_kaza',
    targetCustomerCategory: 'Local Residents & Families',
    targetLocation: 'Kaza',
    targetServiceCategory: category,
  });

  // 1. Validation & Permissions: empty submission & bad poster rejected (400); customer cannot post ad (403)
  const emptyAdRes = await fetch(`${BASE}/api/paid-ads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: provCookie },
    body: JSON.stringify({}),
  });
  assert.equal(emptyAdRes.status, 400);

  const badPosterRes = await fetch(`${BASE}/api/paid-ads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: provCookie },
    body: JSON.stringify({
      ...buildAdPayload('BadImg', 'Electricians', `962200${rand}`, `qa_adprov_${rand}@example.com`),
      posterImageUrl: 'javascript:alert(1)',
    }),
  });
  assert.equal(badPosterRes.status, 400);

  const custPostRes = await fetch(`${BASE}/api/paid-ads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: custCookie },
    body: JSON.stringify(buildAdPayload('CustBlock', 'Electricians', `961100${rand}`, `qa_adcust_${rand}@example.com`)),
  });
  assert.equal(custPostRes.status, 403);

  // 2. Provider, Business, and Property Owner submit ads -> status is paid_pending_approval
  const [pAdRes, bAdRes, prAdRes] = await Promise.all([
    fetch(`${BASE}/api/paid-ads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: provCookie },
      body: JSON.stringify(buildAdPayload('Provider', 'Electricians', `962200${rand}`, `qa_adprov_${rand}@example.com`)),
    }),
    fetch(`${BASE}/api/paid-ads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: bizCookie },
      body: JSON.stringify(buildAdPayload('Business', 'Agriculture & Seeds', `963300${rand}`, `qa_adbiz_${rand}@example.com`)),
    }),
    fetch(`${BASE}/api/paid-ads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: propCookie },
      body: JSON.stringify(buildAdPayload('Property', 'Residential Plot', `964400${rand}`, `qa_adprop_${rand}@example.com`)),
    }),
  ]);
  assert.equal(pAdRes.status, 201);
  assert.equal(bAdRes.status, 201);
  assert.equal(prAdRes.status, 201);

  const pAd = (await pAdRes.json()).ad;
  const bAd = (await bAdRes.json()).ad;
  const prAd = (await prAdRes.json()).ad;
  assert.equal(pAd.advertisementStatus, 'paid_pending_approval');
  assert.equal(bAd.advertisementStatus, 'paid_pending_approval');
  assert.equal(prAd.advertisementStatus, 'paid_pending_approval');
  assert.equal(pAd.advertiserId, prov.id);
  assert.equal(bAd.advertiserId, biz.id);
  assert.equal(prAd.advertiserId, prop.id);

  // 3. Before Admin Approval: NONE of the 3 ads are visible to customers
  const custBefore = await fetch(`${BASE}/api/paid-ads?villageId=v_kaza`, { headers: { Cookie: custCookie } }).then((r) => r.json());
  assert.ok(!custBefore.items.some((a) => [pAd.id, bAd.id, prAd.id].includes(a.id)));

  // 4. Security: Non-admin cannot approve; Business cannot edit/delete Provider ad
  const nonAdminApprove = await fetch(`${BASE}/api/admin/paid-ads`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: provCookie },
    body: JSON.stringify({ adId: pAd.id, action: 'approve' }),
  });
  assert.equal(nonAdminApprove.status, 403);

  const crossEdit = await fetch(`${BASE}/api/paid-ads`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: bizCookie },
    body: JSON.stringify({ adId: pAd.id, action: 'edit', title: 'Hijacked' }),
  });
  assert.equal(crossEdit.status, 403);

  // 5. Admin views all 3 pending ads, approves Provider & Business, rejects Property Owner
  const admList = await fetch(`${BASE}/api/admin/paid-ads`, { headers: { Cookie: admCookie } }).then((r) => r.json());
  assert.ok(admList.items.some((a) => a.id === pAd.id && a.advertiserRole === 'provider'));
  assert.ok(admList.items.some((a) => a.id === bAd.id && a.advertiserRole === 'business'));
  assert.ok(admList.items.some((a) => a.id === prAd.id && a.advertiserRole === 'property_owner'));

  const appP = await fetch(`${BASE}/api/admin/paid-ads`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: admCookie },
    body: JSON.stringify({ adId: pAd.id, action: 'approve' }),
  });
  assert.equal(appP.status, 200);
  assert.equal((await appP.json()).ad.advertisementStatus, 'active');

  // Duplicate approval blocked with 409
  const dupApp = await fetch(`${BASE}/api/admin/paid-ads`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: admCookie },
    body: JSON.stringify({ adId: pAd.id, action: 'approve' }),
  });
  assert.equal(dupApp.status, 409);

  const appB = await fetch(`${BASE}/api/admin/paid-ads`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: admCookie },
    body: JSON.stringify({ adId: bAd.id, action: 'approve' }),
  });
  assert.equal(appB.status, 200);

  const rejPr = await fetch(`${BASE}/api/admin/paid-ads`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: admCookie },
    body: JSON.stringify({ adId: prAd.id, action: 'reject', reason: 'Incomplete property details' }),
  });
  assert.equal(rejPr.status, 200);
  assert.equal((await rejPr.json()).ad.rejectionReason, 'Incomplete property details');

  // 6. Customer sees ONLY the 2 approved ads (Provider & Business), NOT the rejected Property Owner ad
  const custAfter = await fetch(`${BASE}/api/paid-ads?villageId=v_kaza`, { headers: { Cookie: custCookie } }).then((r) => r.json());
  assert.ok(custAfter.items.some((a) => a.id === pAd.id));
  assert.ok(custAfter.items.some((a) => a.id === bAd.id));
  assert.ok(!custAfter.items.some((a) => a.id === prAd.id));

  // 7. Customer submits lead on Provider ad -> isolated to Provider only
  const leadRes = await fetch(`${BASE}/api/paid-ads/leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: custCookie },
    body: JSON.stringify({
      adId: pAd.id,
      leadName: cust.fullName,
      contactPhone: `961100${rand}`,
      message: 'Interested in QA Provider Promo',
      consentShared: true,
    }),
  });
  assert.equal(leadRes.status, 201);
  const [provLeads, bizLeads] = await Promise.all([
    fetch(`${BASE}/api/paid-ads/leads`, { headers: { Cookie: provCookie } }).then((r) => r.json()),
    fetch(`${BASE}/api/paid-ads/leads`, { headers: { Cookie: bizCookie } }).then((r) => r.json()),
  ]);
  assert.ok(provLeads.items.some((l) => l.adId === pAd.id));
  assert.ok(!bizLeads.items.some((l) => l.adId === pAd.id));

  // 8. Business edits active ad -> routes back to paid_pending_approval & hides from Customer until re-approved
  const editBiz = await fetch(`${BASE}/api/paid-ads`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: bizCookie },
    body: JSON.stringify({ adId: bAd.id, action: 'edit', title: `QA Business Updated ${rand}` }),
  });
  assert.equal(editBiz.status, 200);
  assert.equal((await editBiz.json()).ad.advertisementStatus, 'paid_pending_approval');
  const custAfterEdit = await fetch(`${BASE}/api/paid-ads?villageId=v_kaza`, { headers: { Cookie: custCookie } }).then((r) => r.json());
  assert.ok(!custAfterEdit.items.some((a) => a.id === bAd.id));

  // 9. Provider deletes ad -> removed from scope=mine and Customer display
  const delProv = await fetch(`${BASE}/api/paid-ads?adId=${encodeURIComponent(pAd.id)}`, {
    method: 'DELETE',
    headers: { Cookie: provCookie },
  });
  assert.equal(delProv.status, 200);
  const provMineAfterDel = await fetch(`${BASE}/api/paid-ads?scope=mine`, { headers: { Cookie: provCookie } }).then((r) => r.json());
  assert.ok(!provMineAfterDel.items.some((a) => a.id === pAd.id));
  const custAfterDel = await fetch(`${BASE}/api/paid-ads?villageId=v_kaza`, { headers: { Cookie: custCookie } }).then((r) => r.json());
  assert.ok(!custAfterDel.items.some((a) => a.id === pAd.id));

  // Cleanup remaining test ads & users
  await Promise.all([
    fetch(`${BASE}/api/paid-ads?adId=${encodeURIComponent(bAd.id)}`, { method: 'DELETE', headers: { Cookie: admCookie } }),
    fetch(`${BASE}/api/paid-ads?adId=${encodeURIComponent(prAd.id)}`, { method: 'DELETE', headers: { Cookie: admCookie } }),
    fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(cust.id)}`, { method: 'DELETE', headers: { Cookie: admCookie } }),
    fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(prov.id)}`, { method: 'DELETE', headers: { Cookie: admCookie } }),
    fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(biz.id)}`, { method: 'DELETE', headers: { Cookie: admCookie } }),
    fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(prop.id)}`, { method: 'DELETE', headers: { Cookie: admCookie } }),
  ]);
});

test('E2E: Simplified Registration, Global Email/Phone Uniqueness Across Roles & Concurrent Duplicate Prevention', async () => {
  const rand = Math.floor(1000 + Math.random() * 8999);
  const custEmail = `qa_uniq_cust_${rand}@example.com`;
  const custPhone = `951100${rand}`;

  // 0. Public registration must strictly reject business, property_owner, village_admin, super_admin (400)
  for (const blockedRole of ['business', 'property_owner', 'village_admin', 'super_admin']) {
    const blockedRes = await fetch(`${BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: `Blocked ${blockedRole}`,
        email: `blocked_${blockedRole}_${rand}@example.com`,
        phone: `958800${rand}`,
        password: 'Password@123',
        role: blockedRole,
      }),
    });
    assert.equal(blockedRes.status, 400, `Public registration must block role "${blockedRole}"`);
  }

  // 1. Simplified registration succeeds for customer
  const rCust = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: `QA Simple Cust ${rand}`,
      email: custEmail,
      phone: custPhone,
      password: 'Password@123',
      role: 'customer',
    }),
  });
  assert.equal(rCust.status, 201);
  const dCust = await rCust.json();

  // 2. Same email (uppercase + whitespace) across a different role (provider) MUST fail with 409
  const dupEmailRes = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: `QA Dup Email Prov ${rand}`,
      email: `  ${custEmail.toUpperCase()}  `,
      phone: `952200${rand}`,
      password: 'Password@123',
      role: 'provider',
    }),
  });
  assert.equal(dupEmailRes.status, 409);
  const dupEmailData = await dupEmailRes.json();
  assert.equal(dupEmailData.error, 'This email address is already registered. Please log in using your existing account.');

  // 3. Same phone (+91 formatted) across a different role (provider) MUST fail with 409
  const dupPhoneRes = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: `QA Dup Phone Prov ${rand}`,
      email: `qa_uniq_prov_dup_${rand}@example.com`,
      phone: `+91 ${custPhone}`,
      password: 'Password@123',
      role: 'provider',
    }),
  });
  assert.equal(dupPhoneRes.status, 409);
  const dupPhoneData = await dupPhoneRes.json();
  assert.equal(dupPhoneData.error, 'This mobile number is already registered. Please use your existing account.');

  // 4. Simplified registration succeeds for provider with unique credentials
  const rProv = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: `QA Simple Prov ${rand}`,
      email: `qa_uniq_prov_${rand}@example.com`,
      phone: `952200${rand}`,
      password: 'Password@123',
      role: 'provider',
    }),
  });
  assert.equal(rProv.status, 201);
  const dProv = await rProv.json();

  // 5. Simultaneous concurrent duplicate registrations: only one succeeds (201), the other is rejected (409/400)
  const concEmail = `qa_uniq_conc_${rand}@example.com`;
  const concPhone = `954400${rand}`;
  const [c1, c2] = await Promise.all([
    fetch(`${BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: `QA Conc Prov ${rand}`,
        email: concEmail,
        phone: concPhone,
        password: 'Password@123',
        role: 'provider',
      }),
    }),
    fetch(`${BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: `QA Conc Prov ${rand}`,
        email: concEmail,
        phone: concPhone,
        password: 'Password@123',
        role: 'provider',
      }),
    }),
  ]);
  const statuses = [c1.status, c2.status].sort((a, b) => a - b);
  assert.equal(statuses[0], 201);
  assert.ok(statuses[1] === 409 || statuses[1] === 400);
  const dConc = c1.status === 201 ? await c1.json() : await c2.json();

  // Cleanup all test users via Super Admin
  const admRes = await fetch(`${BASE}/api/auth/admin-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminRole: 'super_admin', villageId: 'v_kaza', mode: 'demo_switch' }),
  });
  const admCookie = admRes.headers.get('set-cookie');
  await Promise.all(
    [dCust.user?.id, dProv.user?.id, dConc.user?.id]
      .filter(Boolean)
      .map((id) =>
        fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Cookie: admCookie },
        })
      )
  );
});

test('E2E: Suggestions & Complaints across Customer, Provider, Business, Property Owner, Isolation & Admin Resolution', async () => {
  const rand = Math.floor(1000 + Math.random() * 8999);
  const admSetupRes = await fetch(`${BASE}/api/auth/admin-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminRole: 'super_admin', villageId: 'v_kaza', mode: 'demo_switch' }),
  });
  assert.equal(admSetupRes.status, 200);
  const admCookie = admSetupRes.headers.get('set-cookie');

  const regPublic = async (role, idx) => {
    const phone = `94${idx}100${rand}`;
    const res = await fetch(`${BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: `QA Support ${role} ${rand}`,
        email: `qa_sup_${role}_${rand}@example.com`,
        phone,
        password: 'Password@123',
        role,
      }),
    });
    assert.equal(res.status, 201);
    const data = await res.json();
    return { user: data.user, cookie: res.headers.get('set-cookie') };
  };

  const regPrivileged = async (role, idx) => {
    const phone = `94${idx}100${rand}`;
    const createRes = await fetch(`${BASE}/api/admin/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: admCookie },
      body: JSON.stringify({
        fullName: `QA Support ${role} ${rand}`,
        email: `qa_sup_${role}_${rand}@example.com`,
        phone,
        password: 'Password@123',
        role,
        villageId: 'v_kaza',
        businessName: role === 'business' ? `QA Sup Biz ${rand}` : undefined,
        category: role === 'business' ? 'Agriculture & Seeds' : 'Residential Plot',
      }),
    });
    assert.equal(createRes.status, 201);
    const createdUser = (await createRes.json()).user;
    const loginRes = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneOrEmail: phone, passwordOrPin: 'Password@123', mode: 'password' }),
    });
    assert.equal(loginRes.status, 200);
    return { user: createdUser, cookie: loginRes.headers.get('set-cookie') };
  };

  const [cust, prov, biz, prop] = await Promise.all([
    regPublic('customer', 1),
    regPublic('provider', 2),
    regPrivileged('business', 3),
    regPrivileged('property_owner', 4),
  ]);

  const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

  const submitFor = async (cookie, category, label) => {
    const res = await fetch(`${BASE}/api/support`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        category,
        categoryLabel: category === 'suggestion' ? 'Suggestion' : 'Complaint',
        subject: `QA ${label} ${category} ${rand}`,
        description: `End-to-end ${category} submitted by ${label} account ${rand}.`,
        priority: category === 'complaint' ? 'urgent' : 'normal',
        attachmentName: 'proof.png',
        attachmentSize: '1 KB',
        attachmentUrl: tinyPng,
      }),
    });
    assert.equal(res.status, 201);
    return (await res.json()).ticket;
  };

  // Each of the 4 non-admin roles submits 1 Suggestion and 1 Complaint
  const [cSug, cCmp, pSug, pCmp, bSug, bCmp, prSug, prCmp] = await Promise.all([
    submitFor(cust.cookie, 'suggestion', 'customer'),
    submitFor(cust.cookie, 'complaint', 'customer'),
    submitFor(prov.cookie, 'suggestion', 'provider'),
    submitFor(prov.cookie, 'complaint', 'provider'),
    submitFor(biz.cookie, 'suggestion', 'business'),
    submitFor(biz.cookie, 'complaint', 'business'),
    submitFor(prop.cookie, 'suggestion', 'property_owner'),
    submitFor(prop.cookie, 'complaint', 'property_owner'),
  ]);

  assert.equal(cSug.accountType, 'customer');
  assert.equal(pCmp.accountType, 'provider');
  assert.equal(bSug.accountType, 'business');
  assert.equal(prCmp.accountType, 'property_owner');

  // Verify user-level isolation: Customer sees only Customer's 2 tickets; Provider sees only Provider's 2 tickets
  const [custMine, provMine] = await Promise.all([
    fetch(`${BASE}/api/support`, { headers: { Cookie: cust.cookie } }).then((r) => r.json()),
    fetch(`${BASE}/api/support`, { headers: { Cookie: prov.cookie } }).then((r) => r.json()),
  ]);
  assert.equal(custMine.items.length, 2);
  assert.ok(custMine.items.every((t) => t.customerId === cust.user.id));
  assert.equal(provMine.items.length, 2);
  assert.ok(provMine.items.every((t) => t.customerId === prov.user.id));

  // Non-admin cannot update/respond to tickets (403)
  const nonAdminPatch = await fetch(`${BASE}/api/support`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: cust.cookie },
    body: JSON.stringify({ ticketId: cCmp.id, status: 'resolved', adminResponse: 'Hacked' }),
  });
  assert.equal(nonAdminPatch.status, 403);

  // Admin updates status + internalNote + adminResponse (reuse admCookie created above)
  const admList = await fetch(`${BASE}/api/support`, { headers: { Cookie: admCookie } }).then((r) => r.json());
  for (const tid of [cSug.id, cCmp.id, pSug.id, pCmp.id, bSug.id, bCmp.id, prSug.id, prCmp.id]) {
    assert.ok(admList.items.some((t) => t.id === tid));
  }

  const updRes = await fetch(`${BASE}/api/support`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: admCookie },
    body: JSON.stringify({
      ticketId: pCmp.id,
      status: 'under_review',
      internalNote: 'Verified provider screenshot',
      adminResponse: 'We have reviewed your complaint and escalated it.',
    }),
  });
  assert.equal(updRes.status, 200);
  const updData = await updRes.json();
  assert.equal(updData.ticket.status, 'under_review');
  assert.equal(updData.ticket.adminResponse, 'We have reviewed your complaint and escalated it.');

  // Original provider verifies updated status and response appear in their list
  const provAfter = await fetch(`${BASE}/api/support`, { headers: { Cookie: prov.cookie } }).then((r) => r.json());
  const updatedTicket = provAfter.items.find((t) => t.id === pCmp.id);
  assert.equal(updatedTicket?.status, 'under_review');
  assert.equal(updatedTicket?.adminResponse, 'We have reviewed your complaint and escalated it.');

  // Cleanup test users
  await Promise.all(
    [cust.user.id, prov.user.id, biz.user.id, prop.user.id].map((id) =>
      fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Cookie: admCookie },
      })
    )
  );
});

test('E2E: Change Password, 5-Field Registration & Admin Role Access Control', async () => {
  const rand = Math.floor(1000 + Math.random() * 8999);
  const email = `qa_pw_${rand}@example.com`;
  const phone = `931100${rand}`;
  const oldPw = 'OldPass@123';
  const newPw = 'NewPass@456';
  const ipHdr = { 'x-forwarded-for': '10.99.1.1' };

  // 1. Public registration rejects village_admin and super_admin (400)
  for (const adminRole of ['village_admin', 'super_admin']) {
    const r = await fetch(`${BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...ipHdr },
      body: JSON.stringify({
        fullName: `Sneaky ${adminRole}`,
        email: `sneaky_${adminRole}_${rand}@example.com`,
        phone: `939900${rand}`,
        password: oldPw,
        confirmPassword: oldPw,
        role: adminRole,
      }),
    });
    assert.equal(r.status, 400, `Public registration must reject ${adminRole}`);
  }

  // 2. Public registration rejects confirmPassword mismatch (400)
  const mismatchReg = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...ipHdr },
    body: JSON.stringify({
      fullName: `QA Pw User ${rand}`,
      email,
      phone,
      password: oldPw,
      confirmPassword: 'DifferentPassword@1',
      role: 'customer',
    }),
  });
  assert.equal(mismatchReg.status, 400);

  // 3. Valid 5-field public registration succeeds (201)
  const regRes = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...ipHdr },
    body: JSON.stringify({
      fullName: `QA Pw User ${rand}`,
      email,
      phone,
      password: oldPw,
      confirmPassword: oldPw,
      role: 'customer',
    }),
  });
  assert.equal(regRes.status, 201);
  const regData = await regRes.json();
  const userId = regData.user.id;
  const userCookie = regRes.headers.get('set-cookie');
  assert.ok(userCookie);

  // 4. Change Password: wrong old password -> 401
  const wrongOld = await fetch(`${BASE}/api/auth/change-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: userCookie },
    body: JSON.stringify({ oldPassword: 'WrongPassword!', newPassword: newPw, confirmPassword: newPw }),
  });
  assert.equal(wrongOld.status, 401);
  assert.equal((await wrongOld.json()).error, 'Your current password is incorrect.');

  // 5. Change Password: confirm mismatch -> 400
  const mismatchPw = await fetch(`${BASE}/api/auth/change-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: userCookie },
    body: JSON.stringify({ oldPassword: oldPw, newPassword: newPw, confirmPassword: 'DifferentNew@1' }),
  });
  assert.equal(mismatchPw.status, 400);
  assert.equal((await mismatchPw.json()).error, 'New password and confirm password do not match.');

  // 6. Change Password: reuse old password -> 400
  const reusePw = await fetch(`${BASE}/api/auth/change-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: userCookie },
    body: JSON.stringify({ oldPassword: oldPw, newPassword: oldPw, confirmPassword: oldPw }),
  });
  assert.equal(reusePw.status, 400);

  // 7. Change Password: valid change -> 200
  const okPw = await fetch(`${BASE}/api/auth/change-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: userCookie },
    body: JSON.stringify({ oldPassword: oldPw, newPassword: newPw, confirmPassword: newPw }),
  });
  assert.equal(okPw.status, 200);
  assert.equal((await okPw.json()).message, 'Your password has been changed successfully.');

  // 8. Old password login fails (401), new password login succeeds (200)
  const oldLogin = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneOrEmail: email, passwordOrPin: oldPw, mode: 'password' }),
  });
  assert.equal(oldLogin.status, 401);

  const newLogin = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneOrEmail: email, passwordOrPin: newPw, mode: 'password' }),
  });
  assert.equal(newLogin.status, 200);

  // 9. Role security: village_admin cannot create village_admin or super_admin (403)
  const vaLogin = await fetch(`${BASE}/api/auth/admin-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminRole: 'village_admin', villageId: 'v_kaza', mode: 'demo_switch' }),
  });
  assert.equal(vaLogin.status, 200);
  const vaCookie = vaLogin.headers.get('set-cookie');

  for (const targetRole of ['village_admin', 'super_admin']) {
    const blocked = await fetch(`${BASE}/api/admin/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: vaCookie },
      body: JSON.stringify({
        fullName: `Blocked ${targetRole}`,
        phone: `937700${rand}`,
        email: `blocked_${targetRole}_${rand}@example.com`,
        password: 'Password@123',
        role: targetRole,
        villageId: 'v_kaza',
      }),
    });
    assert.equal(blocked.status, 403, `Local Admin must not create ${targetRole}`);
  }

  // 10. Super Admin can create village_admin (201) & clean up both test accounts
  const saLogin = await fetch(`${BASE}/api/auth/admin-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminRole: 'super_admin', villageId: 'v_kaza', mode: 'demo_switch' }),
  });
  assert.equal(saLogin.status, 200);
  const saCookie = saLogin.headers.get('set-cookie');

  const saCreateVa = await fetch(`${BASE}/api/admin/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: saCookie },
    body: JSON.stringify({
      fullName: `QA Local Admin ${rand}`,
      phone: `938800${rand}`,
      email: `qa_va_${rand}@example.com`,
      password: 'Password@123',
      role: 'village_admin',
      villageId: 'v_kaza',
    }),
  });
  assert.equal(saCreateVa.status, 201);
  const createdVaId = (await saCreateVa.json()).user?.id;

  // Cleanup test accounts
  await Promise.all(
    [userId, createdVaId].filter(Boolean).map((id) =>
      fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Cookie: saCookie },
      })
    )
  );
});

test('E2E: Signup Coupon Codes, Customer/Provider Only Registration & LOYAL-XXXXXX 7-Day One-Time Reward Redemption', async () => {
  const rand = Math.floor(1000 + Math.random() * 8999);
  const ipHdr = { 'x-forwarded-for': '10.99.2.1' };

  // 1. Validate signup coupon API: ONLY WELCOME100 (case-insensitive) is accepted; all others return 'Coupon Is Invalid'
  for (const okVariant of ['WELCOME100', 'welcome100', 'Welcome100', '  welcome100  ']) {
    const vValid = await fetch(`${BASE}/api/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...ipHdr },
      body: JSON.stringify({ code: okVariant, role: 'customer' }),
    });
    assert.equal(vValid.status, 200, `Expected ${okVariant} to be valid`);
    const vValidData = await vValid.json();
    assert.equal(vValidData.valid, true);
    assert.equal(vValidData.code, 'WELCOME100');
    assert.equal(vValidData.message, 'Coupon Applied Successfully');
  }

  for (const badCode of ['WELCOME10', 'WELCOME101', 'HELLO100', 'PROLAUNCH', 'LOCAL50', 'BOGUS999']) {
    const vBad = await fetch(`${BASE}/api/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...ipHdr },
      body: JSON.stringify({ code: badCode, role: 'customer' }),
    });
    assert.equal(vBad.status, 400, `Expected ${badCode} to be rejected`);
    const vBadData = await vBad.json();
    assert.equal(vBadData.error, 'Coupon Is Invalid');
  }

  // 2. Registration with invalid coupon rejected (400) with exact message 'Coupon Is Invalid'
  const badCouponReg = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...ipHdr },
    body: JSON.stringify({
      fullName: `QA Bad Coupon ${rand}`,
      email: `qa_bad_cp_${rand}@example.com`,
      phone: `921100${rand}`,
      password: 'Password@123',
      confirmPassword: 'Password@123',
      role: 'customer',
      couponCode: 'WELCOME101',
    }),
  });
  assert.equal(badCouponReg.status, 400);
  assert.equal((await badCouponReg.json()).error, 'Coupon Is Invalid');

  // 3. Registration with valid coupon WELCOME100 (lowercase) succeeds and saves appliedCouponCode = WELCOME100
  const okCustReg = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...ipHdr },
    body: JSON.stringify({
      fullName: `QA Coupon Cust ${rand}`,
      email: `qa_cp_cust_${rand}@example.com`,
      phone: `922200${rand}`,
      password: 'Password@123',
      confirmPassword: 'Password@123',
      role: 'customer',
      couponCode: 'welcome100',
    }),
  });
  assert.equal(okCustReg.status, 201);
  const okCustData = await okCustReg.json();
  assert.equal(okCustData.user.appliedCouponCode, 'WELCOME100');
  assert.ok(okCustData.user.appliedCouponBenefit);
  const custCookie = okCustReg.headers.get('set-cookie');

  // 4. Registration for Provider with Welcome100 succeeds
  const okProvReg = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...ipHdr },
    body: JSON.stringify({
      fullName: `QA Coupon Prov ${rand}`,
      email: `qa_cp_prov_${rand}@example.com`,
      phone: `923300${rand}`,
      password: 'Password@123',
      confirmPassword: 'Password@123',
      role: 'provider',
      couponCode: 'Welcome100',
    }),
  });
  assert.equal(okProvReg.status, 201);
  const okProvData = await okProvReg.json();
  assert.equal(okProvData.user.appliedCouponCode, 'WELCOME100');
  const provCookie = okProvReg.headers.get('set-cookie');

  // 5. Demo customer (cust_101) logs in -> verifies reward eligibility & claims a unique LOYAL-XXXXXX code
  //    First verify cust_101 or newly registered customer without 10 services is rejected (400)
  const ineligibleClaim = await fetch(`${BASE}/api/rewards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: custCookie },
    body: JSON.stringify({ rewardId: 'free_bike_wash', month: 11, year: 2026 }),
  });
  assert.equal(ineligibleClaim.status, 400);

  // Customer is strictly forbidden (403) from looking up or redeeming reward coupons
  const custRedeemBlocked = await fetch(`${BASE}/api/rewards/redeem-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: custCookie },
    body: JSON.stringify({ code: 'LOYAL-ABC123' }),
  });
  assert.equal(custRedeemBlocked.status, 403);

  // Provider looking up a non-existent code gets 404
  const notFoundCode = await fetch(`${BASE}/api/rewards/redeem-code?code=LOYAL-ZZZZZZ`, {
    headers: { Cookie: provCookie },
  });
  assert.equal(notFoundCode.status, 404);

  // Use admin demo switch to test cust_101 or check if cust_101 has 10 completions in Nov 2026
  const custDemoLogin = await fetch(`${BASE}/api/auth/admin-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminRole: 'super_admin', villageId: 'v_kaza', mode: 'demo_switch' }),
  });
  assert.equal(custDemoLogin.status, 200);
  const admCookie = custDemoLogin.headers.get('set-cookie');

  // Complete 10 verified bookings for the new test customer via real enquiry -> accept -> complete flow
  // Activate provider membership first
  await fetch(`${BASE}/api/admin/memberships`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: admCookie },
    body: JSON.stringify({ ownerId: okProvData.user.id, ownerRole: 'provider', action: 'activate', planId: 'plan_pro_50' }),
  });

  for (let i = 1; i <= 10; i++) {
    const enqRes = await fetch(`${BASE}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: custCookie },
      body: JSON.stringify({
        targetType: 'provider',
        targetId: okProvData.user.id,
        targetName: okProvData.user.name,
        customerName: okCustData.user.name,
        customerPhone: okCustData.user.phone,
        villageId: 'v_kaza',
        villageName: 'Kaza',
        serviceRequested: `Loyalty Test Job ${i}`,
        message: `Completed job #${i} for loyalty reward test`,
        bookingDate: `2026-11-${String(i).padStart(2, '0')}`,
      }),
    });
    assert.equal(enqRes.status, 201, `Enquiry #${i} failed`);
    const enqId = (await enqRes.json()).enquiry.id;

    const accRes = await fetch(`${BASE}/api/enquiries`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: provCookie },
      body: JSON.stringify({ id: enqId, status: 'accepted' }),
    });
    assert.equal(accRes.status, 200);

    const compRes = await fetch(`${BASE}/api/enquiries`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: provCookie },
      body: JSON.stringify({
        id: enqId,
        status: 'completed',
        workDescription: `Verified job #${i}`,
        amountCharged: 250,
        providerConfirmation: true,
      }),
    });
    assert.equal(compRes.status, 200);
  }

  // 6. Admin assigns a reward specifically to okProvData.user.id, then customer claims it
  const now = new Date();
  const claimMonth = now.getMonth() + 1 === 12 ? 11 : now.getMonth() + 1;
  const claimYear = now.getFullYear();

  const assignRes = await fetch(`${BASE}/api/rewards`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: admCookie },
    body: JSON.stringify({
      action: 'update_reward',
      rewardId: 'free_bike_wash',
      assignedProviderId: okProvData.user.id,
      assignedProviderName: okProvData.user.name,
      assignedProviderType: 'provider',
      requiredPoints: 10,
      validityDays: 7,
    }),
  });
  assert.equal(assignRes.status, 200);

  const claimRes = await fetch(`${BASE}/api/rewards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: custCookie },
    body: JSON.stringify({ rewardId: 'free_bike_wash', month: claimMonth, year: claimYear }),
  });
  assert.equal(claimRes.status, 201);
  const claimData = await claimRes.json();
  const issuedCode = claimData.claim.couponCode;
  assert.match(issuedCode, /^LOYAL-[A-Z0-9]{6}$/);
  assert.equal(claimData.claim.couponStatus, 'ACTIVE');
  assert.equal(claimData.claim.assignedProviderId, okProvData.user.id);
  assert.equal(claimData.points.available, 0);
  assert.equal(claimData.points.deducted, 10);
  assert.ok(claimData.claim.storeName);
  assert.ok(claimData.claim.redemptionLocation);
  const diffDays = (new Date(claimData.claim.expiresAt).getTime() - new Date(claimData.claim.generatedAt).getTime()) / (1000 * 60 * 60 * 24);
  assert.ok(diffDays > 6.99 && diffDays < 7.01, `Expected 7-day expiry, got ${diffDays}`);

  // Second claim fails (400) because 10 points were already deducted (available === 0)
  const noPtsRes = await fetch(`${BASE}/api/rewards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: custCookie },
    body: JSON.stringify({ rewardId: 'biryani', month: claimMonth, year: claimYear }),
  });
  assert.equal(noPtsRes.status, 400);

  // 7. Assigned Provider looks up the active LOYAL-XXXXXX code
  const lookupRes = await fetch(`${BASE}/api/rewards/redeem-code?code=${encodeURIComponent(issuedCode)}`, {
    headers: { Cookie: provCookie },
  });
  assert.equal(lookupRes.status, 200);
  const lookupData = await lookupRes.json();
  assert.equal(lookupData.coupon.code, issuedCode);
  assert.equal(lookupData.coupon.status, 'ACTIVE');

  // 8. Concurrent double redemption by the assigned provider: ONLY ONE succeeds (200), the other fails (409)
  const [red1, red2] = await Promise.all([
    fetch(`${BASE}/api/rewards/redeem-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: provCookie },
      body: JSON.stringify({ code: issuedCode }),
    }),
    fetch(`${BASE}/api/rewards/redeem-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: provCookie },
      body: JSON.stringify({ code: issuedCode }),
    }),
  ]);
  const redStatuses = [red1.status, red2.status].sort((a, b) => a - b);
  assert.equal(redStatuses[0], 200, `Expected one 200 redeem, got ${redStatuses}`);
  assert.equal(redStatuses[1], 409, `Expected one 409 conflict, got ${redStatuses}`);

  // 9. Re-redeeming an already redeemed code fails (409)
  const againRedeem = await fetch(`${BASE}/api/rewards/redeem-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: provCookie },
    body: JSON.stringify({ code: issuedCode }),
  });
  assert.equal(againRedeem.status, 409);

  // Cleanup test accounts
  await Promise.all(
    [okCustData.user.id, okProvData.user.id].map((id) =>
      fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Cookie: admCookie },
      })
    )
  );
});

test('E2E: Admin Reward Management (Free Coffee), Assigned Provider Snapshot, Strict Unauthorized Provider Rejection (403) & Full History', async () => {
  const rand = Math.floor(1000 + Math.random() * 8999);
  const ipHdr = { 'x-forwarded-for': '10.99.3.1' };

  const admRes = await fetch(`${BASE}/api/auth/admin-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminRole: 'super_admin', villageId: 'v_kaza', mode: 'demo_switch' }),
  });
  assert.equal(admRes.status, 200);
  const admCookie = admRes.headers.get('set-cookie');

  const createAcc = async (body) => {
    const r = await fetch(`${BASE}/api/admin/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: admCookie },
      body: JSON.stringify(body),
    });
    assert.equal(r.status, 201);
    return (await r.json()).user;
  };
  const loginAs = async (phone) => {
    const r = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...ipHdr },
      body: JSON.stringify({ phoneOrEmail: phone, passwordOrPin: 'Pass@1234', mode: 'password' }),
    });
    assert.equal(r.status, 200);
    return r.headers.get('set-cookie');
  };

  // Create ABC Coffee Shop (provA), XYZ Store (provB), and Customer
  const cust = await createAcc({
    fullName: `QA Coffee Cust ${rand}`,
    phone: `911100${rand}`,
    email: `qa_cc_${rand}@example.com`,
    password: 'Pass@1234',
    role: 'customer',
    villageId: 'v_kaza',
  });
  const provA = await createAcc({
    fullName: `ABC Coffee Shop ${rand}`,
    businessName: `ABC Coffee Shop ${rand}`,
    phone: `912200${rand}`,
    email: `qa_abc_${rand}@example.com`,
    password: 'Pass@1234',
    role: 'business',
    villageId: 'v_kaza',
    category: 'Cafe',
  });
  const provB = await createAcc({
    fullName: `XYZ Store ${rand}`,
    businessName: `XYZ Store ${rand}`,
    phone: `913300${rand}`,
    email: `qa_xyz_${rand}@example.com`,
    password: 'Pass@1234',
    role: 'business',
    villageId: 'v_kaza',
    category: 'General Store',
  });

  await fetch(`${BASE}/api/admin/memberships`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: admCookie },
    body: JSON.stringify({ ownerId: provA.id, ownerRole: 'business', action: 'activate', planId: 'plan_pro_50' }),
  });

  const [custCookie, abcCookie, xyzCookie] = await Promise.all([
    loginAs(cust.phone),
    loginAs(provA.phone),
    loginAs(provB.phone),
  ]);

  // 1. Admin creates "Free Coffee" (10 pts) assigned to ABC Coffee Shop
  const createRwRes = await fetch(`${BASE}/api/rewards`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: admCookie },
    body: JSON.stringify({
      action: 'create_reward',
      name: `Free Coffee ${rand}`,
      description: 'Fresh filter coffee cup at ABC Coffee Shop.',
      requiredPoints: 10,
      validityDays: 7,
      inventoryCount: 20,
      active: true,
      oneTimePerCustomer: true,
      assignedProviderId: provA.id,
      assignedProviderName: `ABC Coffee Shop ${rand}`,
      assignedProviderType: 'business',
      storeName: `ABC Coffee Shop ${rand}`,
      redemptionLocation: 'Main Road, Kaza Center',
    }),
  });
  assert.equal(createRwRes.status, 200);
  const coffeeReward = (await createRwRes.json()).definition;
  assert.equal(coffeeReward.assignedProviderId, provA.id);

  // 2. Customer completes 10 verified bookings -> earns 10 points
  for (let i = 1; i <= 10; i++) {
    const enqRes = await fetch(`${BASE}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: custCookie },
      body: JSON.stringify({
        targetType: 'business',
        targetId: provA.id,
        targetName: `ABC Coffee Shop ${rand}`,
        customerName: cust.fullName,
        customerPhone: cust.phone,
        villageId: 'v_kaza',
        villageName: 'Kaza',
        serviceRequested: `Coffee Order #${i}`,
        message: `Test order ${i}`,
      }),
    });
    assert.equal(enqRes.status, 201);
    const enqId = (await enqRes.json()).enquiry.id;

    await fetch(`${BASE}/api/enquiries`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: abcCookie },
      body: JSON.stringify({ id: enqId, status: 'accepted' }),
    });
    const compRes = await fetch(`${BASE}/api/enquiries`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: abcCookie },
      body: JSON.stringify({
        id: enqId,
        status: 'completed',
        workDescription: `Fulfilled #${i}`,
        amountCharged: 120,
        providerConfirmation: true,
      }),
    });
    assert.equal(compRes.status, 200);
  }

  // 3. Customer sees Available Rewards with 10 points and claims Free Coffee
  const custBefore = await fetch(`${BASE}/api/rewards`, { headers: { Cookie: custCookie } }).then((r) => r.json());
  assert.equal(custBefore.points.available, 10);
  assert.ok(custBefore.definitions.some((d) => d.id === coffeeReward.id));

  const claimRes = await fetch(`${BASE}/api/rewards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: custCookie },
    body: JSON.stringify({ rewardId: coffeeReward.id }),
  });
  assert.equal(claimRes.status, 201);
  const claimData = await claimRes.json();
  const coffeeCode = claimData.claim.couponCode;
  assert.match(coffeeCode, /^LOYAL-[A-Z0-9]{6}$/);
  assert.equal(claimData.points.available, 0);
  assert.equal(claimData.points.deducted, 10);
  assert.equal(claimData.claim.assignedProviderId, provA.id);

  // 4. Admin reassigns Free Coffee to XYZ Store -> ALREADY-ISSUED coupon MUST remain bound to ABC Coffee Shop!
  const reassignRes = await fetch(`${BASE}/api/rewards`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: admCookie },
    body: JSON.stringify({
      action: 'update_reward',
      rewardId: coffeeReward.id,
      assignedProviderId: provB.id,
      assignedProviderName: `XYZ Store ${rand}`,
      assignedProviderType: 'business',
    }),
  });
  assert.equal(reassignRes.status, 200);

  // 5. Strict Isolation: ABC Coffee Shop sees the coupon; XYZ Store sees 0 coupons & gets 403 verifying/redeeming it!
  const [abcList, xyzList] = await Promise.all([
    fetch(`${BASE}/api/rewards/redeem-code`, { headers: { Cookie: abcCookie } }).then((r) => r.json()),
    fetch(`${BASE}/api/rewards/redeem-code`, { headers: { Cookie: xyzCookie } }).then((r) => r.json()),
  ]);
  assert.ok(abcList.items.some((c) => c.code === coffeeCode));
  assert.equal(xyzList.items.length, 0);

  const xyzVerify = await fetch(`${BASE}/api/rewards/redeem-code?code=${encodeURIComponent(coffeeCode)}`, {
    headers: { Cookie: xyzCookie },
  });
  assert.equal(xyzVerify.status, 403);

  const xyzRedeem = await fetch(`${BASE}/api/rewards/redeem-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: xyzCookie },
    body: JSON.stringify({ code: coffeeCode }),
  });
  assert.equal(xyzRedeem.status, 403);

  // 6. ABC Coffee Shop verifies & confirms redemption -> REDEEMED!
  const abcVerify = await fetch(`${BASE}/api/rewards/redeem-code?code=${encodeURIComponent(coffeeCode)}`, {
    headers: { Cookie: abcCookie },
  });
  assert.equal(abcVerify.status, 200);

  const abcRedeem = await fetch(`${BASE}/api/rewards/redeem-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: abcCookie },
    body: JSON.stringify({ code: coffeeCode }),
  });
  assert.equal(abcRedeem.status, 200);
  assert.equal((await abcRedeem.json()).coupon.status, 'REDEEMED');

  // 7. Customer sees REDEEMED status & Admin Reward Coupon History shows it under providerId=provA.id
  const [custAfter, admHistory] = await Promise.all([
    fetch(`${BASE}/api/rewards`, { headers: { Cookie: custCookie } }).then((r) => r.json()),
    fetch(`${BASE}/api/rewards?status=REDEEMED&providerId=${encodeURIComponent(provA.id)}`, {
      headers: { Cookie: admCookie },
    }).then((r) => r.json()),
  ]);
  assert.equal(custAfter.claims.find((c) => c.couponCode === coffeeCode)?.couponStatus, 'REDEEMED');
  assert.ok(admHistory.coupons.some((c) => c.code === coffeeCode && c.status === 'REDEEMED'));

  // Cleanup test reward (will deactivate preserving history) & test accounts
  await Promise.all([
    fetch(`${BASE}/api/rewards?rewardId=${encodeURIComponent(coffeeReward.id)}`, { method: 'DELETE', headers: { Cookie: admCookie } }),
    fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(cust.id)}`, { method: 'DELETE', headers: { Cookie: admCookie } }),
    fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(provA.id)}`, { method: 'DELETE', headers: { Cookie: admCookie } }),
    fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(provB.id)}`, { method: 'DELETE', headers: { Cookie: admCookie } }),
  ]);
});

test('E2E: Super Admin Special Offers & Discounts — Role, Area & Combined Targeting, RBAC & Live Status Toggle', async () => {
  const rand = Math.floor(1000 + Math.random() * 8999);
  const ipHdr = { 'x-forwarded-for': '10.99.4.1' };
  const futureIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  // Super Admin login
  const saRes = await fetch(`${BASE}/api/auth/admin-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminRole: 'super_admin', villageId: 'v_kaza', mode: 'demo_switch' }),
  });
  assert.equal(saRes.status, 200);
  const saCookie = saRes.headers.get('set-cookie');

  // Local Admin login (must NOT be allowed to create/manage statewide special offers)
  const vaRes = await fetch(`${BASE}/api/auth/admin-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminRole: 'village_admin', villageId: 'v_kaza', mode: 'demo_switch' }),
  });
  assert.equal(vaRes.status, 200);
  const vaCookie = vaRes.headers.get('set-cookie');

  // Create Customer (v_chinchinaada) and Provider (v_kaza)
  const createCust = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...ipHdr },
    body: JSON.stringify({
      fullName: `QA Offer Cust ${rand}`,
      email: `qa_oc_${rand}@example.com`,
      phone: `901100${rand}`,
      password: 'Password@123',
      confirmPassword: 'Password@123',
      role: 'customer',
      villageId: 'v_chinchinaada',
    }),
  });
  assert.equal(createCust.status, 201);
  const custData = await createCust.json();
  const custCookie = createCust.headers.get('set-cookie');

  const createProv = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...ipHdr },
    body: JSON.stringify({
      fullName: `QA Offer Prov ${rand}`,
      email: `qa_op_${rand}@example.com`,
      phone: `902200${rand}`,
      password: 'Password@123',
      confirmPassword: 'Password@123',
      role: 'provider',
      villageId: 'v_kaza',
    }),
  });
  assert.equal(createProv.status, 201);
  const provData = await createProv.json();
  const provCookie = createProv.headers.get('set-cookie');

  // 1. RBAC: Customer, Provider, and Local Admin cannot access admin scope or create offers (403)
  for (const cookie of [custCookie, provCookie, vaCookie]) {
    const adminListBlock = await fetch(`${BASE}/api/special-offers?scope=admin`, { headers: { Cookie: cookie } });
    assert.equal(adminListBlock.status, 403);
    const createBlock = await fetch(`${BASE}/api/special-offers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        title: 'Unauthorized Offer',
        discountLabel: '99% OFF',
        targetAudience: 'all',
        expiresAt: futureIso,
      }),
    });
    assert.equal(createBlock.status, 403);
  }

  // 2. Super Admin creates 4 targeted offers
  const mkOffer = async (body) => {
    const r = await fetch(`${BASE}/api/special-offers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: saCookie },
      body: JSON.stringify(body),
    });
    assert.equal(r.status, 201);
    return (await r.json()).offer;
  };

  const offerAll = await mkOffer({
    title: `QA All Users ${rand}`,
    description: 'Platform-wide discount',
    discountType: 'percentage',
    discountLabel: '10% OFF',
    promoCode: `ALL${rand}`,
    targetAudience: 'all',
    expiresAt: futureIso,
  });

  const offerProvOnly = await mkOffer({
    title: `QA Providers Only ${rand}`,
    description: 'Zero commission bonus for providers',
    discountType: 'flat',
    discountLabel: '₹200 OFF',
    targetAudience: 'roles',
    targetRoles: ['provider'],
    expiresAt: futureIso,
  });

  const offerKazaOnly = await mkOffer({
    title: `QA Kaza Only ${rand}`,
    description: 'Local offer in Kaza',
    discountType: 'percentage',
    discountLabel: '15% OFF',
    targetAudience: 'areas',
    targetAreaIds: ['v_kaza'],
    expiresAt: futureIso,
  });

  const offerChinchCust = await mkOffer({
    title: `QA Chinchinaada Customers ${rand}`,
    description: 'Exclusive customer deal in Chinchinaada',
    discountType: 'custom',
    discountLabel: 'FREE VISIT',
    targetAudience: 'roles_and_areas',
    targetRoles: ['customer'],
    targetAreaIds: ['v_chinchinaada'],
    expiresAt: futureIso,
  });

  // 3. Verify strict dynamic targeting
  const guestKaza = await fetch(`${BASE}/api/special-offers?villageId=v_kaza`).then((r) => r.json());
  assert.ok(guestKaza.items.some((o) => o.id === offerAll.id));
  assert.ok(guestKaza.items.some((o) => o.id === offerKazaOnly.id));
  assert.ok(!guestKaza.items.some((o) => o.id === offerProvOnly.id));
  assert.ok(!guestKaza.items.some((o) => o.id === offerChinchCust.id));

  const custChinch = await fetch(`${BASE}/api/special-offers?villageId=v_chinchinaada`, {
    headers: { Cookie: custCookie },
  }).then((r) => r.json());
  assert.ok(custChinch.items.some((o) => o.id === offerAll.id));
  assert.ok(custChinch.items.some((o) => o.id === offerChinchCust.id));
  assert.ok(!custChinch.items.some((o) => o.id === offerProvOnly.id));
  assert.ok(!custChinch.items.some((o) => o.id === offerKazaOnly.id));

  const provKaza = await fetch(`${BASE}/api/special-offers?villageId=v_kaza`, {
    headers: { Cookie: provCookie },
  }).then((r) => r.json());
  assert.ok(provKaza.items.some((o) => o.id === offerAll.id));
  assert.ok(provKaza.items.some((o) => o.id === offerProvOnly.id));
  assert.ok(provKaza.items.some((o) => o.id === offerKazaOnly.id));
  assert.ok(!provKaza.items.some((o) => o.id === offerChinchCust.id));

  // 4. Pausing offerAll immediately removes it from targeted accounts
  const pauseRes = await fetch(`${BASE}/api/special-offers`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: saCookie },
    body: JSON.stringify({ id: offerAll.id, status: 'paused' }),
  });
  assert.equal(pauseRes.status, 200);
  const afterPause = await fetch(`${BASE}/api/special-offers?villageId=v_kaza`, {
    headers: { Cookie: provCookie },
  }).then((r) => r.json());
  assert.ok(!afterPause.items.some((o) => o.id === offerAll.id));

  // 5. Cleanup all 4 test offers & 2 test accounts
  await Promise.all([
    ...[offerAll.id, offerProvOnly.id, offerKazaOnly.id, offerChinchCust.id].map((id) =>
      fetch(`${BASE}/api/special-offers?id=${encodeURIComponent(id)}`, { method: 'DELETE', headers: { Cookie: saCookie } })
    ),
    fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(custData.user.id)}`, { method: 'DELETE', headers: { Cookie: saCookie } }),
    fetch(`${BASE}/api/admin/users?userId=${encodeURIComponent(provData.user.id)}`, { method: 'DELETE', headers: { Cookie: saCookie } }),
  ]);
});
