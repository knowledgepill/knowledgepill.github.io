"use client";

import {useState} from "react";
import {Button} from "@/components/ui/button";
import {listTopics, type Article} from "@/components/blog/article";
import {ArticleSearch, NoResults, ResultCount, TopicFilter} from "@/components/blog/article-filters";
import {Page} from "@/components/blog/page";
import {useArticleSearch} from "@/components/blog/use-article-search";
import {CardGrid} from "@/components/pages/library/card-grid";

const STEP = 12;

export function LibraryArticles({articles}: { articles: Article[] }) {
  const {query, setQuery, topic, setTopic, results, reset} = useArticleSearch(articles);
  const [limit, setLimit] = useState(STEP);
  return (
    <Page className="gap-8">
      <div className="flex flex-col gap-5">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Articles</h1>
        <ArticleSearch query={query} onChange={(next) => { setQuery(next); setLimit(STEP); }} className="max-w-xl"/>
        <TopicFilter
          topics={listTopics(articles).filter(({count}) => count > 1)}
          topic={topic}
          onChange={(next) => { setTopic(next); setLimit(STEP); }}
        />
      </div>
      <section aria-label="Results" className="flex flex-col gap-4">
        <h2 className="sr-only">Results</h2>
        <ResultCount found={results.length} all={articles.length}/>
        {results.length > 0 ? <CardGrid articles={results.slice(0, limit)}/> : <NoResults onReset={reset}/>}
        {results.length > limit && (
          <Button variant="outline" size="lg" className="mt-4 self-center px-5" onClick={() => setLimit(limit + STEP)}>
            Show {Math.min(STEP, results.length - limit)} more
          </Button>
        )}
      </section>
    </Page>
  );
}
