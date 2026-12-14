import {format, parseISO} from "date-fns";
import type {Article} from "@/components/blog/article";

export function ArticleMeta({article}: { article: Article }) {
  return (
    <p className="text-sm text-muted-foreground tabular-nums">
      <time dateTime={article.date}>{format(parseISO(article.date.slice(0, 10)), "MMMM d, yyyy")}</time>
      {" · "}
      {article.minutes} min read
    </p>
  );
}
