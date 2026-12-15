import Image from "next/image";
import {cn} from "@/lib/utils";
import type {Article} from "@/components/blog/article";

/**
 * The article's own picture, or else its diagram. Decorative: the title always stands next to it as text. Lazy, so only the
 * visible theme loads. The own picture keeps its shape and is never cropped.
 */
export function Cover({article, className}: { article: Article; className?: string }) {
  const {thumbnail} = article;
  if (thumbnail) {
    const image = {alt: "", width: thumbnail.width, height: thumbnail.height};
    return (
      <div className={cn("overflow-hidden rounded-md bg-muted", className)} style={{aspectRatio: `${thumbnail.width} / ${thumbnail.height}`}}>
        {thumbnail.light && <Image {...image} src={thumbnail.light} className="size-full dark:hidden"/>}
        <Image {...image} src={thumbnail.src} className={cn("size-full", thumbnail.light && "hidden dark:block")}/>
      </div>
    );
  }
  if (!article.cover) return null;
  const image = {alt: "", width: 1600, height: 1200};
  return (
    <div className={cn("aspect-[4/3] overflow-hidden bg-muted", className)}>
      <Image {...image} src={article.cover} className={cn("size-full", article.coverDark && "dark:hidden")}/>
      {article.coverDark && <Image {...image} src={article.coverDark} className="hidden size-full dark:block"/>}
    </div>
  );
}
