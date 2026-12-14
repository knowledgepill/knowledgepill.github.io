import {profileLinks} from "@/config/links";

export function AuthorLinks({className}: { className?: string }) {
  return (
    <ul className={className}>
      {profileLinks.map(({label, href}) => (
        <li key={label}>
          <a href={href} rel="me" className="text-primary underline underline-offset-4">{label}</a>
        </li>
      ))}
    </ul>
  );
}
