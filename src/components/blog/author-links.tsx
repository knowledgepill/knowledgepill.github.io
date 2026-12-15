import {BrandIcon} from "@/components/blog/brand-icons";
import {profileLinks} from "@/config/links";

export function AuthorLinks({className}: { className?: string }) {
  return (
    <ul className={className}>
      {profileLinks.map(({label, href}) => (
        <li key={label}>
          <a href={href} rel="me" className="inline-flex items-center gap-2 text-primary">
            <BrandIcon label={label} className="size-4 shrink-0"/>
            <span className="underline underline-offset-4">{label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
