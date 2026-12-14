// Tags that say what kind of article it is, not what it's about
const FORMATS = ["Screening questions", "Deep dives", "Overviews"];

/** What the pages show and the front matter doesn't have. Also used for the samples in Storybook. */
export function articleFields(tags: string[] = [], content: string) {
  const words = content.replace(/```[\s\S]*?```/g, "").split(/\s+/).length;
  return {
    minutes: Math.max(1, Math.round(words / 220)),
    topics: tags.filter((tag) => !FORMATS.includes(tag)),
    format: tags.find((tag) => FORMATS.includes(tag)) ?? null,
  };
}
