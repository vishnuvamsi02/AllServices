import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/auth/session';
import { stripClientAuditFields } from '@/lib/db/audit';
import {
  adminModeratePaidAd,
  getPaidAdsMonitoringSummary,
  listAdminPaidAds,
  listPaidAdLeadsForAdmin,
} from '@/lib/db/paidAds';
import { sanitizeText } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

const moderateSchema = z.object({
  adId: z.string().trim().min(2).max(120),
  action: z.enum(['approve', 'reject', 'activate', 'deactivate']),
  reason: z.string().trim().max(400).optional(),
});

export async function GET(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const ads = await listAdminPaidAds(auth.user, {
    role: searchParams.get('role') || undefined,
    status: searchParams.get('status') || undefined,
    paymentStatus: searchParams.get('paymentStatus') || undefined,
    dateRange: (searchParams.get('dateRange') as any) || 'all',
    fromDate: searchParams.get('fromDate') || undefined,
    toDate: searchParams.get('toDate') || undefined,
  });

  const summary = getPaidAdsMonitoringSummary(ads);
  const leads = await listPaidAdLeadsForAdmin(auth.user);

  if (searchParams.get('format') === 'csv') {
    const headers = [
      'Ad ID',
      'Title',
      'Category',
      'Advertiser Name',
      'Role',
      'Location',
      'Fee INR',
      'Payment Status',
      'Ad Status',
      'Impressions',
      'Clicks',
      'Leads',
      'Start Date',
      'Expiry Date',
    ];
    const rows = ads.map((a) =>
      [
        a.id,
        `"${a.title.replace(/"/g, '""')}"`,
        `"${a.category.replace(/"/g, '""')}"`,
        `"${a.advertiserName.replace(/"/g, '""')}"`,
        a.advertiserRole,
        `"${a.cityTown}, ${a.district}"`,
        a.feeInr,
        a.paymentStatus,
        a.advertisementStatus,
        a.impressions,
        a.clicks,
        a.enquiriesCount,
        a.startDate || '',
        a.expiryDate || '',
      ].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="paid-ads-report.csv"',
      },
    });
  }

  return NextResponse.json({
    items: ads,
    summary,
    leadsCount: leads.length,
    total: ads.length,
  });
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = stripClientAuditFields(await request.json());
    const parsed = moderateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid moderation request' },
        { status: 400 }
      );
    }

    const result = await adminModeratePaidAd({
      actor: auth.user,
      adId: parsed.data.adId,
      action: parsed.data.action,
      reason: parsed.data.reason ? sanitizeText(parsed.data.reason, 400) : undefined,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json({ success: true, ad: result.ad });
  } catch {
    return NextResponse.json({ error: 'Unable to moderate advertisement.' }, { status: 500 });
  }
}
