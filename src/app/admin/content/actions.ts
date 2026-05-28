"use server";

import { revalidatePath } from "next/cache";
import { redirectAdminForbidden } from "@/lib/admin-access";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";

function requireEditorRole(role?: string) {
  return role === "ADMIN" || role === "EDITOR";
}

function parseJson(value: FormDataEntryValue | null, fallback: unknown) {
  if (!value) return fallback;
  return JSON.parse(String(value));
}

export async function updateSiteSettingsAction(formData: FormData) {
  const session = await auth();
  if (!session?.user || !requireEditorRole(session.user.role)) {
    return await redirectAdminForbidden();
  }

  const before = await prisma.siteSettings.findUnique({
    where: { id: "default" },
  });
  const after = await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {
      heroTitle: String(formData.get("heroTitle") ?? ""),
      heroSubtitle: String(formData.get("heroSubtitle") ?? ""),
      heroOfferA: String(formData.get("heroOfferA") ?? ""),
      heroOfferB: String(formData.get("heroOfferB") ?? "") || null,
      responseHours: Number(formData.get("responseHours") ?? 24),
      contactEmail: String(formData.get("contactEmail") ?? ""),
      contactPhone: String(formData.get("contactPhone") ?? "") || null,
      contactTelegram: String(formData.get("contactTelegram") ?? "") || null,
      contactWhatsapp: String(formData.get("contactWhatsapp") ?? "") || null,
      contactAddress: String(formData.get("contactAddress") ?? "") || null,
      stats: parseJson(formData.get("stats"), []),
      faq: parseJson(formData.get("faq"), []),
      menuLinks: parseJson(formData.get("menuLinks"), []),
    },
    create: {
      id: "default",
      heroTitle: String(formData.get("heroTitle") ?? ""),
      heroSubtitle: String(formData.get("heroSubtitle") ?? ""),
      heroOfferA: String(formData.get("heroOfferA") ?? ""),
      heroOfferB: String(formData.get("heroOfferB") ?? "") || null,
      responseHours: Number(formData.get("responseHours") ?? 24),
      contactEmail: String(formData.get("contactEmail") ?? ""),
      contactPhone: String(formData.get("contactPhone") ?? "") || null,
      contactTelegram: String(formData.get("contactTelegram") ?? "") || null,
      contactWhatsapp: String(formData.get("contactWhatsapp") ?? "") || null,
      contactAddress: String(formData.get("contactAddress") ?? "") || null,
      stats: parseJson(formData.get("stats"), []),
      faq: parseJson(formData.get("faq"), []),
      menuLinks: parseJson(formData.get("menuLinks"), []),
    },
  });

  await writeAuditLog({
    actorUserId: session.user.id,
    action: "site_settings.updated",
    entityType: "SiteSettings",
    entityId: "default",
    before: before
      ? {
          heroTitle: before.heroTitle,
          contactEmail: before.contactEmail,
          faq: before.faq,
        }
      : null,
    after: {
      heroTitle: after.heroTitle,
      contactEmail: after.contactEmail,
      faq: after.faq,
    },
  });

  revalidatePath("/");
  revalidatePath("/contacts");
  revalidatePath("/admin/content");
}

export async function upsertServiceAction(formData: FormData) {
  const session = await auth();
  if (!session?.user || !requireEditorRole(session.user.role)) {
    return await redirectAdminForbidden();
  }

  const id = String(formData.get("id") ?? "");
  const data = {
    slug: String(formData.get("slug") ?? ""),
    title: String(formData.get("title") ?? ""),
    excerpt: String(formData.get("excerpt") ?? ""),
    body: String(formData.get("body") ?? ""),
    sortOrder: Number(formData.get("sortOrder") ?? 0),
    published: formData.get("published") === "on",
  };
  const service = id
    ? await prisma.service.update({ where: { id }, data })
    : await prisma.service.create({ data });

  await writeAuditLog({
    actorUserId: session.user.id,
    action: id ? "service.updated" : "service.created",
    entityType: "Service",
    entityId: service.id,
    after: { slug: service.slug, title: service.title },
  });

  revalidatePath("/services");
  revalidatePath(`/services/${service.slug}`);
  revalidatePath("/admin/content");
}

export async function upsertReviewAction(formData: FormData) {
  const session = await auth();
  if (!session?.user || !requireEditorRole(session.user.role)) {
    return await redirectAdminForbidden();
  }

  const id = String(formData.get("id") ?? "");
  const data = {
    name: String(formData.get("name") ?? ""),
    role: String(formData.get("role") ?? "") || null,
    websiteUrl: String(formData.get("websiteUrl") ?? "") || null,
    text: String(formData.get("text") ?? ""),
    rating: Number(formData.get("rating") ?? 5),
    sortOrder: Number(formData.get("sortOrder") ?? 0),
    published: formData.get("published") === "on",
  };
  const review = id
    ? await prisma.review.update({ where: { id }, data })
    : await prisma.review.create({ data });

  await writeAuditLog({
    actorUserId: session.user.id,
    action: id ? "review.updated" : "review.created",
    entityType: "Review",
    entityId: review.id,
    after: { name: review.name, published: review.published },
  });

  revalidatePath("/");
  revalidatePath("/admin/content");
}

export async function upsertCaseAction(formData: FormData) {
  const session = await auth();
  if (!session?.user || !requireEditorRole(session.user.role)) {
    return await redirectAdminForbidden();
  }

  const id = String(formData.get("id") ?? "");
  const data = {
    slug: String(formData.get("slug") ?? ""),
    title: String(formData.get("title") ?? ""),
    tldr: String(formData.get("tldr") ?? ""),
    challenge: String(formData.get("challenge") ?? ""),
    solution: String(formData.get("solution") ?? ""),
    technologies: String(formData.get("technologies") ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    results: String(formData.get("results") ?? "") || null,
    sortOrder: Number(formData.get("sortOrder") ?? 0),
    published: formData.get("published") === "on",
  };
  const caseItem = id
    ? await prisma.caseStudy.update({ where: { id }, data })
    : await prisma.caseStudy.create({ data });

  await writeAuditLog({
    actorUserId: session.user.id,
    action: id ? "case.updated" : "case.created",
    entityType: "CaseStudy",
    entityId: caseItem.id,
    after: { slug: caseItem.slug, title: caseItem.title },
  });

  revalidatePath("/cases");
  revalidatePath(`/cases/${caseItem.slug}`);
  revalidatePath("/admin/content");
}
