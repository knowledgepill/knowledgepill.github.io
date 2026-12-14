"use client";

import {listTopics, type Article} from "@/components/blog/article";
import {ResultCount, TopicFilter} from "@/components/blog/topic-filter";
import {useTopicFilter} from "@/components/blog/use-topic-filter";
import {DocsLayout, DocsRows, DocsTitle} from "@/components/pages/docs/layout";

export function DocsArticles({articles}: { articles: Article[] }) {
  const {topic, setTopic, results} = useTopicFilter(articles);
  return (
    <DocsLayout articles={articles}>
      <DocsTitle title="Articles"/>
      {/* Wide screens have the topics on the left */}
      <TopicFilter topics={listTopics(articles).filter(({count}) => count > 1)} topic={topic} onChange={setTopic} className="lg:hidden"/>
      <section aria-label="Results" className="flex flex-col gap-3">
        <h2 className="sr-only">Results</h2>
        <ResultCount found={results.length} all={articles.length}/>
        <DocsRows articles={results}/>
      </section>
    </DocsLayout>
  );
}
