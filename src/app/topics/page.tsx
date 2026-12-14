import type {Metadata} from "next";
import {MagazineTopics} from "@/components/pages/magazine/topics";
import {getArticles} from "@/lib/articles";

export const metadata: Metadata = {title: "Topics"};

export default function Topics() {
  return <MagazineTopics articles={getArticles()}/>;
}
