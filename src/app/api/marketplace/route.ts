import { NextResponse } from 'next/server';
import { getServerSessionUser } from '@/lib/auth/session';
import { queryMarketplaceSnapshot, queryProviders } from '@/lib/db/repository';
import { getEligibleOwnerIds } from '@/lib/db/memberships';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get('mode');
  const requestedIncludeAll = searchParams.get('includeAll') === 'true';
  const sessionUser = await getServerSessionUser();
  const isAdmin =
    sessionUser?.role === 'super_admin' || sessionUser?.role === 'village_admin';
  const includeAll = requestedIncludeAll && isAdmin;

  const [eligibleProviders, eligibleBusinesses, eligiblePropertyOwners] = await Promise.all([
    getEligibleOwnerIds('provider'),
    getEligibleOwnerIds('business'),
    getEligibleOwnerIds('property_owner'),
  ]);

  const filterProvider = (id: string) => includeAll || eligibleProviders.has(id);
  const filterBusiness = (id: string) => includeAll || eligibleBusinesses.has(id);
  const filterProperty = (ownerId?: string) =>
    includeAll || eligiblePropertyOwners.has(ownerId || 'prop_owner_1');

  if (mode === 'providers') {
    const result = await queryProviders({
      villageId: searchParams.get('villageId') || undefined,
      category: searchParams.get('category') || undefined,
      q: searchParams.get('q') || undefined,
      minRating: Number(searchParams.get('minRating') || 0),
      verifiedOnly: searchParams.get('verified') === 'true',
      sort: (searchParams.get('sort') as 'rating' | 'experience' | 'reviews') || 'rating',
      page: Number(searchParams.get('page') || 1),
      limit: Number(searchParams.get('limit') || 20),
    });
    const eligibleItems = result.items.filter((p) => filterProvider(p.id));
    return NextResponse.json({
      ...result,
      items: eligibleItems,
      total: eligibleItems.length,
    });
  }

  const snapshot = await queryMarketplaceSnapshot();
  return NextResponse.json({
    ...snapshot,
    providers: snapshot.providers.filter((p) => filterProvider(p.id)),
    businesses: snapshot.businesses.filter((b) => filterBusiness(b.id)),
    properties: snapshot.properties.filter((pr) => filterProperty(pr.ownerId)),
  });
}
