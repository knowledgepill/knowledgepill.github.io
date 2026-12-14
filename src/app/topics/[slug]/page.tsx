import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {listTopics, topicHref} from "@/components/blog/article";
import {MagazineTopic} from "@/components/pages/magazine/topic";
import {getArticles} from "@/lib/articles";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return listTopics(getArticles()).map(({name}) => ({slug: topicHref(name).split("/").pop()!}));
}

async function findTopic({params}: Props) {
  const {slug} = await params;
  const articles = getArticles();
  const topic = listTopics(articles).find(({name}) => topicHref(name) === `/topics/${slug}`);
  return topic ? {name: topic.name, articles} : notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const {name} = await findTopic(props);
  return {title: name, description: `Articles about ${name}.`};
}

export default async function Topic(props: Props) {
  return <MagazineTopic {...await findTopic(props)}/>;
}
