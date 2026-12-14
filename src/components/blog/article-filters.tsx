"use client";

import {SearchIcon} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle} from "@/components/ui/empty";
import {InputGroup, InputGroupAddon, InputGroupInput} from "@/components/ui/input-group";
import {ToggleGroup, ToggleGroupItem} from "@/components/ui/toggle-group";
import {cn} from "@/lib/utils";
import type {Topic} from "@/components/blog/article";

type SearchProps = { query: string; onChange: (query: string) => void; className?: string };

export function ArticleSearch({query, onChange, className}: SearchProps) {
  return (
    <InputGroup className={cn("h-10", className)}>
      <InputGroupAddon><SearchIcon/></InputGroupAddon>
      <InputGroupInput
        type="search"
        aria-label="Search articles"
        placeholder="Search by title, summary or topic"
        value={query}
        onChange={(event) => onChange(event.target.value)}
      />
    </InputGroup>
  );
}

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

export function NoResults({onReset}: { onReset: () => void }) {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyTitle>No articles found</EmptyTitle>
        <EmptyDescription>Try a shorter word, or remove the topic filter.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" onClick={onReset}>Show all articles</Button>
      </EmptyContent>
    </Empty>
  );
}
