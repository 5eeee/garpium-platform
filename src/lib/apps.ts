import { headers } from "next/headers";

export type AppZone = "marketing" | "admin" | "client" | "corp";

function parseHostList(value?: string): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean);
}

const DEFAULT_ADMIN_HOSTS = ["admin.garpium.com", "admin.localhost"];
const DEFAULT_CLIENT_HOSTS = ["client.garpium.com", "client.localhost"];
const DEFAULT_CORP_HOSTS = ["corp.garpium.com", "corp.localhost"];

function getConfiguredHosts(envKey: string, defaults: string[]) {
  const configured = parseHostList(process.env[envKey]);
  return configured.length > 0 ? configured : defaults;
}

export function normalizeHost(host?: string | null) {
  return (host ?? "").split(":")[0]?.toLowerCase() ?? "";
}

export function getAppZone(host?: string | null): AppZone {
  const normalized = normalizeHost(host);

  if (getConfiguredHosts("ADMIN_HOST", DEFAULT_ADMIN_HOSTS).includes(normalized)) {
    return "admin";
  }

  if (getConfiguredHosts("CLIENT_HOST", DEFAULT_CLIENT_HOSTS).includes(normalized)) {
    return "client";
  }

  if (getConfiguredHosts("CORP_HOST", DEFAULT_CORP_HOSTS).includes(normalized)) {
    return "corp";
  }

  return "marketing";
}

export async function getRequestAppZone(): Promise<AppZone> {
  const requestHeaders = await headers();
  return getAppZone(requestHeaders.get("host"));
}

export function getMarketingUrl() {
  return process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
}

export function getAdminUrl() {
  return process.env.NEXT_PUBLIC_ADMIN_URL ?? null;
}

export function getClientUrl() {
  return process.env.NEXT_PUBLIC_CLIENT_URL ?? null;
}

export function getCorpUrl() {
  return process.env.NEXT_PUBLIC_CORP_URL ?? null;
}

export function adminPath(path: string, zone: AppZone = "marketing") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const internal = normalized.startsWith("/admin")
    ? normalized
    : `/admin${normalized === "/" ? "" : normalized}`;

  if (zone !== "admin") return internal;
  if (internal === "/admin" || internal === "/admin/") return "/";
  if (internal.startsWith("/admin/")) return internal.slice("/admin".length);
  return internal;
}

export function cabinetPath(path: string, zone: AppZone = "marketing") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const internal = normalized.startsWith("/cabinet")
    ? normalized
    : `/cabinet${normalized === "/" ? "" : normalized}`;

  if (zone !== "client") return internal;
  if (internal === "/cabinet" || internal === "/cabinet/") return "/";
  if (internal.startsWith("/cabinet/")) return internal.slice("/cabinet".length);
  return internal;
}

export function adminHomePath(zone: AppZone = "marketing") {
  return adminPath("/admin", zone);
}

export function adminLoginPath(zone: AppZone = "marketing") {
  return adminPath("/admin/login", zone);
}

export function adminForbiddenPath(zone: AppZone = "marketing") {
  return adminPath("/admin/forbidden", zone);
}

export function cabinetHomePath(zone: AppZone = "marketing") {
  return cabinetPath("/cabinet", zone);
}

export function cabinetLoginPath(zone: AppZone = "marketing") {
  return cabinetPath("/cabinet/login", zone);
}

export function toExternalAppUrl(base: string | null, path: string) {
  if (!base) return null;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return new URL(normalizedPath, base).toString();
}

export function stripInternalPrefix(pathname: string, prefix: "/admin" | "/cabinet") {
  if (pathname === prefix || pathname === `${prefix}/`) return "/";
  if (pathname.startsWith(`${prefix}/`)) return pathname.slice(prefix.length);
  return pathname;
}
