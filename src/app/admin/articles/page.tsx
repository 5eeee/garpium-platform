import { ArticleKind, PublishStatus } from "@prisma/client";
import { upsertArticleAction } from "@/app/admin/articles/actions";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  const articles = await prisma.article.findMany({
    orderBy: [{ kind: "asc" }, { publishedAt: "desc" }],
  });

  return (
    <main className="space-y-8">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-accent">
          CMS
        </p>
        <h1 className="mt-3 text-heading font-black">Блог и новости</h1>
      </div>
      <Card>
        <div className="space-y-4">
          {articles.map((article) => (
            <form key={article.id} action={upsertArticleAction} className="grid gap-3 rounded-card border border-border p-4">
              <input type="hidden" name="id" value={article.id} />
              <ArticleFields article={article} />
              <button className="w-fit rounded-button bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground">
                Сохранить публикацию
              </button>
            </form>
          ))}
          <form action={upsertArticleAction} className="grid gap-3 rounded-card border border-dashed border-border p-4">
            <h2 className="font-bold">Новая публикация</h2>
            <ArticleFields />
            <button className="w-fit rounded-button bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground">
              Создать публикацию
            </button>
          </form>
        </div>
      </Card>
    </main>
  );
}

type ArticleLike = {
  kind: ArticleKind;
  status: PublishStatus;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  category: string | null;
  tags: string[];
  author: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  canonical: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  publishedAt: Date | null;
};

function ArticleFields({ article }: { article?: ArticleLike }) {
  return (
    <>
      <div className="grid gap-3 md:grid-cols-4">
        <select name="kind" defaultValue={article?.kind ?? "BLOG"} className="rounded-input border border-border bg-background px-3 py-2">
          <option value="BLOG">Блог</option>
          <option value="NEWS">Новость</option>
        </select>
        <select name="status" defaultValue={article?.status ?? "DRAFT"} className="rounded-input border border-border bg-background px-3 py-2">
          <option value="DRAFT">Черновик</option>
          <option value="PUBLISHED">Опубликовано</option>
          <option value="SCHEDULED">Запланировано</option>
        </select>
        <input name="slug" defaultValue={article?.slug ?? ""} placeholder="slug" className="rounded-input border border-border bg-background px-3 py-2" />
        <input name="publishedAt" type="datetime-local" defaultValue={article?.publishedAt?.toISOString().slice(0, 16) ?? ""} className="rounded-input border border-border bg-background px-3 py-2" />
      </div>
      <input name="title" defaultValue={article?.title ?? ""} placeholder="Заголовок" className="rounded-input border border-border bg-background px-3 py-2" />
      <input name="excerpt" defaultValue={article?.excerpt ?? ""} placeholder="Краткое описание" className="rounded-input border border-border bg-background px-3 py-2" />
      <textarea name="body" defaultValue={article?.body ?? ""} placeholder="Текст" className="min-h-36 rounded-input border border-border bg-background px-3 py-2" />
      <div className="grid gap-3 md:grid-cols-3">
        <input name="category" defaultValue={article?.category ?? ""} placeholder="Категория" className="rounded-input border border-border bg-background px-3 py-2" />
        <input name="tags" defaultValue={article?.tags.join(", ") ?? ""} placeholder="tags через запятую" className="rounded-input border border-border bg-background px-3 py-2" />
        <input name="author" defaultValue={article?.author ?? "GARPIUM"} placeholder="Автор" className="rounded-input border border-border bg-background px-3 py-2" />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <input name="seoTitle" defaultValue={article?.seoTitle ?? ""} placeholder="SEO title" className="rounded-input border border-border bg-background px-3 py-2" />
        <input name="seoDescription" defaultValue={article?.seoDescription ?? ""} placeholder="SEO description" className="rounded-input border border-border bg-background px-3 py-2" />
        <input name="canonical" defaultValue={article?.canonical ?? ""} placeholder="Canonical URL" className="rounded-input border border-border bg-background px-3 py-2" />
        <input name="ogTitle" defaultValue={article?.ogTitle ?? ""} placeholder="OG title" className="rounded-input border border-border bg-background px-3 py-2" />
        <input name="ogDescription" defaultValue={article?.ogDescription ?? ""} placeholder="OG description" className="rounded-input border border-border bg-background px-3 py-2" />
      </div>
    </>
  );
}
