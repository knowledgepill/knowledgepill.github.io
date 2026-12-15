import Image from "next/image";
import {cn} from "@/lib/utils";
import type {Infographic} from "@/components/blog/article";

/** The whole article on one tall poster, after the text. It follows the theme, and a click opens it at full size. */
export function InfographicFigure({infographic, className}: { infographic: Infographic; className?: string }) {
  const image = {alt: infographic.alt, width: 1080, height: 1920};
  const {light, dark} = infographic;
  return (
    <figure aria-labelledby="infographic" className={cn("flex flex-col gap-4 border-t pt-8", className)}>
      <h2 id="infographic" className="font-serif text-2xl font-medium tracking-tight">The article on one page</h2>
      <a href={light} className={cn("mx-auto block w-full max-w-[36rem]", dark && "dark:hidden")}>
        <Image {...image} src={light} className="h-auto w-full rounded-sm"/>
      </a>
      {dark && <a href={dark} className="mx-auto hidden w-full max-w-[36rem] dark:block">
        <Image {...image} src={dark} className="h-auto w-full rounded-sm"/>
      </a>}
      <figcaption className="text-center text-sm text-muted-foreground">Click to open it at full size.</figcaption>
    </figure>
  );
}
