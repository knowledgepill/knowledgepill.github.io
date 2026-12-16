import {type Author} from "./author";

export type Post = {
  slug: string;
  title: string;
  date: string;
  coverImage: string;
  coverImageDark?: string;
  /** The article's own picture, shown instead of the cover. Its size gives the frame its shape. */
  thumbnail?: string;
  thumbnailLight?: string;
  thumbnailWidth?: number;
  thumbnailHeight?: number;
  /** LinkedIn carousel slides: shown instead of the cover on the article page. */
  carousel?: { src: string; alt: string }[];
  /** One-page poster of the article, shown after the text. */
  infographic?: string;
  infographicDark?: string;
  infographicAlt?: string;
  author: Author;
  excerpt: string;
  ogImage: {
    url: string;
  };
  content: string;
  tags: string[];
  /** A draft has a page at its address, but no list shows it. Without the field the post is published. */
  status?: "draft" | "published";
};
