import Link from "next/link";
import { getMarketingUrl, getRequestAppZone } from "@/lib/apps";

export default async function CabinetLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const zone = await getRequestAppZone();
  const marketingUrl = getMarketingUrl();
  const homeHref = zone === "client" ? "/" : "/cabinet";

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container-garpium flex items-center justify-between gap-4 py-4">
          <div>
            <Link href={homeHref} className="text-title font-black">
              GARPIUM Cabinet
            </Link>
            <p className="mt-1 text-xs text-muted-foreground">
              Личный кабинет клиента
            </p>
          </div>
          <a
            href={marketingUrl}
            className="rounded-button border border-border px-4 py-2 text-sm text-muted-foreground transition hover:text-foreground"
          >
            На сайт
          </a>
        </div>
      </header>
      {children}
    </div>
  );
}
