"use client";

import Image from "next/image";
import {useRef, useState} from "react";
import {ChevronLeft, ChevronRight} from "lucide-react";
import {cn} from "@/lib/utils";
import type {Slide} from "@/components/blog/article";

/**
 * The LinkedIn carousel of the article, in the place of the cover. One slide at a time: buttons, swipe (the strip scrolls and snaps)
 * and the arrow keys once the strip has focus. The slides are dark in both themes, like the carousel on LinkedIn.
 */
export function Carousel({slides, className}: { slides: Slide[]; className?: string }) {
  const strip = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  // Where the strip is going: a second click or key press during the smooth scroll moves on from there, not from the slide on screen
  const target = useRef(0);

  const show = (index: number) => {
    const element = strip.current;
    if (!element) return;
    const next = Math.max(0, Math.min(slides.length - 1, index));
    target.current = next;
    element.scrollTo({left: next * element.clientWidth, behavior: "smooth"});
  };
  const position = () => {
    const element = strip.current;
    return element ? Math.round(element.scrollLeft / element.clientWidth) : 0;
  };
  const button = "flex size-10 items-center justify-center rounded-full border bg-background text-foreground hover:bg-muted disabled:pointer-events-none disabled:opacity-40";

  return (
    <section aria-roledescription="carousel" aria-label="Slides" className={cn("mx-auto flex w-full max-w-[36rem] flex-col gap-3", className)}>
      <div
        ref={strip}
        onScroll={() => setCurrent(position())}
        onScrollEnd={() => (target.current = position())}
        onKeyDown={(event) => {
          const step = {ArrowLeft: -1, ArrowRight: 1}[event.key];
          if (!step) return;
          event.preventDefault();
          show(target.current + step);
        }}
        tabIndex={0}
        className="flex aspect-[4/5] snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-sm bg-muted [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-primary [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, index) => (
          <div key={slide.src} aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}`} className="w-full shrink-0 snap-start">
            <Image src={slide.src} alt={slide.alt} width={1080} height={1350} priority={index === 0} loading={index === 0 ? undefined : "lazy"} className="size-full"/>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => show(target.current - 1)} disabled={current === 0} aria-label="Previous slide" className={button}>
          <ChevronLeft className="size-5"/>
        </button>
        <p aria-live="polite" className="text-sm tabular-nums text-muted-foreground">{current + 1} / {slides.length}</p>
        <button type="button" onClick={() => show(target.current + 1)} disabled={current === slides.length - 1} aria-label="Next slide" className={button}>
          <ChevronRight className="size-5"/>
        </button>
      </div>
    </section>
  );
}
