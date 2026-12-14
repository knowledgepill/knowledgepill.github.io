"use client";

import {ToggleGroup, ToggleGroupItem} from "@/components/ui/toggle-group";
import {cn} from "@/lib/utils";
import type {Topic} from "@/components/blog/article";

type FilterProps = { topics: Topic[]; topic: string | null; onChange: (topic: string | null) => void; className?: string };

/** A click on the active topic shows all articles again. */
export function TopicFilter({topics, topic, onChange, className}: FilterProps) {
  return (
    <ToggleGroup
      aria-label="Filter by topic"
      variant="outline"
      size="sm"
      className={cn("w-full flex-wrap", className)}
      value={topic ? [topic] : []}
      onValueChange={([next]) => onChange(next ?? null)}
    >
      {topics.map(({name, count}) => (
        <ToggleGroupItem
          key={name}
          value={name}
          className="aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:text-accent-foreground"
        >
          {name}
          <span className="tabular-nums opacity-75">{count}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function ResultCount({found, all}: { found: number; all: number }) {
  return (
    <p role="status" className="text-sm text-muted-foreground tabular-nums">
      {found === all ? `${all} articles` : `${found} of ${all} articles`}
    </p>
  );
}
