"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/marketing/brand-logo";
import { BurgerIcon } from "@/components/marketing/burger-icon";
import { useMobileMenu } from "@/hooks/use-mobile-menu";
import { resolveCalculatorHref, resolveDiscussHref, resolveMenuHref } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { mediaMaxWidth, VIEWPORTS } from "@/lib/viewports";

const MOBILE_MENU_MQ = mediaMaxWidth(VIEWPORTS.tablet - 1);

type MenuLink = { href: string; label: string };

type HeaderProps = {
  menuLinks: MenuLink[];
};

const headerBar =
  "header-bar-grid grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 py-2 pl-3 pr-1.5 md:gap-3 md:py-2.5 md:pl-5 lg:gap-4 lg:pr-2";

export function Header({ menuLinks }: HeaderProps) {
  const [isMobileMenu, setIsMobileMenu] = useState(false);
  const pathname = usePathname();
  const calculatorHref = resolveCalculatorHref(pathname);
  const discussHref = resolveDiscussHref(pathname);
  const { open, toggle, close } = useMobileMenu();

  useEffect(() => {
    const mobileMenuMedia = window.matchMedia(MOBILE_MENU_MQ);

    const update = () => setIsMobileMenu(mobileMenuMedia.matches);

    update();
    mobileMenuMedia.addEventListener("change", update);

    return () => mobileMenuMedia.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!isMobileMenu) {
      close();
    }
  }, [isMobileMenu, close]);

  useEffect(() => {
    if (!isMobileMenu || !open) return;

    const openScrollY = window.scrollY;

    const onScroll = () => {
      if (Math.abs(window.scrollY - openScrollY) > 12) {
        close();
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isMobileMenu, open, close]);

  const scrollToSection = (href: string) => {
    if (!href.startsWith("#")) return;

    const target = document.querySelector(href);
    window.dispatchEvent(new Event("services-wheel:bypass"));
    target?.scrollIntoView({ behavior: "auto", block: "start" });
    close();
  };

  const handleDiscussClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
  ) => {
    if (pathname !== "/" || !discussHref.startsWith("#")) return;

    event.preventDefault();
    scrollToSection(discussHref);
  };

  const handleAnchorClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (pathname !== "/" || !href.startsWith("#")) return;

    event.preventDefault();
    scrollToSection(href);
  };

  return (
    <header className="sticky top-0 z-40 pt-3 lg:pt-4">
      <div className="container-garpium">
        <div className="header-shell overflow-hidden bg-card/90 backdrop-blur-md">
          <div className={headerBar}>
            <BrandLogo className="header-bar-brand min-w-0 shrink-0 [&_img]:h-6 md:[&_img]:h-7 [&_span]:text-[clamp(0.9rem,2.6vw,1.05rem)] max-[480px]:[&_span]:hidden lg:[&_span]:text-title" />

            <nav className="hidden items-center justify-center gap-2 justify-self-center tab:flex xl:gap-3">
              {menuLinks.map((link) => {
                const href = resolveMenuHref(pathname, link.href);

                return (
                  <Link
                    key={link.href}
                    href={href}
                    onClick={(event) => handleAnchorClick(event, href)}
                    className="header-nav-link whitespace-nowrap text-muted-foreground transition hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href={calculatorHref}
                onClick={(event) => handleAnchorClick(event, calculatorHref)}
                className="header-cta-link header-cta-link--sm shrink-0 whitespace-nowrap"
              >
                Калькулятор
              </Link>
            </nav>

            <div className="header-bar-actions justify-end self-stretch">
              <Link
                href={discussHref}
                onClick={handleDiscussClick}
                className="header-cta-link header-cta-link--bar header-bar-action shrink-0 !py-0"
              >
                Обсудить проект
              </Link>

              <button
                type="button"
                className="header-bar-burger header-bar-action"
                onClick={toggle}
                aria-expanded={open}
                aria-label={open ? "Закрыть меню" : "Открыть меню"}
              >
                <BurgerIcon open={open} />
              </button>
            </div>
          </div>

          {isMobileMenu ? (
            <div
              className={cn(
                "header-mobile-menu",
                open ? "header-mobile-menu--open" : "header-mobile-menu--closed",
              )}
            >
              <div className="header-mobile-menu__inner">
                <nav className="header-mobile-menu__nav flex flex-col gap-1">
                  {menuLinks.map((link) => {
                    const href = resolveMenuHref(pathname, link.href);

                    return (
                      <Link
                        key={link.href}
                        href={href}
                        className="mobile-nav-link rounded-input px-3 py-3 font-semibold text-foreground transition hover:bg-white/5"
                        onClick={(event) => handleAnchorClick(event, href)}
                      >
                        {link.label}
                      </Link>
                    );
                  })}
                  <Link
                    href={calculatorHref}
                    className="header-cta-link header-cta-link--block"
                    onClick={(event) => handleAnchorClick(event, calculatorHref)}
                  >
                    Калькулятор
                  </Link>
                </nav>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
