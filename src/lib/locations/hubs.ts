import type { Village } from '@/data/types';

/**
 * Deduplicate and validate selected Local Hub IDs while ensuring at least one valid hub remains.
 */
export function normalizeOperatingHubIds(
  ids: unknown,
  fallbackVillageId?: string,
  validVillages?: Village[]
): string[] {
  const validSet = validVillages && validVillages.length > 0 ? new Set(validVillages.map((v) => v.id)) : null;
  const result: string[] = [];

  if (Array.isArray(ids)) {
    for (const raw of ids) {
      if (typeof raw !== 'string') continue;
      const trimmed = raw.trim();
      if (!trimmed) continue;
      if (validSet && !validSet.has(trimmed)) continue;
      if (!result.includes(trimmed)) {
        result.push(trimmed);
      }
    }
  }

  if (result.length === 0 && fallbackVillageId) {
    const fb = fallbackVillageId.trim();
    if (fb && (!validSet || validSet.has(fb))) {
      result.push(fb);
    }
  }

  if (result.length === 0 && validVillages && validVillages.length > 0) {
    result.push(validVillages[0].id);
  }

  return result;
}

/**
 * Check whether a listing (provider, business, or property) operates in the selected Local Hub.
 */
export function matchesOperatingHub(
  item: { villageId: string; operatingVillageIds?: string[] },
  targetVillageId: string
): boolean {
  if (!targetVillageId || targetVillageId === 'all') return true;
  if (item.villageId === targetVillageId) return true;
  return Array.isArray(item.operatingVillageIds) && item.operatingVillageIds.includes(targetVillageId);
}
