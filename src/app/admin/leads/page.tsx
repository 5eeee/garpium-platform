import type { LeadStatus, Prisma } from "@prisma/client";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";
import { LeadStatusForm } from "@/components/admin/lead-status-form";
import { redirectAdminForbidden } from "@/lib/admin-access";
import { auth, canManageLeads } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const statusOptions: { value: LeadStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "Все" },
  { value: "NEW", label: "Новые" },
  { value: "IN_PROGRESS", label: "В работе" },
  { value: "WAITING_REPLY", label: "Ожидают ответа" },
  { value: "DONE", label: "Завершены" },
  { value: "ARCHIVED", label: "Архив" },
];

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  status?: string;
  q?: string;
}>;

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await auth();
  if (!session?.user || !canManageLeads(session.user.role)) {
    return await redirectAdminForbidden();
  }

  const params = await searchParams;
  const selectedStatus = statusOptions.some((item) => item.value === params.status)
    ? params.status
    : "ALL";
  const q = params.q?.trim();

  const where: Prisma.LeadWhereInput = {
    ...(selectedStatus && selectedStatus !== "ALL"
      ? { status: selectedStatus as LeadStatus }
      : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { phone: { contains: q, mode: "insensitive" } },
            { telegram: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const leads = await prisma.lead.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <main>
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-accent">
          CRM
        </p>
        <h1 className="mt-3 text-heading font-black">Заявки</h1>
      </div>

      <Card className="mt-8">
        <form method="get" className="grid gap-3 md:grid-cols-[220px_1fr_auto]">
          <select
            name="status"
            defaultValue={selectedStatus}
            className="rounded-input border border-border bg-background px-4 py-3 outline-none focus:border-accent"
          >
            {statusOptions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <input
            name="q"
            defaultValue={q}
            placeholder="Поиск по имени, email, телефону, Telegram"
            className="rounded-input border border-border bg-background px-4 py-3 outline-none focus:border-accent"
          />
          <button className="rounded-button bg-accent px-6 py-3 font-semibold text-accent-foreground">
            Фильтровать
          </button>
        </form>
      </Card>

      <div className="mt-6 space-y-4">
        {leads.length === 0 ? (
          <EmptyState
            title="Нет заявок"
            description="Новые обращения появятся здесь после отправки формы на сайте."
          />
        ) : (
          leads.map((lead) => (
            <Card
              key={lead.id}
              className="grid gap-6 lg:grid-cols-[1fr_320px]"
            >
              <div>
                <div className="flex flex-col justify-between gap-2 md:flex-row">
                  <div>
                    <h2 className="text-title font-black">
                      {lead.name ?? "Без имени"}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {lead.createdAt.toLocaleString("ru-RU")} · {lead.source}
                    </p>
                  </div>
                  <span className="h-fit w-fit rounded-button border border-border px-3 py-1 text-xs text-accent">
                    {lead.status}
                  </span>
                </div>
                <div className="mt-5 grid gap-2 text-sm text-muted-foreground md:grid-cols-2">
                  <p>Email: {lead.email ?? "-"}</p>
                  <p>Телефон: {lead.phone ?? "-"}</p>
                  <p>Telegram: {lead.telegram ?? "-"}</p>
                  <p>ID: {lead.id}</p>
                </div>
                {lead.description ? (
                  <p className="mt-5 leading-7 text-muted-foreground">
                    {lead.description}
                  </p>
                ) : null}
              </div>
              <LeadStatusForm
                leadId={lead.id}
                status={lead.status}
                managerComment={lead.managerComment}
              />
            </Card>
          ))
        )}
      </div>
    </main>
  );
}
