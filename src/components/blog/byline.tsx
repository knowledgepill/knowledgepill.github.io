import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import type {Article} from "@/components/blog/article";
import {ArticleMeta} from "@/components/blog/article-meta";
import {author} from "@/content/about";

export function Byline({article}: { article: Article }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar size="lg">
        <AvatarImage src={article.authorPicture ?? author.picture} alt=""/>
        <AvatarFallback>ML</AvatarFallback>
      </Avatar>
      <div>
        <p className="text-sm font-medium">{author.name}</p>
        <ArticleMeta article={article}/>
      </div>
    </div>
  );
}
