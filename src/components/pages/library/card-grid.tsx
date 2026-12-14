import type {Article} from "@/components/blog/article";
import {ArticleCard} from "@/components/blog/article-card";

export function CardGrid({articles}: { articles: Article[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((article) => <li key={article.slug}><ArticleCard article={article}/></li>)}
    </ul>
  );
}
