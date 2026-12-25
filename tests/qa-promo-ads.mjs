import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:3000';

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
  return { status: res.status, json, cookie: extractCookie(res) };
}

test('Centralized Admin Advertisement Management: RBAC, DB persistence, expiry, area isolation & cleanup', async () => {
  // 1. Unauthenticated blocked (401)
  const unauthPost = await api('/api/promo-ads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ titleEn: 'Hack', subtitleEn: 'Hack', phone: '9848000000' }),
  });
  assert.equal(unauthPost.status, 401);

  const unauthManage = await api('/api/promo-ads?manage=true');
  assert.equal(unauthManage.status, 401);

  // 2. Super Admin login
  const sAdmin = await api('/api/auth/admin-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      adminRole: 'super_admin',
      phoneOrEmail: process.env.ADMIN_SUPER_EMAIL || 'vishnu@atozservices.in',
      passkeyOrPin: process.env.ADMIN_SUPER_PASSWORD || 'A2ZMaster#AP2026',
      totpToken: process.env.ADMIN_SUPER_TOTP_STATIC || '849201',
    }),
  });
  assert.equal(sAdmin.status, 200);
  const sHeaders = { 'Content-Type': 'application/json', Cookie: sAdmin.cookie };

  // 3. Super Admin creates global active ad
  const createSuperAd = await api('/api/promo-ads', {
    method: 'POST',
    headers: sHeaders,
    body: JSON.stringify({
      adType: 'poster',
      tagEn: 'QA GLOBAL',
      titleEn: 'QA Global Monsoon Service Camp',
      subtitleEn: 'Free vehicle inspection across all hubs',
      locationEn: 'All Hubs',
      phone: '9848000000',
      posterImageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600',
      externalLink: 'https://atozservices.in/offers',
      isActive: true,
      targetRoles: ['guest', 'customer', 'provider', 'business'],
      targetVillageIds: ['all'],
    }),
  });
  assert.equal(createSuperAd.status, 201);
  const superAdId = createSuperAd.json.ad.id;

  // Verify visible in public feed
  const pubFeed1 = await api('/api/promo-ads?villageId=v_chinchinaada');
  assert.equal(pubFeed1.status, 200);
  assert.ok(pubFeed1.json.items.some((a) => a.id === superAdId));

  // 4. Super Admin edits title -> reflected in public feed
  const editSuper = await api('/api/promo-ads', {
    method: 'PATCH',
    headers: sHeaders,
    body: JSON.stringify({ id: superAdId, titleEn: 'QA Updated Monsoon Service Camp' }),
  });
  assert.equal(editSuper.status, 200);
  const pubFeed2 = await api('/api/promo-ads?villageId=v_chinchinaada');
  assert.equal(pubFeed2.json.items.find((a) => a.id === superAdId)?.titleEn, 'QA Updated Monsoon Service Camp');

  // 5. Super Admin deactivates -> disappears from public feed
  const deact = await api('/api/promo-ads', {
    method: 'PATCH',
    headers: sHeaders,
    body: JSON.stringify({ id: superAdId, isActive: false }),
  });
  assert.equal(deact.status, 200);
  const pubFeed3 = await api('/api/promo-ads?villageId=v_chinchinaada');
  assert.ok(!pubFeed3.json.items.some((a) => a.id === superAdId));

  // 6. Expired ad is excluded from public feed
  const expiredCreate = await api('/api/promo-ads', {
    method: 'POST',
    headers: sHeaders,
    body: JSON.stringify({
      adType: 'offer',
      tagEn: 'EXPIRED',
      titleEn: 'QA Expired Campaign',
      subtitleEn: 'Should not appear',
      locationEn: 'All Hubs',
      phone: '9848000000',
      endDate: '2020-01-01T00:00:00.000Z',
      isActive: true,
    }),
  });
  assert.equal(expiredCreate.status, 201);
  const expiredId = expiredCreate.json.ad.id;
  const pubFeed4 = await api('/api/promo-ads');
  assert.ok(!pubFeed4.json.items.some((a) => a.id === expiredId));

  // 7. Local Admin login (Kaza) -> creates area-locked ad + cannot edit Super Admin's ad (403)
  const vAdmin = await api('/api/auth/admin-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      adminRole: 'village_admin',
      villageId: 'v_kaza',
      phoneOrEmail: 'admin@kaza',
      passkeyOrPin: process.env.ADMIN_LOCAL_PASSCODE || 'panchayat#2026',
    }),
  });
  assert.equal(vAdmin.status, 200);
  const vHeaders = { 'Content-Type': 'application/json', Cookie: vAdmin.cookie };

  const localCreate = await api('/api/promo-ads', {
    method: 'POST',
    headers: vHeaders,
    body: JSON.stringify({
      adType: 'poster',
      tagEn: 'KAZA LOCAL',
      titleEn: 'QA Kaza Special Offer',
      subtitleEn: 'Only for Kaza residents',
      locationEn: 'Kaza',
      phone: '9848000000',
      isActive: true,
      targetVillageIds: ['all'], // backend must lock this to v_kaza!
    }),
  });
  assert.equal(localCreate.status, 201);
  const localAdId = localCreate.json.ad.id;
  assert.deepEqual(localCreate.json.ad.targetVillageIds, ['v_kaza']);

  const kazaFeed = await api('/api/promo-ads?villageId=v_kaza');
  assert.ok(kazaFeed.json.items.some((a) => a.id === localAdId));

  const otherFeed = await api('/api/promo-ads?villageId=v_chinchinaada');
  assert.ok(!otherFeed.json.items.some((a) => a.id === localAdId));

  // Local Admin blocked from modifying Super Admin ad (403)
  const localForbiddenEdit = await api('/api/promo-ads', {
    method: 'PATCH',
    headers: vHeaders,
    body: JSON.stringify({ id: superAdId, titleEn: 'Hijacked' }),
  });
  assert.equal(localForbiddenEdit.status, 403);

  // 8. Cleanup all QA test ads
  assert.equal((await api(`/api/promo-ads?id=${localAdId}`, { method: 'DELETE', headers: vHeaders })).status, 200);
  assert.equal((await api(`/api/promo-ads?id=${superAdId}`, { method: 'DELETE', headers: sHeaders })).status, 200);
  assert.equal((await api(`/api/promo-ads?id=${expiredId}`, { method: 'DELETE', headers: sHeaders })).status, 200);
});
