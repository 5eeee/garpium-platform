"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { getArticleCoverGradient } from "@/lib/article-utils";

type ArticleCoverProps = {
  slug: string;
  title: string;
  category?: string | null;
  coverImage?: string | null;
  className?: string;
  priority?: boolean;
};

function ArticleCoverFallback({
  slug,
  title,
  category,
  className,
}: Pick<ArticleCoverProps, "slug" | "title" | "category" | "className">) {
  const initial = (category ?? title).trim().charAt(0).toUpperCase() || "G";

  return (
    <div
      className={cn("article-cover", className)}
      style={{ background: getArticleCoverGradient(slug) }}
      aria-hidden
    >
      <span className="article-cover__glyph">{initial}</span>
      <span className="article-cover__shine" />
    </div>
  );
}

export function ArticleCover({
  slug,
  title,
  category,
  coverImage,
  className,
  priority = false,
}: ArticleCoverProps) {
  const [photoFailed, setPhotoFailed] = useState(false);

  if (!coverImage || photoFailed) {
    return (
      <ArticleCoverFallback
        slug={slug}
        title={title}
        category={category}
        className={className}
      />
    );
  }

  return (
    <div className={cn("article-cover article-cover--photo", className)}>
      <Image
        src={coverImage}
        alt=""
        fill
        sizes="(max-width: 768px) 100vw, 33vw"
        className="article-cover__photo"
        priority={priority}
        unoptimized
        onError={() => setPhotoFailed(true)}
      />
      <span className="article-cover__shine" aria-hidden />
    </div>
  );
}
