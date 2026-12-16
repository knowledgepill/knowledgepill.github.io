import type {Article} from "@/components/blog/article";
import type {Post} from "@/interfaces/post";
import {getAllPosts, isDraft} from "@/lib/api";
import {articleFields} from "@/lib/article-fields";

export const toArticle = (post: Post): Article => ({
  slug: post.slug,
  title: post.title,
  excerpt: post.excerpt,
  date: post.date,
  cover: post.coverImage,
  coverDark: post.coverImageDark,
  authorPicture: post.author?.picture,
  thumbnail: post.thumbnail && post.thumbnailWidth && post.thumbnailHeight
    ? {src: post.thumbnail, light: post.thumbnailLight, width: post.thumbnailWidth, height: post.thumbnailHeight}
    : undefined,
  slides: post.carousel?.length ? post.carousel : undefined,
  draft: isDraft(post) || undefined,
  infographic: post.infographic ? {light: post.infographic, dark: post.infographicDark, alt: post.infographicAlt ?? post.title} : undefined,
  ...articleFields(post.tags, post.content),
});

/**
 * All published articles, the newest first. Drafts have a page, but no list shows them.
 * The date has no time, so on the same day the address decides: it starts with the time of the research.
 */
export const getArticles = (): Article[] =>
  getAllPosts()
    .filter((post) => !isDraft(post))
    .map(toArticle)
    .sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug));
