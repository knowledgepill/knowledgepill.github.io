import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {DraftBanner} from "@/components/blog/draft-banner";
import {MagazineArticle} from "@/components/pages/magazine/article";
import {getAllPosts, getPostBySlug, isDraft} from "@/lib/api";
import {getArticles, toArticle} from "@/lib/articles";
import {renderArticle} from "@/lib/render-article";

type Props = { params: Promise<{ slug: string[] }> };

export const dynamicParams = false;

/** Drafts too: their address works, only the lists leave them out. */
export function generateStaticParams() {
  return getAllPosts().map((post) => ({slug: post.slug.split("/")}));
}

async function findPost({params}: Props) {
  const {slug} = await params;
  return getPostBySlug(slug.join("/")) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const post = await findPost(props);
  return {
    title: post.title,
    description: post.excerpt,
    robots: isDraft(post) ? {index: false} : undefined,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.date,
      images: post.ogImage?.url ? [post.ogImage.url] : undefined,
    },
    twitter: {card: "summary_large_image"},
  };
}

export default async function Post(props: Props) {
  const post = await findPost(props);
  return (
    <>
      {isDraft(post) && <DraftBanner/>}
      <MagazineArticle article={toArticle(post)} body={await renderArticle(post.content)} articles={getArticles()}/>
    </>
  );
}
