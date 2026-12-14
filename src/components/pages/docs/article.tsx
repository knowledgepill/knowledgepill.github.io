import Link from "next/link";
import {ArrowLeftIcon, ArrowRightIcon} from "lucide-react";
import {articleHref, mainTopic, relatedArticles, topicHref, type Article} from "@/components/blog/article";
import {ArticleBody} from "@/components/blog/article-body";
import {ArticleMeta} from "@/components/blog/article-meta";
import {TableOfContents} from "@/components/blog/table-of-contents";
import {DocsLayout, DocsRows} from "@/components/pages/docs/layout";
import type {RenderedArticle} from "@/lib/render-article";

export function DocsArticle({article, body, articles}: { article: Article; body: RenderedArticle; articles: Article[] }) {
  const topic = mainTopic(article);
  const place = articles.findIndex(({slug}) => slug === article.slug);
  const [newer, older] = [articles[place - 1], articles[place + 1]];
  return (
    <DocsLayout
      articles={articles}
      topic={topic}
      aside={<TableOfContents headings={body.headings} className="sticky top-20"/>}
    >
      <article className="flex max-w-[46rem] flex-col gap-8">
        <header className="flex flex-col gap-3 border-b pb-6">
          <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
            <Link href="/topics" className="hover:text-foreground">Topics</Link>
            {" / "}
            <Link href={topicHref(topic)} className="hover:text-foreground">{topic}</Link>
          </nav>
          <h1 className="text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">{article.title}</h1>
          <p className="text-lg text-muted-foreground">{article.excerpt}</p>
          <ArticleMeta article={article}/>
        </header>
        <ArticleBody html={body.html} className="text-base"/>
      </article>
      <nav aria-label="Newer and older articles" className="grid max-w-[46rem] gap-4 sm:grid-cols-2">
        {newer && (
          <Link href={articleHref(newer)} className="flex flex-col gap-1 rounded-lg border p-4 hover:bg-muted/60">
            <span className="flex items-center gap-1 text-sm text-muted-foreground"><ArrowLeftIcon className="size-4"/>Newer</span>
            <span className="font-medium text-pretty">{newer.title}</span>
          </Link>
        )}
        {older && (
          <Link href={articleHref(older)} className="flex flex-col gap-1 rounded-lg border p-4 hover:bg-muted/60 sm:col-start-2 sm:items-end sm:text-right">
            <span className="flex items-center gap-1 text-sm text-muted-foreground">Older<ArrowRightIcon className="size-4"/></span>
            <span className="font-medium text-pretty">{older.title}</span>
          </Link>
        )}
      </nav>
      <section aria-labelledby="related" className="max-w-[46rem]">
        <h2 id="related" className="pb-3 text-xl font-semibold tracking-tight">Related articles</h2>
        <DocsRows articles={relatedArticles(article, articles)}/>
      </section>
    </DocsLayout>
  );
}
