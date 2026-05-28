import { redirect } from "next/navigation";
import { cabinetLogoutAction } from "@/app/cabinet/actions";
import { Card } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { cabinetLoginPath, getRequestAppZone } from "@/lib/apps";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CabinetPage() {
  const zone = await getRequestAppZone();
  const session = await auth();
  if (!session?.user) redirect(cabinetLoginPath(zone));

  const client = await prisma.client.findUnique({
    where: { userId: session.user.id },
    include: {
      user: true,
      projects: {
        include: { documents: true, events: { orderBy: { createdAt: "desc" } } },
      },
      documents: true,
    },
  });

  if (!client) redirect("/unauthorized");

  return (
    <section className="container-garpium py-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.3em] text-accent">
              Cabinet
            </p>
            <h1 className="mt-3 text-heading font-black">
              Личный кабинет
            </h1>
            <p className="mt-3 text-muted-foreground">
              {client.companyName ?? client.user.name ?? client.user.email}
            </p>
          </div>
          <form action={cabinetLogoutAction}>
            <button className="rounded-button border border-border px-4 py-2 text-sm">
              Выйти
            </button>
          </form>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {client.projects.map((project) => (
              <Card key={project.id}>
                <h2 className="text-title font-black">{project.title}</h2>
                <p className="mt-3 text-muted-foreground">{project.description}</p>
                <div className="mt-6 h-3 overflow-hidden rounded-button bg-white/10">
                  <div
                    className="h-full rounded-button bg-accent"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {project.progress}% · {project.stage}
                </p>
                <div className="mt-6">
                  <h3 className="font-bold">Документы проекта</h3>
                  <div className="mt-3 space-y-2">
                    {project.documents.map((document) => (
                      <a
                        key={document.id}
                        href={document.fileUrl}
                        className="block rounded-input border border-border px-4 py-3 text-sm text-accent"
                      >
                        {document.title}
                      </a>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <Card className="h-fit">
            <h2 className="text-title font-black">Профиль</h2>
            <div className="mt-4 space-y-2 text-sm text-muted-foreground">
              <p>Email: {client.user.email}</p>
              <p>Телефон: {client.user.phone ?? "-"}</p>
              <p>Telegram: {client.user.telegram ?? "-"}</p>
              <p>Документы: {client.documents.length}</p>
            </div>
          </Card>
        </div>
      </section>
  );
}
