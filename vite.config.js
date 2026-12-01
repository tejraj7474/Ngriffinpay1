import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// PageSpeed "Render-blocking requests": put the homepage CSS (~20 KB gzipped) straight into
// index.html instead of a separate <link> file, so the first paint doesn't wait for an extra
// network round trip. Build only — `npm run dev` is unchanged. Inner pages' CSS still loads lazily.
function inlineEntryCss() {
  return {
    name: "ngp-inline-entry-css",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        if (!ctx || !ctx.bundle) return html;
        return html.replace(
          /<link rel="stylesheet"(?: crossorigin)? href="\/?(assets\/[^"]+\.css)">/g,
          (tag, file) => {
            const asset = ctx.bundle[file];
            if (!asset || asset.type !== "asset") return tag;
            const css =
              typeof asset.source === "string"
                ? asset.source
                : Buffer.from(asset.source).toString("utf8");
            return `<style>${css.replace(/<\/style/gi, "<\\/style")}</style>`;
          },
        );
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), inlineEntryCss()],
  build: {
    target: "es2020",
    cssCodeSplit: true,
    // inline only tiny assets; keep images as separate cacheable files
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        // keep the big libraries in their own long-cached files
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("/three/")) return "three";
          if (id.includes("/gsap/")) return "gsap";
          if (/[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(id))
            return "react";
          return undefined;
        },
      },
    },
  },
});
