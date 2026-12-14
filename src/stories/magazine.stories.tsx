import type {Meta, StoryObj} from "@storybook/nextjs-vite";
import {MagazineAbout} from "@/components/pages/magazine/about";
import {MagazineArticle} from "@/components/pages/magazine/article";
import {MagazineArticles} from "@/components/pages/magazine/articles";
import {MagazineHome} from "@/components/pages/magazine/home";
import {MagazineNotFound} from "@/components/pages/magazine/not-found";
import {MagazineTopic} from "@/components/pages/magazine/topic";
import {MagazineTopics} from "@/components/pages/magazine/topics";
import {article, articles, body, useSampleTopic} from "./sample";

const meta = {title: "3 Magazine"} satisfies Meta;
export default meta;

type Story = StoryObj;

const at = (pathname: string) => ({nextjs: {navigation: {pathname}}});

export const Home: Story = {parameters: at("/"), render: () => <MagazineHome articles={articles}/>};
export const Articles: Story = {parameters: at("/articles"), render: () => <MagazineArticles articles={articles}/>};
export const Article: Story = {
  parameters: at("/posts"),
  render: () => <MagazineArticle article={article} body={body} articles={articles}/>,
};
export const Topics: Story = {parameters: at("/topics"), render: () => <MagazineTopics articles={articles}/>};
export const Topic: Story = {
  name: "One topic",
  parameters: at("/topics/one"),
  render: function Render() {
    return <MagazineTopic name={useSampleTopic()} articles={articles}/>;
  },
};
export const About: Story = {name: "About me", parameters: at("/about"), render: () => <MagazineAbout articles={articles}/>};
export const NotFound: Story = {name: "Page not found", parameters: at("/nothing"), render: () => <MagazineNotFound articles={articles}/>};
