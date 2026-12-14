import Link from "next/link";
import {listTopics, type Article} from "@/components/blog/article";
import {Page} from "@/components/blog/page";
import {TopicLinks} from "@/components/blog/topic-links";
import {CardGrid} from "@/components/pages/library/card-grid";

export function LibraryTopic({name, articles}: { name: string; articles: Article[] }) {
  const topics = listTopics(articles);
  const topic = topics.find((candidate) => candidate.name === name) ?? topics[0];
  return (
    <Page>
      <header className="flex flex-col gap-2">
        <Link href="/topics" className="w-fit text-sm font-medium text-primary hover:underline">All topics</Link>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{topic.name}</h1>
        <p className="text-muted-foreground tabular-nums">{topic.count === 1 ? "1 article" : `${topic.count} articles`}</p>
      </header>
      <section aria-label={`Articles about ${topic.name}`}>
        <h2 className="sr-only">Articles</h2>
        <CardGrid articles={topic.articles}/>
      </section>
      <section aria-labelledby="other-topics" className="flex flex-col gap-4">
        <h2 id="other-topics" className="text-xl font-semibold tracking-tight">Other topics</h2>
        <TopicLinks topics={topics.filter((other) => other !== topic && other.count > 1)}/>
      </section>
    </Page>
  );
}
