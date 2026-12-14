// Makes the sample data for Storybook from the finished articles in research/.
// Run: node .storybook/make-samples.mjs <path to research>
import fs from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";
import matter from "gray-matter";
import {articleFields} from "../src/lib/article-fields.ts";
import {renderArticle} from "../src/lib/render-article.ts";

const research = process.argv[2];
if (!research) throw new Error("Give the path to the research folder");
const require = createRequire(import.meta.url);
const sharp = require(require.resolve("sharp", {paths: [fs.realpathSync("node_modules/next")]}));

// These articles come first within one day
const FIRST = [
  "20261212-231303-java-equals-hashcode-contract-mutable-keys",
  "20261214-030524-virtual-threads-scarce-resources",
  "20261214-002439-resilience-timeouts-retries-circuit-breaker",
  "20261214-031913-jvm-heap-sizing-containers-gc-choice",
  "20261213-070000-kafka-partitions-ordering-exactly-once",
  "20261213-031500-java-deadlock-detection-prevention",
  "20261214-002447-keyset-pagination-large-tables",
  "20261214-082135-transactional-silent-failures",
  "20261212-231303-java-object-memory-layout-autoboxing-cost",
  "20261213-050000-reactive-streams-backpressure-strategies",
  "20261213-090000-java-p99-tail-latency-diagnosis",
  "20261212-233805-java-garbage-collectors-g1-zgc-shenandoah",
  "20261213-070000-spring-aop-proxies-self-invocation-cglib",
];

const covers = ".storybook/static/samples";
fs.mkdirSync(covers, {recursive: true});
const articles = [];

for (const run of fs.readdirSync(research).sort()) {
  const output = path.join(research, run, "output");
  const file = path.join(output, "blog-post.md");
  if (!fs.existsSync(file) || !fs.existsSync(path.join(output, "headers/flat-light/cover.png"))) continue;
  let parsed;
  try {
    parsed = matter(fs.readFileSync(file, "utf8"), {});
  } catch (error) {
    console.warn(`Skipped ${run}: ${error.reason}`);
    continue;
  }
  const {data, content} = parsed;
  const article = {
    slug: `${run}/blog-post`,
    title: data.title,
    excerpt: data.excerpt,
    date: data.date instanceof Date ? data.date.toISOString() : data.date,
    ...articleFields(data.tags, content),
  };
  for (const theme of ["light", "dark"]) {
    const name = `${run}-${theme}.webp`;
    await sharp(path.join(output, `headers/flat-${theme}/cover.png`)).resize(1600).webp({quality: 78}).toFile(path.join(covers, name));
    article[theme === "light" ? "cover" : "coverDark"] = `/samples/${name}`;
  }
  articles.push(article);
}

const rank = (a) => {
  const place = FIRST.indexOf(a.slug.split("/")[0]);
  return place < 0 ? FIRST.length : place;
};
const day = (a) => a.date.slice(0, 10);
articles.sort((a, b) => day(b).localeCompare(day(a)) || rank(a) - rank(b) || (a.slug < b.slug ? 1 : -1));
fs.writeFileSync("src/stories/fixtures/articles.json", JSON.stringify(articles, null, 2) + "\n");

// The article page shows this one. It's already in the blog, so its diagrams are in public/.
const SAMPLE = "20261212-231303-java-equals-hashcode-contract-mutable-keys/blog-post";
const {content} = matter(fs.readFileSync(`_posts/${SAMPLE}.md`, "utf8"));
const sample = {slug: SAMPLE, ...(await renderArticle(content))};
fs.writeFileSync("src/stories/fixtures/article-body.json", JSON.stringify(sample, null, 2) + "\n");
console.log(`${articles.length} articles, sample article with ${sample.headings.length} sections`);
