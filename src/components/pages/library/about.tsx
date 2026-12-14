import Image from "next/image";
import {listTopics, type Article} from "@/components/blog/article";
import {AuthorLinks} from "@/components/blog/author-links";
import {Page} from "@/components/blog/page";
import {TopicLinks} from "@/components/blog/topic-links";
import {CardGrid} from "@/components/pages/library/card-grid";
import {author} from "@/content/about";

export function LibraryAbout({articles}: { articles: Article[] }) {
  return (
    <Page className="gap-14">
      <section className="grid gap-8 md:grid-cols-[18rem_1fr] md:gap-12">
        <Image src={author.picture} alt={author.name} width={576} height={576} className="w-40 rounded-xl ring-1 ring-foreground/10 md:w-full"/>
        <div className="flex max-w-2xl flex-col gap-5">
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{author.name}</h1>
            <p className="text-lg text-primary">{author.role}</p>
          </div>
          <p className="text-lg">{author.intro}</p>
          {author.paragraphs.map((paragraph) => <p key={paragraph} className="leading-relaxed text-muted-foreground">{paragraph}</p>)}
          <AuthorLinks className="flex flex-wrap gap-x-5 gap-y-2"/>
        </div>
      </section>
      <section aria-labelledby="write" className="flex flex-col gap-4">
        <h2 id="write" className="text-xl font-semibold tracking-tight">What I write about</h2>
        <TopicLinks topics={listTopics(articles).slice(0, 14)}/>
      </section>
      <section aria-labelledby="newest" className="flex flex-col gap-5">
        <h2 id="newest" className="text-xl font-semibold tracking-tight">Newest articles</h2>
        <CardGrid articles={articles.slice(0, 3)}/>
      </section>
    </Page>
  );
}
