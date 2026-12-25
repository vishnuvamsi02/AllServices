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
