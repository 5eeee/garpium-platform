import Link from "next/link";
import { Card } from "@/components/ui/card";
import { adminPath, getRequestAppZone } from "@/lib/apps";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminClientsPage() {
  const zone = await getRequestAppZone();
  const clients = await prisma.client.findMany({
    include: { user: true, projects: true, documents: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main>
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-accent">
          CRM
        </p>
        <h1 className="mt-3 text-heading font-black">Клиенты</h1>
      </div>
      <div className="mt-8 grid gap-4">
        {clients.map((client) => (
          <Card key={client.id}>
            <div className="flex flex-col justify-between gap-4 md:flex-row">
              <div>
                <h2 className="text-title font-black">
                  {client.companyName ?? client.user.name ?? client.user.email}
                </h2>
                <p className="mt-2 text-muted-foreground">{client.user.email}</p>
                <p className="text-muted-foreground">{client.user.phone ?? "Телефон не указан"}</p>
              </div>
              <div className="text-sm text-muted-foreground">
                <p>Проекты: {client.projects.length}</p>
                <p>Документы: {client.documents.length}</p>
              </div>
            </div>
            {client.notes ? (
              <p className="mt-5 text-muted-foreground">{client.notes}</p>
            ) : null}
            <Link
              href={adminPath("/admin/projects", zone)}
              className="mt-6 inline-flex rounded-button border border-border px-4 py-2 text-sm font-semibold text-accent"
            >
              Открыть проекты
            </Link>
          </Card>
        ))}
      </div>
    </main>
  );
}
