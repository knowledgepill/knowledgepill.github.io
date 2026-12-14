import Link from "next/link";
import {mainTopic, relatedArticles, topicHref, type Article} from "@/components/blog/article";
import {ArticleBody} from "@/components/blog/article-body";
import {Byline} from "@/components/blog/byline";
import {Cover} from "@/components/blog/cover";
import {Page} from "@/components/blog/page";
import {TableOfContents} from "@/components/blog/table-of-contents";
import {CardGrid} from "@/components/pages/library/card-grid";
import type {RenderedArticle} from "@/lib/render-article";

export function LibraryArticle({article, body, articles}: { article: Article; body: RenderedArticle; articles: Article[] }) {
  return (
    <Page>
      <article className="flex flex-col gap-10">
        <header className="grid items-center gap-8 md:grid-cols-[1.2fr_1fr] md:gap-12">
          <div className="flex flex-col gap-4">
            <Link href={topicHref(mainTopic(article))} className="w-fit text-sm font-medium text-primary hover:underline">
              {mainTopic(article)}
            </Link>
            <h1 className="text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl lg:leading-[1.08]">
              {article.title}
            </h1>
            <p className="max-w-prose text-lg text-muted-foreground">{article.excerpt}</p>
            <Byline article={article}/>
          </div>
          <Cover article={article} className="rounded-xl ring-1 ring-foreground/10"/>
        </header>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,44rem)_15rem] lg:justify-between">
          <ArticleBody html={body.html}/>
          <div className="max-lg:hidden"><TableOfContents headings={body.headings} className="sticky top-24"/></div>
        </div>
      </article>
      <section aria-labelledby="related" className="flex flex-col gap-5 border-t pt-10">
        <h2 id="related" className="text-xl font-semibold tracking-tight">Related articles</h2>
        <CardGrid articles={relatedArticles(article, articles)}/>
      </section>
    </Page>
  );
}
