import Avatar from "./avatar";
import DateFormatter from "./date-formatter";
import {PostTitle} from "@/components/post-title";
import {type Author} from "@/interfaces/author";
import CoverImage from "@/components/cover-image";

type Props = {
  title: string;
  coverImage: string;
  coverImageDark?: string;
  date: string;
  author: Author;
};

export function PostHeader({title, coverImage, coverImageDark, date, author}: Props) {
  return (
    <>
      <PostTitle>{title}</PostTitle>

      {coverImage && (
        <div className="mb-4">
          <CoverImage title={title} src={coverImage} srcDark={coverImageDark} />
        </div>
      )}

      <div className="flex mb-10 gap-4 items-center">
        <div className="inline-block">
          <Avatar name={author.name} picture={author.picture}/>
        </div>
        <div className="inline-block text-gray-300 dark:text-slate-600">/</div>
        <div className="inline-block text-sm">
          <DateFormatter dateString={date}/>
        </div>
      </div>

    </>
  );
}
