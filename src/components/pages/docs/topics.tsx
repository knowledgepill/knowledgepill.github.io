import Link from "next/link";
import {articleHref, listTopics, topicExamples, topicHref, type Article} from "@/components/blog/article";
import {DocsLayout, DocsTitle} from "@/components/pages/docs/layout";

export function DocsTopics({articles}: { articles: Article[] }) {
  const topics = listTopics(articles);
  const examples = topicExamples(topics);
  return (
    <DocsLayout articles={articles}>
      <DocsTitle title="Topics">
        <p className="text-muted-foreground">{topics.length} topics, the biggest first.</p>
      </DocsTitle>
      <ul className="border-b">
        {topics.map((topic) => (
          <li key={topic.name} className="grid gap-x-6 gap-y-1 border-t py-3 sm:grid-cols-[13rem_1fr] sm:px-2">
            <h2 className="font-medium">
              <Link href={topicHref(topic.name)} className="hover:underline">{topic.name}</Link>
              <span className="pl-2 text-sm font-normal text-muted-foreground tabular-nums">{topic.count}</span>
            </h2>
            <Link href={articleHref(examples.get(topic.name)!)} className="text-sm text-muted-foreground hover:text-foreground sm:pt-0.5">
              {examples.get(topic.name)!.title}
            </Link>
          </li>
        ))}
      </ul>
    </DocsLayout>
  );
}
