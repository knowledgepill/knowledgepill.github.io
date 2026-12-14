import type {Meta, StoryObj} from "@storybook/nextjs-vite";
import {LibraryAbout} from "@/components/pages/library/about";
import {LibraryArticle} from "@/components/pages/library/article";
import {LibraryArticles} from "@/components/pages/library/articles";
import {LibraryHome} from "@/components/pages/library/home";
import {LibraryTopic} from "@/components/pages/library/topic";
import {LibraryTopics} from "@/components/pages/library/topics";
import {article, articles, body, useSampleTopic} from "./sample";

const meta = {title: "1 Card library"} satisfies Meta;
export default meta;

type Story = StoryObj;

const at = (pathname: string) => ({nextjs: {navigation: {pathname}}});

export const Home: Story = {parameters: at("/"), render: () => <LibraryHome articles={articles}/>};
export const Articles: Story = {parameters: at("/articles"), render: () => <LibraryArticles articles={articles}/>};
export const Article: Story = {
  parameters: at("/posts"),
  render: () => <LibraryArticle article={article} body={body} articles={articles}/>,
};
export const Topics: Story = {parameters: at("/topics"), render: () => <LibraryTopics articles={articles}/>};
export const Topic: Story = {
  name: "One topic",
  parameters: at("/topics/one"),
  render: function Render() {
    return <LibraryTopic name={useSampleTopic()} articles={articles}/>;
  },
};
export const About: Story = {name: "About me", parameters: at("/about"), render: () => <LibraryAbout articles={articles}/>};
