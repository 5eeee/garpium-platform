import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  const logs = await prisma.auditLog.findMany({
    include: { actor: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <main>
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-accent">
          Security
        </p>
        <h1 className="mt-3 text-heading font-black">Аудит-лог</h1>
      </div>
      <div className="mt-8 space-y-4">
        {logs.length === 0 ? (
          <EmptyState
            title="Аудит пока пуст"
            description="Действия администраторов и системные события появятся здесь."
          />
        ) : (
          logs.map((log) => (
            <Card key={log.id}>
              <div className="flex flex-col justify-between gap-3 md:flex-row">
                <div>
                  <p className="font-bold">{log.action}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {log.entityType} · {log.entityId}
                  </p>
                </div>
                <p className="text-sm text-muted-foreground">
                  {log.createdAt.toLocaleString("ru-RU")}
                </p>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Actor: {log.actor?.email ?? "system"}
              </p>
              <details className="mt-4 text-sm">
                <summary className="cursor-pointer text-accent">
                  Before / After
                </summary>
                <pre className="mt-3 overflow-auto rounded-input bg-background p-4 text-xs text-muted-foreground">
                  {JSON.stringify(
                    { before: log.before, after: log.after },
                    null,
                    2,
                  )}
                </pre>
              </details>
            </Card>
          ))
        )}
      </div>
    </main>
  );
}
