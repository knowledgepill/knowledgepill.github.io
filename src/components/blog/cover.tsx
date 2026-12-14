import Image from "next/image";
import {cn} from "@/lib/utils";
import type {Article} from "@/components/blog/article";

/** The diagram of the article. Decorative: the title always stands next to it as text. Lazy, so only the visible theme loads. */
export function Cover({article, className}: { article: Article; className?: string }) {
  if (!article.cover) return null;
  const image = {alt: "", width: 1600, height: 1200};
  return (
    <div className={cn("aspect-[4/3] overflow-hidden bg-muted", className)}>
      <Image {...image} src={article.cover} className={cn("size-full", article.coverDark && "dark:hidden")}/>
      {article.coverDark && <Image {...image} src={article.coverDark} className="hidden size-full dark:block"/>}
    </div>
  );
}
