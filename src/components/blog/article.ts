export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  minutes: number;
  topics: string[];
  format?: string | null;
  cover?: string;
  coverDark?: string;
};

export type Topic = { name: string; count: number; articles: Article[] };

export const articleHref = (article: Article) => `/posts/${article.slug}`;

export const topicHref = (topic: string) =>
  `/topics/${topic.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

/** Nearly every article is about Java, so the second topic says more than the first one. */
export const mainTopic = (article: Article) =>
  article.topics.find((topic) => topic !== "Java") ?? article.topics[0] ?? "Articles";

/** All topics, the biggest first. The articles keep their order. */
export function listTopics(articles: Article[]): Topic[] {
  const topics = new Map<string, Article[]>();
  for (const article of articles) {
    for (const name of article.topics) topics.set(name, [...(topics.get(name) ?? []), article]);
  }
  return [...topics]
    .map(([name, found]) => ({name, count: found.length, articles: found}))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** One article for each topic, a different one wherever possible, so that no two topics look the same. */
export function topicExamples(topics: Topic[]): Map<string, Article> {
  const used = new Set<Article>();
  return new Map(topics.map((topic) => {
    const free = topic.articles.filter((article) => !used.has(article));
    const example = free.find((article) => mainTopic(article) === topic.name) ?? free[0] ?? topic.articles[0];
    used.add(example);
    return [topic.name, example];
  }));
}

const LABEL = /^[\d-]+|\/.*$/g;

/** Topics and the words of the address: java-equals-hashcode-contract, jpa-entity-equals-hashcode. */
const marks = (article: Article) =>
  new Set([...article.topics.map((topic) => topic.toLowerCase()), ...article.slug.replace(LABEL, "").split("-")]);

/** Articles that share topics or words. A rare word says more than one that every article has. */
export function relatedArticles(article: Article, articles: Article[], limit = 3): Article[] {
  const others = articles.filter((other) => other.slug !== article.slug).map((other) => ({other, marks: marks(other)}));
  const weight = [...marks(article)].map((mark) => ({
    mark,
    value: 1 / Math.max(1, others.filter((candidate) => candidate.marks.has(mark)).length),
  }));
  const score = (found: Set<string>) => weight.reduce((sum, {mark, value}) => sum + (found.has(mark) ? value : 0), 0);
  return others
    .sort((a, b) => score(b.marks) - score(a.marks))
    .slice(0, limit)
    .map(({other}) => other);
}

/** Every word has to appear somewhere in the title, the summary or the topics. */
export function searchArticles(articles: Article[], query: string, topic: string | null): Article[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return articles.filter((article) => {
    if (topic && !article.topics.includes(topic)) return false;
    const text = [article.title, article.excerpt, article.format, ...article.topics].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
