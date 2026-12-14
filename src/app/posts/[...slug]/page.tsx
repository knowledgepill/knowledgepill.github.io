import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {PreviewBanner} from "@/components/blog/preview-banner";
import {MagazineArticle} from "@/components/pages/magazine/article";
import {getAllPosts, getPostBySlug} from "@/lib/api";
import {getArticles, toArticle} from "@/lib/articles";
import {renderArticle} from "@/lib/render-article";

type Props = { params: Promise<{ slug: string[] }> };

export const dynamicParams = false;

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
    robots: post.preview ? {index: false} : undefined,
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
      {post.preview && <PreviewBanner/>}
      <MagazineArticle article={toArticle(post)} body={await renderArticle(post.content)} articles={getArticles()}/>
    </>
  );
}
