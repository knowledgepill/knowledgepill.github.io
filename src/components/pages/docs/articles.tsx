"use client";

import {listTopics, type Article} from "@/components/blog/article";
import {ArticleSearch, NoResults, ResultCount, TopicFilter} from "@/components/blog/article-filters";
import {useArticleSearch} from "@/components/blog/use-article-search";
import {DocsLayout, DocsRows, DocsTitle} from "@/components/pages/docs/layout";

export function DocsArticles({articles}: { articles: Article[] }) {
  const {query, setQuery, topic, setTopic, results, reset} = useArticleSearch(articles);
  return (
    <DocsLayout articles={articles}>
      <DocsTitle title="Articles"/>
      <div className="flex flex-col gap-4">
        <ArticleSearch query={query} onChange={setQuery}/>
        {/* Wide screens have the topics on the left */}
        <TopicFilter topics={listTopics(articles).filter(({count}) => count > 1)} topic={topic} onChange={setTopic} className="lg:hidden"/>
      </div>
      <section aria-label="Results" className="flex flex-col gap-3">
        <h2 className="sr-only">Results</h2>
        <ResultCount found={results.length} all={articles.length}/>
        {results.length > 0 ? <DocsRows articles={results}/> : <NoResults onReset={reset}/>}
      </section>
    </DocsLayout>
  );
}
