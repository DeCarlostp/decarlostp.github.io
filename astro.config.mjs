// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://decarlostp.github.io",
  output: "static",
  trailingSlash: "ignore",
  integrations: [
    sitemap({
      // The 404 page isn't a page anyone should land on from search.
      filter: (page) => !page.includes("/404"),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
