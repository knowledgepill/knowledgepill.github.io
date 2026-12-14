import Link from "next/link";
import {listTopics, topicExamples, topicHref, type Article} from "@/components/blog/article";
import {Page} from "@/components/blog/page";
import {headline, pageTitle, textLink} from "@/components/pages/magazine/parts";

export function MagazineTopics({articles}: { articles: Article[] }) {
  const topics = listTopics(articles);
  const examples = topicExamples(topics);
  return (
    <Page className="gap-12 sm:pt-16">
      <h1 className={pageTitle}>Topics</h1>
      <ul className="border-b">
        {topics.filter(({count}) => count > 1).map((topic) => (
          <li key={topic.name} className="relative grid items-baseline gap-x-10 gap-y-1 border-t py-5 md:grid-cols-[1fr_1fr]">
            <h2 className={`${headline} text-3xl sm:text-4xl`}>
              <Link href={topicHref(topic.name)} className={`${textLink} after:absolute after:inset-0`}>{topic.name}</Link>
              <span className="pl-3 font-sans text-base text-muted-foreground tabular-nums">{topic.count}</span>
            </h2>
            <p className="text-muted-foreground">{examples.get(topic.name)!.title}</p>
          </li>
        ))}
      </ul>
      <section aria-labelledby="small-topics" className="flex flex-col gap-4">
        <h2 id="small-topics" className={`${headline} text-2xl`}>With one article so far</h2>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-muted-foreground">
          {topics.filter(({count}) => count === 1).map(({name}) => (
            <li key={name}><Link href={topicHref(name)} className={`${textLink} hover:text-foreground`}>{name}</Link></li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
