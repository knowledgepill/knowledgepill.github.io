import Image from "next/image";
import {cn} from "@/lib/utils";
import type {Article} from "@/components/blog/article";

type Props = {
  article: Article;
  /** "full" shows the whole cover, "diagram" only its right half, without the title */
  crop?: "full" | "diagram";
  className?: string;
};

/*
 * Covers are 2000 x 860. The diagram is the part at 1023,95 with the size 926 x 694.
 * The percentages below are that part, so cards need no images of their own.
 */
const crops = {
  full: {box: "aspect-[2000/860]", image: "inset-0 size-full"},
  diagram: {box: "aspect-[926/694]", image: "top-[-13.69%] left-[-110.48%] h-auto w-[215.98%] max-w-none"},
};

/** Decorative: the title always stands next to it as text. Lazy, so only the visible theme loads. */
export function Cover({article, crop = "diagram", className}: Props) {
  if (!article.cover) return null;
  const {box, image} = crops[crop];
  const size = {alt: "", width: 1600, height: 688};
  return (
    <div className={cn("relative overflow-hidden bg-muted", box, className)}>
      <Image {...size} src={article.cover} className={cn("absolute", image, article.coverDark && "dark:hidden")}/>
      {article.coverDark && (
        <Image {...size} src={article.coverDark} className={cn("absolute hidden dark:block", image)}/>
      )}
    </div>
  );
}
