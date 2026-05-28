"use server";

import { revalidatePath } from "next/cache";
import { redirectAdminForbidden } from "@/lib/admin-access";
import { auth, canManageLeads } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";
import { leadStatusUpdateSchema } from "@/lib/validators/lead";

export async function updateLeadStatusAction(leadId: string, formData: FormData) {
  const session = await auth();
  if (!session?.user || !canManageLeads(session.user.role)) {
    return await redirectAdminForbidden();
  }

  const parsed = leadStatusUpdateSchema.safeParse({
    status: formData.get("status"),
    managerComment: formData.get("managerComment") ?? undefined,
  });

  if (!parsed.success) {
    throw new Error("Invalid lead status update");
  }

  const before = await prisma.lead.findUniqueOrThrow({ where: { id: leadId } });
  const after = await prisma.lead.update({
    where: { id: leadId },
    data: {
      status: parsed.data.status,
      managerComment: parsed.data.managerComment || null,
    },
  });

  await writeAuditLog({
    actorUserId: session.user.id,
    action: "lead.status_updated",
    entityType: "Lead",
    entityId: leadId,
    before: {
      status: before.status,
      managerComment: before.managerComment,
    },
    after: {
      status: after.status,
      managerComment: after.managerComment,
    },
  });

  revalidatePath("/admin/leads");
}
