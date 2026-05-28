import Link from "next/link";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [totalLeads, newLeads, doneLeads] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.count({ where: { status: "NEW" } }),
    prisma.lead.count({ where: { status: "DONE" } }),
  ]);

  return (
    <main>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-accent">
            Dashboard
          </p>
          <h1 className="mt-3 text-heading font-black">
            Панель управления
          </h1>
        </div>
        <Link href="/" className="text-sm font-semibold text-accent">
          Открыть сайт →
        </Link>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-muted-foreground">Всего заявок</p>
          <p className="mt-3 text-heading font-black">{totalLeads}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">Новые</p>
          <p className="mt-3 text-title font-black text-accent">{newLeads}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">Завершены</p>
          <p className="mt-3 text-heading font-black">{doneLeads}</p>
        </Card>
      </div>
    </main>
  );
}
