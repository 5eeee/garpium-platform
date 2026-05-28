export function getCarouselDotIndices(
  total: number,
  active: number,
  maxDots = 3,
): number[] {
  if (total <= 0) return [];
  if (total <= maxDots) {
    return Array.from({ length: total }, (_, index) => index);
  }
  if (active <= 0) return [0, 1, 2];
  if (active >= total - 1) return [total - 3, total - 2, total - 1];
  return [active - 1, active, active + 1];
}
