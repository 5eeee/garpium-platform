"use server";

import { signIn, signOut } from "@/lib/auth";
import {
  adminHomePath,
  adminLoginPath,
  getRequestAppZone,
} from "@/lib/apps";

export async function loginAction(formData: FormData) {
  const zone = await getRequestAppZone();
  await signIn("credentials", {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    redirectTo: adminHomePath(zone),
  });
}

export async function logoutAction() {
  const zone = await getRequestAppZone();
  await signOut({ redirectTo: adminLoginPath(zone) });
}
