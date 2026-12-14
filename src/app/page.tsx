import {MagazineHome} from "@/components/pages/magazine/home";
import {getArticles} from "@/lib/articles";

export default function Home() {
  return <MagazineHome articles={getArticles()}/>;
}
