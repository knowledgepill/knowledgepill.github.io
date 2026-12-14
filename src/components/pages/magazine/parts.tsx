import Link from "next/link";
import {articleHref, mainTopic, type Article} from "@/components/blog/article";
import {ArticleMeta} from "@/components/blog/article-meta";

export const headline = "font-serif font-medium tracking-tight text-balance";
export const pageTitle = `${headline} text-5xl leading-none sm:text-7xl`;
export const textLink = "decoration-1 underline-offset-4 hover:underline";

/** Headline, summary and date, without a picture. */
export function Story({article}: { article: Article }) {
  return (
    <article className="relative flex flex-col gap-3">
      <p className="text-sm text-primary">{mainTopic(article)}</p>
      <h3 className={`${headline} text-2xl leading-tight lg:text-3xl`}>
        <Link href={articleHref(article)} className={`${textLink} after:absolute after:inset-0`}>{article.title}</Link>
      </h3>
      <p className="text-muted-foreground">{article.excerpt}</p>
      <ArticleMeta article={article}/>
    </article>
  );
}

/** One line of a long list: the headline on the left, the details on the right. */
export function StoryLine({article, topic = true}: { article: Article; topic?: boolean }) {
  return (
    <li className="relative grid gap-x-10 gap-y-2 border-t py-6 md:grid-cols-[1fr_16rem]">
      <div className="flex flex-col gap-2">
        <h3 className={`${headline} text-2xl leading-tight`}>
          <Link href={articleHref(article)} className={`${textLink} after:absolute after:inset-0`}>{article.title}</Link>
        </h3>
        <p className="max-w-prose text-muted-foreground">{article.excerpt}</p>
      </div>
      <div className="flex flex-col gap-1 md:items-end md:pt-1">
        {topic && <p className="text-sm text-primary">{mainTopic(article)}</p>}
        <ArticleMeta article={article}/>
      </div>
    </li>
  );
}
