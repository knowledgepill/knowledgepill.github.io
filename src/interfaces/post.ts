import {type Author} from "./author";

export type Post = {
  slug: string;
  title: string;
  date: string;
  coverImage: string;
  coverImageDark?: string;
  previewImage?: string;
  previewImageDark?: string;
  author: Author;
  excerpt: string;
  ogImage: {
    url: string;
  };
  content: string;
  tags: string[];
  preview?: boolean;
};
