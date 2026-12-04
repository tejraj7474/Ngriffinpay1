
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Inline entry CSS during production builds
function inlineEntryCss() {
  return {
    name: "ngp-inline-entry-css",
    apply: "build",

    transformIndexHtml: {
      order: "post",

      handler(html, ctx) {
        if (!ctx?.bundle) return html;

        return html.replace(
          /<link\b[^>]*rel=["']stylesheet["'][^>]*>/g,
          (tag) => {
            const match = tag.match(
              /\bhref=["']\/?(assets\/[^"']+\.css)["']/
            );

            if (!match) return tag;

            const asset = ctx.bundle[match[1]];

            if (!asset || asset.type !== "asset") {
              return tag;
            }

            const css =
              typeof asset.source === "string"
                ? asset.source
                : Buffer.from(asset.source).toString("utf8");

            return `<style>${css.replace(
              /<\/style/gi,
              "<\\/style"
            )}</style>`;
          }
        );
      },
    },
  };
}

export default defineConfig({
  base: "/",

  plugins: [
    react(),
    inlineEntryCss(),
  ],

  build: {
    target: "es2020",
    cssCodeSplit: true,
    assetsInlineLimit: 4096,

    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) {
            return undefined;
          }

          if (id.includes("/three/")) {
            return "three";
          }

          if (id.includes("/gsap/")) {
            return "gsap";
          }

          if (
            /[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/
              .test(id)
          ) {
            return "react";
          }

          return undefined;
        },
      },
    },
  },
});
