import type {Article} from "@/components/blog/article";
import type {Post} from "@/interfaces/post";
import {getAllPosts} from "@/lib/api";
import {articleFields} from "@/lib/article-fields";

export const toArticle = (post: Post): Article => ({
  slug: post.slug,
  title: post.title,
  excerpt: post.excerpt,
  date: post.date,
  cover: post.coverImage,
  coverDark: post.coverImageDark,
  ...articleFields(post.tags, post.content),
});

/**
 * All published articles, the newest first. Previews have a page, but no list shows them.
 * The date has no time, so on the same day the address decides: it starts with the time of the research.
 */
export const getArticles = (): Article[] =>
  getAllPosts()
    .filter((post) => !post.preview)
    .map(toArticle)
    .sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug));
