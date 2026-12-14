"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {SearchIcon} from "lucide-react";
import {buttonVariants} from "@/components/ui/button";
import {ThemeToggle} from "@/components/blog/theme-toggle";

const links = [
  {href: "/articles", label: "Articles"},
  {href: "/topics", label: "Topics"},
  {href: "/about", label: "About me"},
];

export function SiteHeader() {
  const path = usePathname() ?? "/";
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      {/* On phones the links move to a second row, so there is no menu to open */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2.5 sm:px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Knowledge Pill<span className="text-primary">.</span>
        </Link>
        <nav aria-label="Main" className="order-last flex w-full gap-5 text-sm sm:order-none sm:w-auto">
          {links.map(({href, label}) => (
            <Link
              key={href}
              href={href}
              aria-current={path.startsWith(href) ? "page" : undefined}
              className="py-1 text-muted-foreground transition-colors hover:text-foreground aria-[current]:font-medium aria-[current]:text-foreground"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/articles"
            aria-label="Search articles"
            className={buttonVariants({variant: "ghost", size: "icon-sm"})}
          >
            <SearchIcon/>
          </Link>
          <ThemeToggle/>
        </div>
      </div>
    </header>
  );
}
