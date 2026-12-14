import Image from "next/image";
import cn from "classnames";

type Props = {
  src: string;
  srcDark?: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
};

/**
 * Shows the image that fits the theme. Both are lazy, so the browser loads only the visible one.
 */
export function ThemeImage({src, srcDark, className, ...rest}: Props) {
  if (!srcDark) {
    return <Image {...rest} src={src} className={className}/>;
  }
  return (
    <>
      <Image {...rest} src={src} className={cn(className, "dark:hidden")}/>
      <Image {...rest} src={srcDark} className={cn(className, "hidden dark:block")}/>
    </>
  );
}
