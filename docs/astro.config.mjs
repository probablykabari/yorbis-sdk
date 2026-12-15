import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import starlightTypeDoc, { typeDocSidebarGroup } from "starlight-typedoc";

export default defineConfig({
  site: "https://projects.probablykabari.fyi",
  base: "/yorbis-sdk",
  integrations: [
    starlight({
      title: "Yorbis SDK",
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/probablykabari/yorbis-sdk" }],
      plugins: [
        starlightTypeDoc({
          entryPoints: ["../sdk/src/v1/index.ts", "../sdk/src/testing/index.ts"],
          tsconfig: "../sdk/tsconfig.build.json",
          sidebar: { label: "API reference" },
        }),
      ],
      sidebar: [{ label: "Guides", items: ["getting-started", "behavior", "testing"] }, typeDocSidebarGroup],
    }),
  ],
});
