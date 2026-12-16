import Link from "next/link";
import {mainTopic, relatedArticles, topicHref, type Article} from "@/components/blog/article";
import {ArticleBody} from "@/components/blog/article-body";
import {Byline} from "@/components/blog/byline";
import {Carousel} from "@/components/blog/carousel";
import {Cover} from "@/components/blog/cover";
import {InfographicFigure} from "@/components/blog/infographic";
import {Page} from "@/components/blog/page";
import {TableOfContents} from "@/components/blog/table-of-contents";
import {headline, Story} from "@/components/pages/magazine/parts";
import type {RenderedArticle} from "@/lib/render-article";

export function MagazineArticle({article, body, articles}: { article: Article; body: RenderedArticle; articles: Article[] }) {
  const related = relatedArticles(article, articles);
  const topic = mainTopic(article);
  const topicListed = articles.some((other) => other.topics.includes(topic));
  return (
    <Page className="gap-14 sm:pt-16">
      <article className="flex flex-col gap-10 sm:gap-14">
        <header className="mx-auto flex max-w-4xl flex-col gap-5 sm:items-center sm:text-center">
          <div className="flex items-center gap-3 sm:justify-center">
            {article.draft && <span className="rounded-md border border-destructive/40 bg-destructive/10 px-2 py-0.5 text-xs font-semibold tracking-wide text-destructive">DRAFT</span>}
            {/* A draft can be the only article of its topic, and drafts make no topic page */}
            {topicListed
              ? <Link href={topicHref(topic)} className="w-fit text-sm text-primary hover:underline">{topic}</Link>
              : <span className="text-sm text-muted-foreground">{topic}</span>}
          </div>
          <h1 className={`${headline} text-4xl leading-[1.05] sm:text-6xl lg:text-7xl`}>{article.title}</h1>
          <p className="max-w-2xl font-serif text-xl leading-snug text-muted-foreground sm:text-2xl">{article.excerpt}</p>
          <div className="pt-1 text-left"><Byline article={article}/></div>
        </header>
        {/* Two columns: the table of contents on the left, the text takes the rest of the page width */}
        <div className="grid grid-cols-1 gap-x-10 xl:grid-cols-[13rem_minmax(0,1fr)]">
          <div className="max-xl:hidden"><TableOfContents headings={body.headings} className="sticky top-24"/></div>
          <div className="mx-auto flex w-full max-w-[56rem] flex-col gap-10">
            {article.slides ? <Carousel slides={article.slides}/> : <Cover article={article}/>}
            <ArticleBody html={body.html} className="font-serif"/>
            {article.infographic && <InfographicFigure infographic={article.infographic}/>}
          </div>
        </div>
      </article>
      {related.length > 0 && <section aria-labelledby="related" className="flex flex-col gap-8 border-t pt-8">
        <h2 id="related" className={`${headline} text-3xl`}>Read next</h2>
        <div className="grid gap-x-10 gap-y-10 md:grid-cols-3">
          {related.map((other) => <Story key={other.slug} article={other}/>)}
        </div>
      </section>}
    </Page>
  );
}
