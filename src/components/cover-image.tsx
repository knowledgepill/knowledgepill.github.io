import cn from "classnames";
import Link from "next/link";
import {ThemeImage} from "@/components/theme-image";

type Props = {
  title: string;
  src: string;
  srcDark?: string;
  slug?: string;
  square?: boolean;
};

const CoverImage = ({ title, src, srcDark, slug, square = false }: Props) => {
  const image = (
    <ThemeImage
      src={src}
      srcDark={srcDark}
      alt={`Cover Image for ${title}`}
      className={cn("w-full", {
        "hover:shadow-lg transition-shadow duration-200": slug,
      })}
      width={700}
      height={square ? 700 : 300}
    />
  );
  return (
    <div className="sm:mx-0">
      {slug ? (
        <Link href={`/posts/${slug}`} aria-label={title}>
          {image}
        </Link>
      ) : (
        image
      )}
    </div>
  );
};

export default CoverImage;
