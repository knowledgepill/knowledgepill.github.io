import Link from "next/link";
import {listTopics, mainTopic, topicHref, type Article} from "@/components/blog/article";
import {TopicLinks} from "@/components/blog/topic-links";
import {DocsLayout, DocsRows, DocsTitle} from "@/components/pages/docs/layout";

const PER_TOPIC = 5;

/** Look 2: everything on one page, sorted by topic, no pictures. */
export function DocsHome({articles}: { articles: Article[] }) {
  const topics = listTopics(articles);
  const earlier = articles.slice(PER_TOPIC);
  const groups = topics
    .map((topic) => ({...topic, articles: earlier.filter((article) => mainTopic(article) === topic.name)}))
    .filter((group) => group.name !== "Java" && group.articles.length > 1);

  return (
    <DocsLayout articles={articles}>
      <DocsTitle title={`${articles.length} articles on Java and the systems around it`}>
        <p className="max-w-prose text-muted-foreground">Software development, programming languages, and technology.</p>
        {/* Narrow screens have no room for the sidebar */}
        <div className="pt-2 lg:hidden"><TopicLinks topics={topics.slice(0, 10)}/></div>
      </DocsTitle>

      <section aria-labelledby="newest">
        <h2 id="newest" className="pb-3 text-xl font-semibold tracking-tight">Newest</h2>
        <DocsRows articles={articles.slice(0, PER_TOPIC)}/>
      </section>

      {groups.map((group) => (
        <section key={group.name} aria-label={group.name} className="pt-3">
          <div className="flex items-baseline justify-between gap-4 pb-3">
            <h2 className="text-xl font-semibold tracking-tight">{group.name}</h2>
            <Link href={topicHref(group.name)} className="text-sm text-primary hover:underline">All {group.count}</Link>
          </div>
          <DocsRows articles={group.articles.slice(0, PER_TOPIC)}/>
        </section>
      ))}
    </DocsLayout>
  );
}
