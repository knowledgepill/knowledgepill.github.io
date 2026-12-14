"use client";

import {useState} from "react";
import type {Article} from "@/components/blog/article";

export function useTopicFilter(articles: Article[]) {
  const [topic, setTopic] = useState<string | null>(null);
  const results = topic ? articles.filter((article) => article.topics.includes(topic)) : articles;
  return {topic, setTopic, results};
}
