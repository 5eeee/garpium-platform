import Link from "next/link";
import { BrandLogo } from "@/components/marketing/brand-logo";
import { getClientUrl } from "@/lib/apps";
import type { MenuLink } from "@/lib/site-data";

type FooterProps = {
  menuLinks: MenuLink[];
  contactEmail?: string | null;
  contactPhone?: string | null;
  contactTelegram?: string | null;
  contactAddress?: string | null;
};

const legalLinks = [
  { href: "/privacy", label: "Политика конфиденциальности" },
  { href: "/terms", label: "Условия использования" },
  { href: "/consent", label: "Согласие на обработку данных" },
  { href: "/cookies", label: "Политика cookies" },
];

export function Footer({
  menuLinks,
  contactEmail,
  contactPhone,
  contactTelegram,
  contactAddress,
}: FooterProps) {
  const year = new Date().getFullYear();
  const clientUrl = getClientUrl();

  return (
    <footer className="container-garpium pb-8 pt-4">
      <div className="rounded-section border border-border bg-card p-6 md:p-10">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-4 lg:col-span-4">
            <BrandLogo />
            <p className="max-w-sm text-small-fluid leading-6 text-muted-foreground">
              Студия разработки премиальных сайтов, CMS/CRM и веб-сервисов.
              Проектируем, разрабатываем и сопровождаем цифровые продукты под
              задачи бизнеса.
            </p>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-foreground">
              Разделы
            </h2>
            <ul className="mt-4 space-y-2.5">
              {menuLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-small-fluid text-muted-foreground transition hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/#calculator"
                  className="text-small-fluid text-muted-foreground transition hover:text-foreground"
                >
                  Калькулятор
                </Link>
              </li>
              {clientUrl ? (
                <li>
                  <a
                    href={clientUrl}
                    className="text-small-fluid text-muted-foreground transition hover:text-foreground"
                  >
                    Личный кабинет
                  </a>
                </li>
              ) : (
                <li>
                  <Link
                    href="/cabinet/login"
                    className="text-small-fluid text-muted-foreground transition hover:text-foreground"
                  >
                    Личный кабинет
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-foreground">
              Документы
            </h2>
            <ul className="mt-4 space-y-2.5">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-small-fluid text-muted-foreground transition hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-foreground">
              Контакты
            </h2>
            <ul className="mt-4 space-y-2.5 text-small-fluid text-muted-foreground">
              <li>
                <a
                  href={`mailto:${contactEmail ?? "hello@garpium.ru"}`}
                  className="transition hover:text-foreground"
                >
                  {contactEmail ?? "hello@garpium.ru"}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${(contactPhone ?? "+79000000000").replace(/\D/g, "")}`}
                  className="transition hover:text-foreground"
                >
                  {contactPhone ?? "+7 (900) 000-00-00"}
                </a>
              </li>
              <li>Telegram: {contactTelegram ?? "@garpium"}</li>
              <li>{contactAddress ?? "Россия, удалённо"}</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>© {year} GARPIUM. Все права защищены.</p>
          <p className="md:text-right">
            Используя сайт, вы соглашаетесь с{" "}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">
              политикой конфиденциальности
            </Link>{" "}
            и{" "}
            <Link href="/terms" className="underline underline-offset-2 hover:text-foreground">
              условиями использования
            </Link>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
