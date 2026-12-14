import type {ReactNode} from "react";
import {cn} from "@/lib/utils";
import {SiteFooter} from "@/components/blog/site-footer";
import {SiteHeader} from "@/components/blog/site-header";

export function Page({children, className}: { children: ReactNode; className?: string }) {
  return (
    <>
      <SiteHeader/>
      <main className={cn("mx-auto flex max-w-6xl flex-col gap-10 px-4 pt-8 sm:px-6 sm:pt-12", className)}>{children}</main>
      <SiteFooter/>
    </>
  );
}
