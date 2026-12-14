"use client";

import {format, parseISO} from "date-fns";
import {listTopics, type Article} from "@/components/blog/article";
import {ResultCount, TopicFilter} from "@/components/blog/topic-filter";
import {Page} from "@/components/blog/page";
import {useTopicFilter} from "@/components/blog/use-topic-filter";
import {headline, pageTitle, StoryLine} from "@/components/pages/magazine/parts";

export function MagazineArticles({articles}: { articles: Article[] }) {
  const {topic, setTopic, results} = useTopicFilter(articles);
  const months = Map.groupBy(results, (article) => article.date.slice(0, 7));
  return (
    <Page className="sm:pt-16">
      <h1 className={pageTitle}>Articles</h1>
      <TopicFilter topics={listTopics(articles).filter(({count}) => count > 1)} topic={topic} onChange={setTopic}/>
      <section aria-label="Results" className="flex flex-col gap-10">
        <ResultCount found={results.length} all={articles.length}/>
        {[...months].map(([month, found]) => (
          <section key={month} aria-label={month} className="flex flex-col gap-4">
            <h2 className={`${headline} text-3xl text-muted-foreground`}>{format(parseISO(`${month}-01`), "MMMM yyyy")}</h2>
            <ul className="border-b">{found.map((article) => <StoryLine key={article.slug} article={article}/>)}</ul>
          </section>
        ))}
      </section>
    </Page>
  );
}
