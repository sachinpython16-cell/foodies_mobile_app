import { Review, Stall } from "../types";

export interface RatingDistribution {
  average: number;
  count: number;
  counts: { 5: number; 4: number; 3: number; 2: number; 1: number };
  topTags: string[];
  positiveHighlights: Review[];
}

export function getVisibleReviews(stall: Stall, dishId?: string): Review[] {
  const all = (stall.reviews || []).filter((r) => !r.isHidden);
  if (!dishId) return all;
  return all.filter((r) => r.dishId === dishId);
}

export function getDishRatingStats(
  stall: Stall,
  dishId: string
): { average: number | null; count: number; latestComment: string | null; latestAuthor: string | null } {
  const matched = getVisibleReviews(stall, dishId);
  if (matched.length === 0) {
    return { average: null, count: 0, latestComment: null, latestAuthor: null };
  }
  const sum = matched.reduce((acc, r) => acc + r.rating, 0);
  const avg = Number((sum / matched.length).toFixed(1));
  return {
    average: avg,
    count: matched.length,
    latestComment: matched[0]?.comment ?? null,
    latestAuthor: matched[0]?.userName ?? null,
  };
}

export function computeRatingSummary(reviews: Review[], fallbackRating?: number): RatingDistribution {
  const visible = reviews.filter((r) => !r.isHidden);
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  const tagMap = new Map<string, number>();

  for (const r of visible) {
    const rounded = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
    counts[rounded] += 1;
    (r.tags || []).forEach((t) => {
      tagMap.set(t, (tagMap.get(t) || 0) + 1);
    });
  }

  const count = visible.length;
  const average =
    count > 0
      ? Number((visible.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1))
      : fallbackRating ?? 0;

  const topTags = Array.from(tagMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([tag]) => tag);

  const positiveHighlights = visible.filter((r) => r.rating >= 4).slice(0, 3);

  return {
    average,
    count,
    counts,
    topTags,
    positiveHighlights,
  };
}
