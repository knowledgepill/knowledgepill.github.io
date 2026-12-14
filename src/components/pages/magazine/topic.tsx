import Link from "next/link";
import {articleHref, listTopics, type Article} from "@/components/blog/article";
import {ArticleMeta} from "@/components/blog/article-meta";
import {Cover} from "@/components/blog/cover";
import {Page} from "@/components/blog/page";
import {headline, pageTitle, StoryLine, textLink} from "@/components/pages/magazine/parts";

export function MagazineTopic({name, articles}: { name: string; articles: Article[] }) {
  const topics = listTopics(articles);
  const topic = topics.find((candidate) => candidate.name === name) ?? topics[0];
  const [lead, ...rest] = topic.articles;
  return (
    <Page className="gap-12 sm:pt-16">
      <header className="flex flex-col gap-3">
        <Link href="/topics" className="w-fit text-sm text-primary hover:underline">All topics</Link>
        <h1 className={pageTitle}>{topic.name}</h1>
        <p className="text-muted-foreground tabular-nums">{topic.count === 1 ? "1 article" : `${topic.count} articles`}</p>
      </header>
      <article className="relative grid items-center gap-8 border-t pt-8 md:grid-cols-2 md:gap-12">
        <Cover article={lead}/>
        <div className="flex flex-col gap-4">
          <h2 className={`${headline} text-3xl leading-tight lg:text-5xl lg:leading-[1.1]`}>
            <Link href={articleHref(lead)} className={`${textLink} after:absolute after:inset-0`}>{lead.title}</Link>
          </h2>
          <p className="font-serif text-xl leading-snug text-muted-foreground">{lead.excerpt}</p>
          <ArticleMeta article={lead}/>
        </div>
      </article>
      {rest.length > 0 && (
        <section aria-label={`More about ${topic.name}`}>
          <h2 className="sr-only">More articles</h2>
          <ul className="border-b">{rest.map((article) => <StoryLine key={article.slug} article={article} topic={false}/>)}</ul>
        </section>
      )}
    </Page>
  );
}
