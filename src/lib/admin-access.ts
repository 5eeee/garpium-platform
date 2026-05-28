import { redirect } from "next/navigation";
import { adminForbiddenPath, getRequestAppZone } from "@/lib/apps";
import { auth, canAccessAdmin } from "@/lib/auth";

export async function redirectAdminForbidden(): Promise<never> {
  const zone = await getRequestAppZone();
  redirect(adminForbiddenPath(zone));
}

export async function requireAdminAccess() {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) {
    return await redirectAdminForbidden();
  }
  return session;
}
