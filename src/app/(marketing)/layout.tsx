import { Footer } from "@/components/marketing/footer";
import { Header } from "@/components/marketing/header";
import { getMenuLinks, getSiteSettings } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let settings: Awaited<ReturnType<typeof getSiteSettings>> = null;

  try {
    settings = await getSiteSettings();
  } catch (error) {
    console.error("[marketing-layout] getSiteSettings failed", error);
  }

  const menuLinks = getMenuLinks(settings);

  return (
    <>
      <Header menuLinks={menuLinks} />
      {children}
      <Footer
        menuLinks={menuLinks}
        contactEmail={settings?.contactEmail}
        contactPhone={settings?.contactPhone}
        contactTelegram={settings?.contactTelegram}
        contactAddress={settings?.contactAddress}
      />
    </>
  );
}
