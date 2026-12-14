import Link from "next/link";
import {Badge} from "@/components/ui/badge";
import {topicHref, type Topic} from "@/components/blog/article";

export function TopicLinks({topics}: { topics: Topic[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {topics.map(({name, count}) => (
        <li key={name}>
          <Badge variant="secondary" className="h-7 px-3" render={<Link href={topicHref(name)}/>}>
            {name}
            <span className="text-muted-foreground tabular-nums">{count}</span>
          </Badge>
        </li>
      ))}
    </ul>
  );
}
