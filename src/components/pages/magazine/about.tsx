import Image from "next/image";
import type {Article} from "@/components/blog/article";
import {AuthorLinks} from "@/components/blog/author-links";
import {Page} from "@/components/blog/page";
import {headline, pageTitle, Story} from "@/components/pages/magazine/parts";
import {author} from "@/content/about";

export function MagazineAbout({articles}: { articles: Article[] }) {
  return (
    <Page className="gap-14 sm:pt-16">
      <header className="flex flex-col gap-4">
        <h1 className={pageTitle}>{author.name}</h1>
        <p className="text-lg text-primary">{author.role}</p>
      </header>
      <section aria-label="Biography" className="grid gap-x-14 gap-y-8 md:grid-cols-[1fr_20rem]">
        <div className="flex max-w-2xl flex-col gap-6 font-serif text-xl leading-relaxed">
          <p className="text-2xl leading-snug sm:text-3xl">{author.intro}</p>
          {author.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
        <div className="flex flex-col gap-5 max-md:order-first">
          <Image src={author.picture} alt={author.name} width={640} height={640} className="corner-cut w-40 md:w-full"/>
          <AuthorLinks className="flex flex-wrap gap-x-5 gap-y-2 md:flex-col"/>
        </div>
      </section>
      <section aria-labelledby="newest" className="flex flex-col gap-8 border-t pt-8">
        <h2 id="newest" className={`${headline} text-3xl`}>Newest articles</h2>
        <div className="grid gap-x-10 gap-y-10 md:grid-cols-3">
          {articles.slice(0, 3).map((article) => <Story key={article.slug} article={article}/>)}
        </div>
      </section>
    </Page>
  );
}
