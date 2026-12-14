"use client";

import type {MouseEvent} from "react";
import {cn} from "@/lib/utils";

/** Copies the code block next to the pressed button. */
async function copyCode(event: MouseEvent<HTMLDivElement>) {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("button[data-copy]");
  const code = button?.closest("figure")?.querySelector("code")?.textContent;
  if (!button || !code) return;
  try {
    await navigator.clipboard.writeText(code);
    button.textContent = "Copied";
  } catch {
    button.textContent = "Not copied";
  }
  setTimeout(() => { button.textContent = "Copy"; }, 2000);
}

export function ArticleBody({html, className}: { html: string; className?: string }) {
  return <div className={cn("markdown", className)} onClick={copyCode} dangerouslySetInnerHTML={{__html: html}}/>;
}
