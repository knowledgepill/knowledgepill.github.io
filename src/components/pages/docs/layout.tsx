import type {ReactNode} from "react";
import Link from "next/link";
import {articleHref, listTopics, topicHref, type Article} from "@/components/blog/article";
import {SiteFooter} from "@/components/blog/site-footer";
import {SiteHeader} from "@/components/blog/site-header";
import {cn} from "@/lib/utils";

/** Every page of this look has the same topics on the left. */
export function DocsLayout({articles, topic, aside, children}: { articles: Article[]; topic?: string; aside?: ReactNode; children: ReactNode }) {
  const topics = listTopics(articles);
  return (
    <>
      <SiteHeader/>
      <div className={cn("mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 pt-8 sm:px-6 lg:grid-cols-[12rem_minmax(0,1fr)] lg:pt-10", aside && "xl:grid-cols-[12rem_minmax(0,1fr)_13rem]")}>
        <div className="max-lg:hidden">
          <nav aria-label="Topics" className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pb-6">
            <p className="px-2 pb-2 text-sm font-semibold">Topics</p>
            <ul className="text-sm">
              {topics.filter(({count}) => count > 1).map(({name, count}) => (
                <li key={name}>
                  <Link
                    href={topicHref(name)}
                    aria-current={name === topic ? "true" : undefined}
                    className="flex justify-between gap-3 px-2 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground aria-[current]:bg-accent aria-[current]:font-medium aria-[current]:text-accent-foreground"
                  >
                    {name}
                    <span className="tabular-nums">{count}</span>
                  </Link>
                </li>
              ))}
              <li><Link href="/topics" className="block px-2 py-1.5 text-primary hover:underline">All {topics.length} topics</Link></li>
            </ul>
          </nav>
        </div>
        <main className="flex min-w-0 flex-col gap-8">{children}</main>
        {aside && <div className="max-xl:hidden">{aside}</div>}
      </div>
      <SiteFooter/>
    </>
  );
}

export function DocsRow({article}: { article: Article }) {
  return (
    <li className="relative grid gap-x-6 gap-y-1 border-t py-3.5 transition-colors hover:bg-muted/60 sm:grid-cols-[1fr_auto] sm:px-2">
      <h3 className="font-medium text-pretty">
        <Link href={articleHref(article)} className="after:absolute after:inset-0">{article.title}</Link>
      </h3>
      <p className="text-sm text-muted-foreground tabular-nums max-sm:order-last sm:pt-0.5">{article.minutes} min</p>
      <p className="max-w-prose text-sm text-muted-foreground">{article.excerpt}</p>
    </li>
  );
}

export function DocsRows({articles}: { articles: Article[] }) {
  return <ul className="border-b">{articles.map((article) => <DocsRow key={article.slug} article={article}/>)}</ul>;
}

export function DocsTitle({title, children}: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-3xl font-semibold tracking-tight text-balance">{title}</h1>
      {children}
    </div>
  );
}
