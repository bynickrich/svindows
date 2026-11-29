import type { StorybookConfig } from '@storybook/sveltekit';
import type { PluginOption } from 'vite';

/** Drops the Svelte devtools plugins, which arrive as (possibly nested) arrays. */
const withoutSvelteDevtools = (plugins: PluginOption[]): PluginOption[] =>
  plugins
    .map((plugin) => (Array.isArray(plugin) ? withoutSvelteDevtools(plugin) : plugin))
    .filter(
      (plugin) =>
        !(plugin && typeof plugin === 'object' && 'name' in plugin && plugin.name.startsWith('vite-devtools-svelte'))
    );

const config: StorybookConfig = {
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|ts|svelte)"
  ],
  "addons": [
    "@storybook/addon-svelte-csf",
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    // Forces :hover / :active / :focus-visible so those states can have their own stories.
    "storybook-addon-pseudo-states"
  ],
  "framework": "@storybook/sveltekit",

  // Vite DevTools (and the Svelte devtools plugin) don't work inside Storybook's dev server.
  // Their server passes Node's flat raw-header array to res.writeHead, and the
  // @polka/compression middleware Storybook bundles loops over it as an object, so gzipped
  // responses get headers named "0", "1", ... and lose Content-Type. Chrome then refuses
  // /__devtools/embedded.js ("Failed to load module script ... MIME type of \"\"").
  // Turn them off here only; `pnpm dev` keeps them.
  viteFinal(config) {
    config.devtools = false;
    config.plugins = withoutSvelteDevtools(config.plugins ?? []);
    return config;
  }
};
export default config;