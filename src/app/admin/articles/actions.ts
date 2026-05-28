"use server";

import { ArticleKind, PublishStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirectAdminForbidden } from "@/lib/admin-access";
import { auth } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";

export async function upsertArticleAction(formData: FormData) {
  const session = await auth();
  if (!session?.user || !["ADMIN", "EDITOR"].includes(session.user.role)) {
    return await redirectAdminForbidden();
  }

  const id = String(formData.get("id") ?? "");
  const kind = String(formData.get("kind") ?? "BLOG") as ArticleKind;
  const data = {
    slug: String(formData.get("slug") ?? ""),
    kind,
    status: String(formData.get("status") ?? "DRAFT") as PublishStatus,
    title: String(formData.get("title") ?? ""),
    excerpt: String(formData.get("excerpt") ?? ""),
    body: String(formData.get("body") ?? ""),
    category: String(formData.get("category") ?? "") || null,
    tags: String(formData.get("tags") ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    author: String(formData.get("author") ?? "") || "GARPIUM",
    seoTitle: String(formData.get("seoTitle") ?? "") || null,
    seoDescription: String(formData.get("seoDescription") ?? "") || null,
    canonical: String(formData.get("canonical") ?? "") || null,
    ogTitle: String(formData.get("ogTitle") ?? "") || null,
    ogDescription: String(formData.get("ogDescription") ?? "") || null,
    publishedAt: formData.get("publishedAt")
      ? new Date(String(formData.get("publishedAt")))
      : null,
  };

  const article = id
    ? await prisma.article.update({ where: { id }, data })
    : await prisma.article.create({ data });

  await writeAuditLog({
    actorUserId: session.user.id,
    action: id ? "article.updated" : "article.created",
    entityType: "Article",
    entityId: article.id,
    after: { slug: article.slug, kind: article.kind, status: article.status },
  });

  revalidatePath("/blog");
  revalidatePath("/news");
  revalidatePath("/admin/articles");
}
