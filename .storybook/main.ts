import type {StorybookConfig} from "@storybook/nextjs-vite";

const config: StorybookConfig = {
  framework: "@storybook/nextjs-vite",
  stories: ["../src/stories/**/*.mdx", "../src/stories/**/*.stories.tsx"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  // Sample covers live here and not in public/, so they never end up in the blog
  staticDirs: ["./static", "../public"],
  core: {disableTelemetry: true},
};

export default config;
