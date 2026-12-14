import type {Metadata} from "next";
import {MagazineArticles} from "@/components/pages/magazine/articles";
import {getArticles} from "@/lib/articles";

export const metadata: Metadata = {title: "Articles"};

export default function Articles() {
  return <MagazineArticles articles={getArticles()}/>;
}
