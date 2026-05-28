"use server";

import { ProjectStage } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirectAdminForbidden } from "@/lib/admin-access";
import { auth, canManageLeads } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";

export async function updateProjectProgressAction(
  projectId: string,
  formData: FormData,
) {
  const session = await auth();
  if (!session?.user || !canManageLeads(session.user.role)) {
    return await redirectAdminForbidden();
  }

  const before = await prisma.project.findUniqueOrThrow({
    where: { id: projectId },
  });
  const data = {
    stage: String(formData.get("stage") ?? before.stage) as ProjectStage,
    progress: Number(formData.get("progress") ?? before.progress),
  };
  const after = await prisma.project.update({
    where: { id: projectId },
    data,
  });

  await prisma.projectEvent.create({
    data: {
      projectId,
      type: "project.progress_updated",
      payload: data,
      createdByUserId: session.user.id,
    },
  });

  await writeAuditLog({
    actorUserId: session.user.id,
    action: "project.progress_updated",
    entityType: "Project",
    entityId: projectId,
    before: { stage: before.stage, progress: before.progress },
    after: { stage: after.stage, progress: after.progress },
  });

  revalidatePath("/admin/projects");
  revalidatePath("/cabinet");
}
