"use client";

import {useEffect, useState} from "react";
import {cn} from "@/lib/utils";
import type {Heading} from "@/lib/render-article";

/** The last heading that has passed the top of the window. */
function useActiveHeading(headings: Heading[]) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const update = () => {
      const passed = headings.filter(({id}) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 120);
      setActive(passed.at(-1)?.id ?? null);
    };
    update();
    addEventListener("scroll", update, {passive: true});
    return () => removeEventListener("scroll", update);
  }, [headings]);
  return active;
}

export function TableOfContents({headings, className}: { headings: Heading[]; className?: string }) {
  const active = useActiveHeading(headings);
  return (
    <nav aria-label="In this article" className={cn("text-sm", className)}>
      <p className="pb-2 font-semibold">In this article</p>
      <ul className="border-l">
        {headings.map(({id, text}) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={id === active ? "location" : undefined}
              className="-ml-px block border-l border-transparent py-1.5 pl-3 leading-snug text-muted-foreground hover:text-foreground aria-[current]:border-primary aria-[current]:text-foreground"
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
