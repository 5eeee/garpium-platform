import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import {
  getAdminUrl,
  getClientUrl,
  getMarketingUrl,
} from "@/lib/apps";

export const metadata: Metadata = {
  title: "CorpGarpium",
  robots: { index: false, follow: false },
};

export default function CorpPage() {
  const marketingUrl = getMarketingUrl();
  const adminUrl = getAdminUrl();
  const clientUrl = getClientUrl();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-2xl">
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-accent">
          CorpGarpium
        </p>
        <h1 className="mt-4 text-heading font-black">
          Внутренняя платформа команды
        </h1>
        <p className="mt-4 text-muted-foreground leading-7">
          Здесь будет CorpGarpium — внутренний продукт GARPIUM для учёта задач,
          проектов и процессов команды по типу YouGile. Сейчас платформа в
          разработке.
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link
            href={marketingUrl}
            className="rounded-button border border-border px-5 py-3 text-center text-sm font-semibold transition hover:border-accent"
          >
            Сайт GARPIUM
          </Link>
          {adminUrl ? (
            <a
              href={adminUrl}
              className="rounded-button border border-border px-5 py-3 text-center text-sm font-semibold transition hover:border-accent"
            >
              CMS / CRM
            </a>
          ) : null}
          {clientUrl ? (
            <a
              href={clientUrl}
              className="rounded-button border border-border px-5 py-3 text-center text-sm font-semibold transition hover:border-accent"
            >
              Личный кабинет клиента
            </a>
          ) : null}
        </div>

        <p className="mt-8 text-xs text-muted-foreground">
          Доступ к CorpGarpium будет только для сотрудников GARPIUM.
        </p>
      </Card>
    </main>
  );
}
