import rehypeShiki from "@shikijs/rehype";
import type {Element, Root} from "hast";
import {toString} from "hast-util-to-string";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import {unified} from "unified";
import {SKIP, visit} from "unist-util-visit";

export type Heading = { id: string; text: string };
export type RenderedArticle = { html: string; headings: Heading[] };

const element = (tagName: string, properties: Element["properties"], children: Element["children"]): Element =>
  ({type: "element", tagName, properties, children});

/**
 * Adds what the pages need around the plain Markdown elements.
 * Uses figure and never div: the /publish check treats a div in the text as lost content.
 */
function rehypeArticle({headings}: { headings: Heading[] }) {
  return (tree: Root) => {
    let tables = 0;
    visit(tree, "element", (node, index, parent) => {
      if (!parent || index === undefined) return;

      if (node.tagName === "h2") {
        headings.push({id: String(node.properties.id), text: toString(node)});
      }

      // [1](https://...) is a reference to a source
      if (node.tagName === "a" && /^\d+$/.test(toString(node))) {
        node.properties.ariaLabel = `Source ${toString(node)}`;
        parent.children[index] = element("sup", {}, [node]);
        return SKIP;
      }

      if (node.tagName === "img") node.properties.loading = "lazy";

      if (node.tagName === "table") {
        // The empty corner of a table isn't a header of anything
        visit(node, "element", (cell) => {
          if (cell.tagName === "th" && !toString(cell).trim()) cell.tagName = "td";
        });
        parent.children[index] = element("figure", {className: ["table-scroll"], tabIndex: 0, role: "region", ariaLabel: `Table ${++tables}`}, [node]);
        return SKIP;
      }

      if (node.tagName === "pre") {
        const code = node.children.find((child): child is Element => child.type === "element" && child.tagName === "code");
        const language = /language-([\w-]+)/.exec(String(code?.properties.class ?? code?.properties.className))?.[1];
        parent.children[index] = element("figure", {className: ["code"]}, [
          element("figcaption", {}, [
            element("span", {}, [{type: "text", value: !language || language === "text" ? "output" : language}]),
            element("button", {type: "button", dataCopy: ""}, [{type: "text", value: "Copy"}]),
          ]),
          node,
        ]);
        return SKIP;
      }
    });
  };
}

/** Runs while the site is built, so readers download no highlighter. */
export async function renderArticle(markdown: string): Promise<RenderedArticle> {
  const headings: Heading[] = [];
  const result = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, {allowDangerousHtml: true})
    .use(rehypeRaw)
    .use(rehypeSlug)
    .use(rehypeShiki, {
      themes: {light: "github-light-default", dark: "github-dark-default"},
      defaultColor: false,
      defaultLanguage: "text",
      fallbackLanguage: "text",
      addLanguageClass: true,
    })
    .use(rehypeArticle, {headings})
    .use(rehypeStringify)
    .process(markdown);
  return {html: String(result), headings};
}
