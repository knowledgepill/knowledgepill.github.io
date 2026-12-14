import Link from "next/link";
import type {Article} from "@/components/blog/article";
import {Page} from "@/components/blog/page";
import {headline, pageTitle, Story} from "@/components/pages/magazine/parts";

export function MagazineNotFound({articles}: { articles: Article[] }) {
  return (
    <Page className="gap-14 sm:pt-16">
      <header className="flex flex-col gap-5">
        <p className="text-sm text-primary">404</p>
        <h1 className={pageTitle}>Page not found</h1>
        <p className="max-w-prose font-serif text-xl leading-snug text-muted-foreground">
          There&apos;s nothing at this address. The link may be old or have a typo.
        </p>
        <p className="flex flex-wrap gap-x-6 gap-y-2 text-primary">
          <Link href="/articles" className="underline underline-offset-4">Search all articles</Link>
          <Link href="/" className="underline underline-offset-4">Go to the home page</Link>
        </p>
      </header>
      <section aria-labelledby="newest" className="flex flex-col gap-8 border-t pt-8">
        <h2 id="newest" className={`${headline} text-3xl`}>Newest articles</h2>
        <div className="grid gap-x-10 gap-y-10 md:grid-cols-3">
          {articles.slice(0, 3).map((article) => <Story key={article.slug} article={article}/>)}
        </div>
      </section>
    </Page>
  );
}
