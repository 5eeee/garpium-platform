"use server";

import { signIn, signOut } from "@/lib/auth";
import {
  cabinetHomePath,
  cabinetLoginPath,
  getRequestAppZone,
} from "@/lib/apps";

export async function cabinetLoginAction(formData: FormData) {
  const zone = await getRequestAppZone();
  await signIn("credentials", {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    redirectTo: cabinetHomePath(zone),
  });
}

export async function cabinetLogoutAction() {
  const zone = await getRequestAppZone();
  await signOut({ redirectTo: cabinetLoginPath(zone) });
}
