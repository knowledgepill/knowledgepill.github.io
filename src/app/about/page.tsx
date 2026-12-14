import type {Metadata} from "next";
import {MagazineAbout} from "@/components/pages/magazine/about";
import {getArticles} from "@/lib/articles";

export const metadata: Metadata = {title: "About me"};

export default function About() {
  return <MagazineAbout articles={getArticles()}/>;
}
