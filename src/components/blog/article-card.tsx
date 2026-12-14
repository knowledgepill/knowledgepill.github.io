import Link from "next/link";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {articleHref, mainTopic, type Article} from "@/components/blog/article";
import {ArticleMeta} from "@/components/blog/article-meta";
import {Cover} from "@/components/blog/cover";

export function ArticleCard({article}: { article: Article }) {
  return (
    <Card className="group relative h-full pt-0 transition-shadow hover:ring-primary/60">
      <Cover article={article}/>
      <CardHeader>
        <p className="text-sm font-medium text-primary">{mainTopic(article)}</p>
        <CardTitle>
          <h3 className="text-lg leading-snug font-semibold text-balance">
            {/* The link covers the whole card */}
            <Link href={articleHref(article)} className="after:absolute after:inset-0">
              {article.title}
            </Link>
          </h3>
        </CardTitle>
        <CardDescription className="line-clamp-3">{article.excerpt}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto">
        <ArticleMeta article={article}/>
      </CardContent>
    </Card>
  );
}
