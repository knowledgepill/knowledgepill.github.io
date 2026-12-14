import Link from "next/link";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {listTopics, topicExamples, topicHref, type Article} from "@/components/blog/article";
import {Cover} from "@/components/blog/cover";
import {Page} from "@/components/blog/page";
import {TopicLinks} from "@/components/blog/topic-links";

export function LibraryTopics({articles}: { articles: Article[] }) {
  const topics = listTopics(articles);
  const examples = topicExamples(topics);
  const small = topics.filter(({count}) => count === 1);
  return (
    <Page>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Topics</h1>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {topics.filter(({count}) => count > 1).map((topic) => (
          <li key={topic.name}>
            <Card className="relative h-full pt-0 transition-shadow hover:ring-primary/60">
              <Cover article={examples.get(topic.name)!}/>
              <CardHeader>
                <CardTitle>
                  <h2 className="text-lg font-semibold">
                    <Link href={topicHref(topic.name)} className="after:absolute after:inset-0">{topic.name}</Link>
                  </h2>
                </CardTitle>
                <CardDescription className="tabular-nums">{topic.count} articles</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="line-clamp-2 text-muted-foreground">{examples.get(topic.name)!.title}</p>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
      <section aria-labelledby="small-topics" className="flex flex-col gap-4">
        <h2 id="small-topics" className="text-xl font-semibold tracking-tight">With one article so far</h2>
        <TopicLinks topics={small}/>
      </section>
    </Page>
  );
}
