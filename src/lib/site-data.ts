import { prisma } from "@/lib/prisma";
import type { ArticleKind } from "@prisma/client";

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export type StatItem = {
  value: string;
  label: string;
};

export type MenuLink = {
  href: string;
  label: string;
};

export async function getSiteSettings() {
  return prisma.siteSettings.findUnique({ where: { id: "default" } });
}

export function getFaqItems(settings: Awaited<ReturnType<typeof getSiteSettings>>) {
  return Array.isArray(settings?.faq) ? (settings.faq as FaqItem[]) : [];
}

export function getStats(settings: Awaited<ReturnType<typeof getSiteSettings>>) {
  return Array.isArray(settings?.stats) ? (settings.stats as StatItem[]) : [];
}

export function getMenuLinks(settings: Awaited<ReturnType<typeof getSiteSettings>>) {
  return Array.isArray(settings?.menuLinks)
    ? (settings.menuLinks as MenuLink[])
    : [
        { href: "/services", label: "Услуги" },
        { href: "/cases", label: "Кейсы" },
        { href: "/blog", label: "Блог" },
        { href: "/news", label: "Новости" },
        { href: "/contacts", label: "Контакты" },
      ];
}

export async function getPublishedServices(limit?: number) {
  return prisma.service.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    ...(limit ? { take: limit } : {}),
  });
}

export async function getServiceBySlug(slug: string) {
  return prisma.service.findFirst({
    where: { slug, published: true },
  });
}

export async function getPublishedCases(limit?: number) {
  return prisma.caseStudy.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    ...(limit ? { take: limit } : {}),
  });
}

export async function getCaseBySlug(slug: string) {
  return prisma.caseStudy.findFirst({
    where: { slug, published: true },
  });
}

export async function getCalculatorConfig() {
  return prisma.calculatorConfig.findFirst({
    where: { active: true },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getPublishedReviews(limit?: number) {
  return prisma.review.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    ...(limit ? { take: limit } : {}),
  });
}

export async function getPublishedArticles(kind: ArticleKind, limit?: number) {
  return prisma.article.findMany({
    where: { kind, status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    ...(limit ? { take: limit } : {}),
  });
}

export async function getArticleBySlug(kind: ArticleKind, slug: string) {
  return prisma.article.findFirst({
    where: { kind, slug, status: "PUBLISHED" },
  });
}
