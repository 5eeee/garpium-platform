import { ProjectStage } from "@prisma/client";
import { updateProjectProgressAction } from "@/app/admin/projects/actions";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const stages: ProjectStage[] = [
  "LEAD",
  "ANALYSIS",
  "PLANNING",
  "DESIGN",
  "DEVELOPMENT",
  "TESTING",
  "LAUNCH",
  "SUPPORT",
];

export default async function AdminProjectsPage() {
  const projects = await prisma.project.findMany({
    include: { client: { include: { user: true } }, documents: true, events: true },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <main>
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-accent">
          PM
        </p>
        <h1 className="mt-3 text-heading font-black">Проекты</h1>
      </div>
      <div className="mt-8 space-y-4">
        {projects.map((project) => {
          const action = updateProjectProgressAction.bind(null, project.id);
          return (
            <Card key={project.id}>
              <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                <div>
                  <h2 className="text-title font-black">{project.title}</h2>
                  <p className="mt-2 text-muted-foreground">
                    {project.client.companyName ?? project.client.user.email}
                  </p>
                  <p className="mt-4 text-muted-foreground">
                    {project.description}
                  </p>
                  <div className="mt-6 h-3 overflow-hidden rounded-button bg-white/10">
                    <div
                      className="h-full rounded-button bg-accent"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {project.progress}% · {project.stage}
                  </p>
                </div>
                <form action={action} className="space-y-3">
                  <select
                    name="stage"
                    defaultValue={project.stage}
                    className="w-full rounded-input border border-border bg-background px-3 py-2"
                  >
                    {stages.map((stage) => (
                      <option key={stage} value={stage}>
                        {stage}
                      </option>
                    ))}
                  </select>
                  <input
                    name="progress"
                    type="number"
                    min={0}
                    max={100}
                    defaultValue={project.progress}
                    className="w-full rounded-input border border-border bg-background px-3 py-2"
                  />
                  <button className="rounded-button bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground">
                    Обновить прогресс
                  </button>
                  <p className="text-sm text-muted-foreground">
                    Документы: {project.documents.length}; событий:{" "}
                    {project.events.length}
                  </p>
                </form>
              </div>
            </Card>
          );
        })}
      </div>
    </main>
  );
}
