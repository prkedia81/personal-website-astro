// @ts-check
import { defineConfig, envField } from "astro/config";
import tailwind from "@astrojs/tailwind";
import sitemap from "@astrojs/sitemap";
import prefetch from "@astrojs/prefetch";
import react from "@astrojs/react";
import partytown from "@astrojs/partytown";
import compress from "astro-compress";

import preload from "astro-preload";

// https://astro.build/config
export default defineConfig({
  env: {
    schema: {
      NODE_ENV: envField.string({ context: "server", access: "public" }),
      NOTION_KEY: envField.string({ context: "server", access: "secret" }),
      NOTION_TAG_ID: envField.string({ context: "server", access: "public" }),
      NOTION_BLOG_ID: envField.string({ context: "server", access: "public" }),
      GHOST_API_KEY: envField.string({ context: "server", access: "secret" }),
    },
  },
  integrations: [
    tailwind(),
    // shortcut: lastmod is the build date for every URL; switch to per-page dates if Google starts ignoring it.
    sitemap({ lastmod: new Date() }),
    prefetch({
      selector: "a[href^='/']",
    }),
    react({ experimentalReactChildren: true }),
    partytown({ config: { forward: ["dataLayer.push"] } }),
    compress(),
    // After compress, so blog images keep their original quality.
    preload(),
  ],
  site: "https://prannaykedia.com",
});
