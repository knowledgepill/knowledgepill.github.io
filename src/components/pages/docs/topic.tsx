import Link from "next/link";
import {listTopics, type Article} from "@/components/blog/article";
import {DocsLayout, DocsRows, DocsTitle} from "@/components/pages/docs/layout";

export function DocsTopic({name, articles}: { name: string; articles: Article[] }) {
  const topics = listTopics(articles);
  const topic = topics.find((candidate) => candidate.name === name) ?? topics[0];
  return (
    <DocsLayout articles={articles} topic={topic.name}>
      <div className="flex flex-col gap-2">
        <Link href="/topics" className="w-fit text-sm text-primary hover:underline">All topics</Link>
        <DocsTitle title={topic.name}>
          <p className="text-muted-foreground tabular-nums">{topic.count === 1 ? "1 article" : `${topic.count} articles`}</p>
        </DocsTitle>
      </div>
      <section aria-label={`Articles about ${topic.name}`}>
        <h2 className="sr-only">Articles</h2>
        <DocsRows articles={topic.articles}/>
      </section>
    </DocsLayout>
  );
}
