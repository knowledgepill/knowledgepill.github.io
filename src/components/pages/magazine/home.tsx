import Link from "next/link";
import {cn} from "@/lib/utils";
import {articleHref, listTopics, mainTopic, topicHref, type Article} from "@/components/blog/article";
import {ArticleMeta} from "@/components/blog/article-meta";
import {Cover} from "@/components/blog/cover";
import {SiteFooter} from "@/components/blog/site-footer";
import {SiteHeader} from "@/components/blog/site-header";
import {headline, Story} from "@/components/pages/magazine/parts";

/** Look 3: one lead story, large serif headlines, few pictures. */
export function MagazineHome({articles}: { articles: Article[] }) {
  const lead = articles[0];
  const second = articles.slice(1, 4);
  const more = articles.slice(4, 10);
  const topics = listTopics(articles).slice(0, 10);

  return (
    <>
      <SiteHeader/>
      <main className="mx-auto flex max-w-6xl flex-col gap-14 px-4 pt-10 sm:px-6 sm:pt-16">
        <h1 className="sr-only">Knowledge Pill</h1>

        <article className="relative grid items-end gap-x-12 gap-y-8 md:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col gap-5">
            <p className="text-sm text-primary">{mainTopic(lead)}</p>
            <h2 className={`${headline} text-4xl leading-[1.05] sm:text-5xl lg:text-7xl`}>
              <Link href={articleHref(lead)} className="after:absolute after:inset-0">{lead.title}</Link>
            </h2>
            <p className="max-w-prose font-serif text-xl leading-snug text-muted-foreground">{lead.excerpt}</p>
            <ArticleMeta article={lead}/>
          </div>
          <Cover article={lead}/>
        </article>

        {second.length > 0 && (
          <section
            aria-label="More new articles"
            className={cn("grid gap-x-10 gap-y-10 border-t pt-8", second.length === 2 && "md:grid-cols-2", second.length > 2 && "md:grid-cols-3")}
          >
            {second.map((article) => <Story key={article.slug} article={article}/>)}
          </section>
        )}

        {/* With few articles there is nothing to stand next to the topics, so they get the whole width */}
        <div className={cn("grid gap-12 border-t pt-8", more.length > 0 && "lg:grid-cols-[1fr_15rem]")}>
          <section aria-label="Earlier articles" className={cn("flex flex-col gap-8", more.length === 0 && "order-last")}>
            {more.map((article) => (
              <article key={article.slug} className="relative grid gap-x-8 gap-y-4 sm:grid-cols-[13rem_1fr] sm:items-center">
                <Cover article={article}/>
                <div className="flex flex-col gap-2">
                  <p className="text-sm text-primary">{mainTopic(article)}</p>
                  <h3 className={`${headline} text-2xl leading-tight`}>
                    <Link href={articleHref(article)} className="decoration-1 underline-offset-4 after:absolute after:inset-0 hover:underline">{article.title}</Link>
                  </h3>
                  <ArticleMeta article={article}/>
                </div>
              </article>
            ))}
            <Link href="/articles" className="w-fit text-primary underline underline-offset-4">All {articles.length} articles</Link>
          </section>

          <aside aria-labelledby="topics">
            <h2 id="topics" className={`${headline} pb-3 text-2xl`}>Topics</h2>
            <ul className={more.length > 0 ? "max-lg:columns-2 max-lg:gap-10" : "columns-2 gap-10"}>
              {topics.map(({name, count}) => (
                <li key={name} className="break-inside-avoid border-t">
                  <Link href={topicHref(name)} className="flex justify-between gap-3 py-2 text-muted-foreground hover:text-foreground">
                    {name}
                    <span className="tabular-nums">{count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </main>
      <SiteFooter/>
    </>
  );
}
