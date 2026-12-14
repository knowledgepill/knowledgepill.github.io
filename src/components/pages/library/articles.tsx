"use client";

import {useState} from "react";
import {Button} from "@/components/ui/button";
import {listTopics, type Article} from "@/components/blog/article";
import {ResultCount, TopicFilter} from "@/components/blog/topic-filter";
import {Page} from "@/components/blog/page";
import {useTopicFilter} from "@/components/blog/use-topic-filter";
import {CardGrid} from "@/components/pages/library/card-grid";

const STEP = 12;

export function LibraryArticles({articles}: { articles: Article[] }) {
  const {topic, setTopic, results} = useTopicFilter(articles);
  const [limit, setLimit] = useState(STEP);
  return (
    <Page className="gap-8">
      <div className="flex flex-col gap-5">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Articles</h1>
        <TopicFilter
          topics={listTopics(articles).filter(({count}) => count > 1)}
          topic={topic}
          onChange={(next) => { setTopic(next); setLimit(STEP); }}
        />
      </div>
      <section aria-label="Results" className="flex flex-col gap-4">
        <h2 className="sr-only">Results</h2>
        <ResultCount found={results.length} all={articles.length}/>
        <CardGrid articles={results.slice(0, limit)}/>
        {results.length > limit && (
          <Button variant="outline" size="lg" className="mt-4 self-center px-5" onClick={() => setLimit(limit + STEP)}>
            Show {Math.min(STEP, results.length - limit)} more
          </Button>
        )}
      </section>
    </Page>
  );
}
