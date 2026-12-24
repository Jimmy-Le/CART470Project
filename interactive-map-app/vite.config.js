import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

const realMapLink = {
  name: "map-startup-link",
  configureServer(server) {
    const printUrls = server.printUrls.bind(server);
    server.printUrls = () => {
      const urls = server.resolvedUrls;
      if (!urls?.local.length) return printUrls();

      const original = urls.local;
      const realMap = new URL("map", original[0]).href;
      urls.local = [original[0], realMap, ...original.slice(1)];
      try {
        printUrls();
      } finally {
        urls.local = original;
      }
    };
  },
};

// The pages load their own code (src/main.jsx). So that opening /map, /credits
// or the opening directly does not wait for the main script before fetching
// that code, the built index.html starts fetching the page's files at once
// (Dec 15, performance).
const pageFiles = {
  "/": "src/pages/Opening.flight2.jsx",
  "/intro": "src/pages/Opening.flight2.jsx",
  "/map": "src/components/stylizedMapPreview/page/StylizedMapPage.jsx",
  "/real-map": "src/components/stylizedMapPreview/page/StylizedMapPage.jsx",
  "/credits": "src/pages/Credits.jsx",
};
const preloadPageCode = {
  name: "preload-page-code",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler(html, { bundle }) {
      if (!bundle) return html;
      const chunks = Object.values(bundle).filter((file) => file.type === "chunk");
      const files = {};
      for (const [path, source] of Object.entries(pageFiles)) {
        const page = chunks.find((chunk) => chunk.facadeModuleId?.replaceAll("\\", "/").endsWith(source));
        if (!page) continue;
        const list = new Set();
        const add = (name) => {
          const chunk = bundle[name];
          if (!chunk || chunk.isEntry || list.has(name)) return;
          list.add(name);
          chunk.imports.forEach(add);
        };
        add(page.fileName);
        files[path] = [...list];
      }
      return [{
        tag: "script",
        injectTo: "head-prepend",
        children: `(function(){var f=${JSON.stringify(files)}[location.pathname.replace(/\\/+$/,"")||"/"];` +
          `if(f)f.forEach(function(n){var l=document.createElement("link");l.rel="modulepreload";l.href="/"+n;document.head.appendChild(l)})})()`,
      }];
    },
  },
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), realMapLink, preloadPageCode],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
});
