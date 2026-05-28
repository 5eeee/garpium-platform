import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import {
  adminForbiddenPath,
  adminHomePath,
  adminLoginPath,
  cabinetHomePath,
  cabinetLoginPath,
  getAdminUrl,
  getAppZone,
  getClientUrl,
  getCorpUrl,
  stripInternalPrefix,
} from "@/lib/apps";

function canAccessAdmin(role?: string) {
  return role === "ADMIN" || role === "MANAGER" || role === "EDITOR";
}

function canAccessCabinet(role?: string) {
  return role === "CLIENT";
}

function rewrite(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  return NextResponse.rewrite(url);
}

function redirectExternal(base: string, pathname: string) {
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return NextResponse.redirect(new URL(path || "/", base));
}

function isRedirect(response: NextResponse) {
  return response.status >= 300 && response.status < 400;
}

async function guardAdminRoutes(
  request: NextRequest,
  pathname: string,
  zone: "admin" | "marketing",
) {
  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET,
  });
  const loginPath = adminLoginPath(zone);
  const forbiddenPath = adminForbiddenPath(zone);
  const homePath = adminHomePath(zone);

  if (pathname === "/admin/login" || pathname === "/admin/forbidden") {
    if (canAccessAdmin(token?.role as string | undefined)) {
      return NextResponse.redirect(new URL(homePath, request.url));
    }
    return null;
  }

  if (!token) {
    const loginUrl = new URL(loginPath, request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (!canAccessAdmin(token.role as string | undefined)) {
    return NextResponse.redirect(new URL(forbiddenPath, request.url));
  }

  return null;
}

async function guardCabinetRoutes(
  request: NextRequest,
  pathname: string,
  zone: "client" | "marketing",
) {
  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET,
  });
  const loginPath = cabinetLoginPath(zone);
  const homePath = cabinetHomePath(zone);

  if (pathname === "/cabinet/login") {
    if (canAccessCabinet(token?.role as string | undefined)) {
      return NextResponse.redirect(new URL(homePath, request.url));
    }
    return null;
  }

  if (!token) {
    const loginUrl = new URL(loginPath, request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (!canAccessCabinet(token.role as string | undefined)) {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }

  return null;
}

function toAdminInternalPath(pathname: string) {
  if (pathname.startsWith("/admin")) return pathname;
  return pathname === "/" ? "/admin" : `/admin${pathname}`;
}

function toCabinetInternalPath(pathname: string) {
  if (pathname.startsWith("/cabinet")) return pathname;
  return pathname === "/" ? "/cabinet" : `/cabinet${pathname}`;
}

export async function proxy(request: NextRequest) {
  const zone = getAppZone(request.headers.get("host"));
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml"
  ) {
    return NextResponse.next();
  }

  if (zone === "marketing") {
    const adminUrl = getAdminUrl();
    if (adminUrl && (pathname === "/admin" || pathname.startsWith("/admin/"))) {
      return redirectExternal(adminUrl, stripInternalPrefix(pathname, "/admin"));
    }

    const clientUrl = getClientUrl();
    if (clientUrl && (pathname === "/cabinet" || pathname.startsWith("/cabinet/"))) {
      return redirectExternal(clientUrl, stripInternalPrefix(pathname, "/cabinet"));
    }

    const corpUrl = getCorpUrl();
    if (corpUrl && (pathname === "/corp" || pathname.startsWith("/corp/"))) {
      const externalPath = pathname === "/corp" ? "/" : pathname.slice("/corp".length);
      return redirectExternal(corpUrl, externalPath);
    }

    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      const redirectResponse = await guardAdminRoutes(request, pathname, "marketing");
      if (redirectResponse) return redirectResponse;
      return NextResponse.next();
    }

    if (pathname === "/cabinet" || pathname.startsWith("/cabinet/")) {
      const redirectResponse = await guardCabinetRoutes(request, pathname, "marketing");
      if (redirectResponse) return redirectResponse;
      return NextResponse.next();
    }

    return NextResponse.next();
  }

  if (zone === "admin") {
    if (pathname === "/cabinet" || pathname.startsWith("/cabinet/")) {
      const clientUrl = getClientUrl();
      if (clientUrl) {
        return redirectExternal(clientUrl, stripInternalPrefix(pathname, "/cabinet"));
      }
    }

    if (pathname === "/corp" || pathname.startsWith("/corp/")) {
      const corpUrl = getCorpUrl();
      if (corpUrl) return redirectExternal(corpUrl, "/");
    }

    const internalPath = toAdminInternalPath(pathname);
    const redirectResponse = await guardAdminRoutes(request, internalPath, "admin");
    if (redirectResponse) return redirectResponse;

    if (internalPath !== pathname) {
      return rewrite(request, internalPath);
    }

    return NextResponse.next();
  }

  if (zone === "client") {
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      const adminUrl = getAdminUrl();
      if (adminUrl) {
        return redirectExternal(adminUrl, stripInternalPrefix(pathname, "/admin"));
      }
    }

    if (pathname === "/corp" || pathname.startsWith("/corp/")) {
      const corpUrl = getCorpUrl();
      if (corpUrl) return redirectExternal(corpUrl, "/");
    }

    const internalPath = toCabinetInternalPath(pathname);
    const redirectResponse = await guardCabinetRoutes(request, internalPath, "client");
    if (redirectResponse) return redirectResponse;

    if (internalPath !== pathname) {
      return rewrite(request, internalPath);
    }

    return NextResponse.next();
  }

  if (zone === "corp") {
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      const adminUrl = getAdminUrl();
      if (adminUrl) {
        return redirectExternal(adminUrl, stripInternalPrefix(pathname, "/admin"));
      }
    }

    if (pathname === "/cabinet" || pathname.startsWith("/cabinet/")) {
      const clientUrl = getClientUrl();
      if (clientUrl) {
        return redirectExternal(clientUrl, stripInternalPrefix(pathname, "/cabinet"));
      }
    }

    if (pathname === "/" || pathname === "") {
      return rewrite(request, "/corp");
    }

    if (!pathname.startsWith("/corp")) {
      return rewrite(request, `/corp${pathname}`);
    }

    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
