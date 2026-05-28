import Link from "next/link";
import { logoutAction } from "@/app/admin/actions";
import { auth } from "@/lib/auth";
import { adminPath, getRequestAppZone } from "@/lib/apps";

const navItems = [
  { path: "/admin", label: "Дашборд" },
  { path: "/admin/leads", label: "Заявки" },
  { path: "/admin/clients", label: "Клиенты" },
  { path: "/admin/projects", label: "Проекты" },
  { path: "/admin/documents", label: "Документы" },
  { path: "/admin/notifications", label: "Уведомления" },
  { path: "/admin/content", label: "Контент" },
  { path: "/admin/articles", label: "Блог/Новости" },
  { path: "/admin/calculator", label: "Калькулятор" },
  { path: "/admin/audit", label: "Аудит" },
] as const;

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  const zone = await getRequestAppZone();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="border-b border-border bg-card p-5 lg:border-b-0 lg:border-r">
          <Link href={adminPath("/admin", zone)} className="text-title font-black">
            GARPIUM CMS
          </Link>
          <p className="mt-2 text-sm text-muted-foreground">
            {session?.user?.email ?? "Вход не выполнен"}
          </p>
          <nav className="mt-8 flex flex-col gap-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={adminPath(item.path, zone)}
                className="rounded-input px-4 py-3 text-sm hover:bg-white/5"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <form action={logoutAction} className="mt-8">
            <button className="rounded-button border border-border px-4 py-2 text-sm text-muted-foreground hover:text-foreground">
              Выйти
            </button>
          </form>
        </aside>
        <section className="p-4 md:p-8">{children}</section>
      </div>
    </div>
  );
}
