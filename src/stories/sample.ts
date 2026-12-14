import {useSyncExternalStore} from "react";
import {listTopics, topicHref, type Article} from "@/components/blog/article";
import data from "./fixtures/articles.json";
import body from "./fixtures/article-body.json";

export const articles: Article[] = data;
export {body};
export const article = articles.find(({slug}) => slug === body.slug)!;

// The topic that was clicked last, shown by the Topic stories
let topic = "Concurrency";
const listeners = new Set<() => void>();

export function chooseTopic(path: string) {
  topic = listTopics(articles).find(({name}) => topicHref(name) === path)?.name ?? topic;
  listeners.forEach((listener) => listener());
}

export const useSampleTopic = () =>
  useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, () => topic);
