import Link from "next/link";
import {buttonVariants} from "@/components/ui/button";
import {articleHref, listTopics, mainTopic, type Article} from "@/components/blog/article";
import {ArticleCard} from "@/components/blog/article-card";
import {ArticleMeta} from "@/components/blog/article-meta";
import {Cover} from "@/components/blog/cover";
import {SiteFooter} from "@/components/blog/site-footer";
import {SiteHeader} from "@/components/blog/site-header";
import {TopicLinks} from "@/components/blog/topic-links";

/** Look 1: a grid of pictures. */
export function LibraryHome({articles}: { articles: Article[] }) {
  const [lead, ...rest] = articles;
  return (
    <>
      <SiteHeader/>
      <main className="mx-auto flex max-w-6xl flex-col gap-12 px-4 pt-8 sm:px-6 sm:pt-12">
        <h1 className="sr-only">Knowledge Pill</h1>

        <section aria-label="Newest article" className="relative grid items-center gap-6 md:grid-cols-2 md:gap-10">
          <Cover article={lead} className="rounded-xl ring-1 ring-foreground/10"/>
          <div className="flex flex-col gap-4">
            <p className="text-sm font-medium text-primary">New in {mainTopic(lead)}</p>
            <h2 className="text-3xl leading-tight font-semibold tracking-tight text-balance lg:text-5xl lg:leading-[1.08]">
              <Link href={articleHref(lead)} className="after:absolute after:inset-0">{lead.title}</Link>
            </h2>
            <p className="max-w-prose text-muted-foreground lg:text-lg">{lead.excerpt}</p>
            <ArticleMeta article={lead}/>
          </div>
        </section>

        <section aria-labelledby="topics" className="flex flex-col gap-4">
          <h2 id="topics" className="text-xl font-semibold tracking-tight">Topics</h2>
          <TopicLinks topics={listTopics(articles).slice(0, 14)}/>
        </section>

        <section aria-labelledby="latest" className="flex flex-col gap-5">
          <h2 id="latest" className="text-xl font-semibold tracking-tight">Latest articles</h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.slice(0, 12).map((article) => <li key={article.slug}><ArticleCard article={article}/></li>)}
          </ul>
          <Link href="/articles" className={buttonVariants({variant: "outline", size: "lg", className: "mt-3 self-center px-5"})}>
            All {articles.length} articles
          </Link>
        </section>
      </main>
      <SiteFooter/>
    </>
  );
}
