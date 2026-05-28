import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDocumentsPage() {
  const documents = await prisma.document.findMany({
    include: {
      client: { include: { user: true } },
      project: true,
      createdBy: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main>
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-accent">
          Documents
        </p>
        <h1 className="mt-3 text-heading font-black">Документы</h1>
        <p className="mt-4 max-w-3xl text-muted-foreground">
          MVP хранит метаданные документов и ссылки. Полная загрузка файлов и
          журнал скачиваний остаются следующим шагом hardening.
        </p>
      </div>
      <div className="mt-8 space-y-4">
        {documents.map((document) => (
          <Card key={document.id}>
            <div className="flex flex-col justify-between gap-4 md:flex-row">
              <div>
                <h2 className="text-title font-black">{document.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {document.project.title} ·{" "}
                  {document.client.companyName ?? document.client.user.email}
                </p>
              </div>
              <a
                href={document.fileUrl}
                className="h-fit rounded-button bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground"
              >
                Открыть
              </a>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              {document.mimeType}; {document.size} bytes; added by{" "}
              {document.createdBy?.email ?? "system"}
            </p>
          </Card>
        ))}
      </div>
    </main>
  );
}
