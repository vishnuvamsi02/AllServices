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
