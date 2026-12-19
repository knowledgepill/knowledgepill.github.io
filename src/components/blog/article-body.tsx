"use client";

import {type MouseEvent, useRef, useState} from "react";
import {cn} from "@/lib/utils";

/** Copies the code block next to the pressed button. */
async function copyCode(button: HTMLButtonElement) {
  const code = button.closest("figure")?.querySelector("code")?.textContent;
  if (!code) return;
  try {
    await navigator.clipboard.writeText(code);
    button.textContent = "Copied";
  } catch {
    button.textContent = "Not copied";
  }
  setTimeout(() => { button.textContent = "Copy"; }, 2000);
}

type Zoomed = { src: string; alt: string };

/** Diagrams are SVGs; the address may end with a query or a fragment. */
const isSvg = (src: string) => new URL(src, "http://x").pathname.endsWith(".svg");

export function ArticleBody({html, className}: { html: string; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoomed, setZoomed] = useState<Zoomed | null>(null);

  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const button = target.closest<HTMLButtonElement>("button[data-copy]");
    if (button) return void copyCode(button);
    // A picture in the text opens full size, unless it is already a link
    if (target instanceof HTMLImageElement && !target.closest("a")) {
      setZoomed({src: target.currentSrc || target.src, alt: target.alt});
      dialog.current?.showModal();
    }
  };

  return (
    <>
      <div className={cn("markdown", className)} onClick={onClick} dangerouslySetInnerHTML={{__html: html}}/>
      {/* Any click or Escape closes it */}
      <dialog
        ref={dialog}
        aria-label={zoomed?.alt || "Picture"}
        onClick={() => dialog.current?.close()}
        onClose={() => setZoomed(null)}
        className="m-auto max-h-none outline-none max-w-none cursor-zoom-out bg-transparent p-0 backdrop:bg-black/80"
      >
        {zoomed && <img src={zoomed.src} alt={zoomed.alt} className={cn("max-h-[92vh] w-[min(94vw,100rem)] rounded-lg bg-white object-contain p-3",
          /* SVG diagrams: the same dark version as in the article (article.css) */
          isSvg(zoomed.src) && "dark:[filter:var(--diagram-dark)]")}/>}
      </dialog>
    </>
  );
}
