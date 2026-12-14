import type {Meta, StoryObj} from "@storybook/nextjs-vite";
import {DocsAbout} from "@/components/pages/docs/about";
import {DocsArticle} from "@/components/pages/docs/article";
import {DocsArticles} from "@/components/pages/docs/articles";
import {DocsHome} from "@/components/pages/docs/home";
import {DocsTopic} from "@/components/pages/docs/topic";
import {DocsTopics} from "@/components/pages/docs/topics";
import {article, articles, body, useSampleTopic} from "./sample";

const meta = {title: "2 Documentation"} satisfies Meta;
export default meta;

type Story = StoryObj;

const at = (pathname: string) => ({nextjs: {navigation: {pathname}}});

export const Home: Story = {parameters: at("/"), render: () => <DocsHome articles={articles}/>};
export const Articles: Story = {parameters: at("/articles"), render: () => <DocsArticles articles={articles}/>};
export const Article: Story = {
  parameters: at("/posts"),
  render: () => <DocsArticle article={article} body={body} articles={articles}/>,
};
export const Topics: Story = {parameters: at("/topics"), render: () => <DocsTopics articles={articles}/>};
export const Topic: Story = {
  name: "One topic",
  parameters: at("/topics/one"),
  render: function Render() {
    return <DocsTopic name={useSampleTopic()} articles={articles}/>;
  },
};
export const About: Story = {name: "About me", parameters: at("/about"), render: () => <DocsAbout articles={articles}/>};
