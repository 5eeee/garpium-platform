/** Viewport breakpoints (min-width, CSS px). See docs/ru/tech/viewports.md */
export const VIEWPORTS = {
  /** ≤799 — мобильный стек hero */
  mobileStackMax: 799,
  /** ≤425 — iPhone SE, iPhone 14 (390), узкие Android */
  mobileMax: 425,
  /** 426+ — широкие телефоны, phablet */
  phablet: 426,
  /** 768+ — iPad portrait, малые планшеты */
  tablet: 768,
  /** 1024+ — iPad landscape, ноуты */
  laptop: 1024,
  /** 1280+ — стандартный ноут / монитор */
  desktop: 1280,
  /** 1440+ — MacBook Pro, WQHD effective */
  wide: 1440,
  /** 1920+ — Full HD, 4K @ 200% */
  fhd: 1920,
  /** 2560+ — QHD / 4K @ 150% */
  uhd: 2560,
} as const;

export function mediaMaxWidth(px: number) {
  return `(max-width: ${px}px)`;
}
