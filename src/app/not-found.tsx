import type {Metadata} from "next";
import {MagazineNotFound} from "@/components/pages/magazine/not-found";
import {getArticles} from "@/lib/articles";

export const metadata: Metadata = {title: "Page not found"};

export default function NotFound() {
  return <MagazineNotFound articles={getArticles()}/>;
}
