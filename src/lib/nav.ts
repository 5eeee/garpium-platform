const HOME_SECTION_ANCHORS: Record<string, string> = {
  "/services": "services",
  "/cases": "cases",
  "/blog": "blog",
  "/news": "news",
  "/contacts": "contacts",
};

export function resolveMenuHref(pathname: string, href: string): string {
  if (pathname !== "/") return href;

  const anchor = HOME_SECTION_ANCHORS[href];
  if (anchor) return `#${anchor}`;

  if (href.startsWith("/#")) return href.slice(1);

  return href;
}

export function resolveCalculatorHref(pathname: string): string {
  return pathname === "/" ? "#calculator" : "/#calculator";
}

export function resolveDiscussHref(pathname: string): string {
  return pathname === "/" ? "#contacts" : "/#contacts";
}
