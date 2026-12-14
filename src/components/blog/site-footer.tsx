import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>Software development, programming languages, and technology.</p>
        <nav aria-label="Footer" className="flex gap-5">
          <Link href="/articles" className="hover:text-foreground">All articles</Link>
          <Link href="/about" className="hover:text-foreground">About me</Link>
        </nav>
      </div>
    </footer>
  );
}
