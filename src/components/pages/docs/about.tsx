import Image from "next/image";
import type {Article} from "@/components/blog/article";
import {AuthorLinks} from "@/components/blog/author-links";
import {DocsLayout, DocsRows} from "@/components/pages/docs/layout";
import {author} from "@/content/about";

export function DocsAbout({articles}: { articles: Article[] }) {
  return (
    <DocsLayout articles={articles}>
      <header className="flex items-center gap-5 border-b pb-6">
        <Image src={author.picture} alt={author.name} width={192} height={192} className="size-20 rounded-lg ring-1 ring-foreground/10"/>
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold tracking-tight">{author.name}</h1>
          <p className="text-muted-foreground">{author.role}</p>
        </div>
      </header>
      <div className="flex max-w-prose flex-col gap-4 leading-relaxed">
        <p>{author.intro}</p>
        {author.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
      <section aria-labelledby="links" className="flex flex-col gap-3">
        <h2 id="links" className="text-xl font-semibold tracking-tight">Elsewhere</h2>
        <AuthorLinks className="flex flex-wrap gap-x-5 gap-y-2"/>
      </section>
      <section aria-labelledby="newest">
        <h2 id="newest" className="pb-3 text-xl font-semibold tracking-tight">Newest articles</h2>
        <DocsRows articles={articles.slice(0, 5)}/>
      </section>
    </DocsLayout>
  );
}
