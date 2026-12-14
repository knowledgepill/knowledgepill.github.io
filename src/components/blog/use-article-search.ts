"use client";

import {useMemo, useState} from "react";
import {searchArticles, type Article} from "@/components/blog/article";

export function useArticleSearch(articles: Article[]) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string | null>(null);
  const results = useMemo(() => searchArticles(articles, query, topic), [articles, query, topic]);
  const reset = () => {
    setQuery("");
    setTopic(null);
  };
  return {query, setQuery, topic, setTopic, results, reset};
}
