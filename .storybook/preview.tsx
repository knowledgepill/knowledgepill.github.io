import {useEffect, type MouseEvent} from "react";
import {addons} from "storybook/preview-api";
import {SELECT_STORY} from "storybook/internal/core-events";
import type {Decorator, Preview} from "@storybook/nextjs-vite";
import {chooseTopic} from "../src/stories/sample";
import "../src/styles/theme.css";

const pages: [RegExp, string][] = [
  [/^\/$/, "home"],
  [/^\/articles$/, "articles"],
  [/^\/posts\//, "article"],
  [/^\/topics$/, "topics"],
  [/^\/topics\//, "topic"],
  [/^\/about$/, "about"],
];

/** Makes the links work: they open the matching page of the same look. */
const withLinks: Decorator = (Story, {id}) => {
  useEffect(() => { window.scrollTo(0, 0); }, [id]);

  const follow = (event: MouseEvent) => {
    const href = (event.target as HTMLElement).closest("a")?.getAttribute("href");
    if (href?.startsWith("#")) {
      // Storybook's frame would open the link in the window around it
      event.preventDefault();
      document.getElementById(href.slice(1))?.scrollIntoView();
      return;
    }
    const page = pages.find(([path]) => href && path.test(href))?.[1];
    if (!href || !page || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    event.stopPropagation();
    if (page === "topic") chooseTopic(href);
    const storyId = `${id.split("--")[0]}--${page}`;
    if (storyId === id) window.scrollTo(0, 0);
    else if (window.parent !== window) addons.getChannel().emit(SELECT_STORY, {storyId});
    else location.search = `?viewMode=story&id=${storyId}`;
  };

  return <div onClickCapture={follow}><Story/></div>;
};

const preview: Preview = {
  decorators: [withLinks],
  parameters: {
    layout: "fullscreen",
    nextjs: {appDirectory: true},
    // Pages adapt to the window, and the theme switch is part of the page
    viewport: {disable: true},
    backgrounds: {disable: true},
  },
};

export default preview;
