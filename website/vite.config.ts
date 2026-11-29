import type { UserConfig } from "vite";

import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";

const config: UserConfig = {
    plugins: [
        tailwindcss(),
        sveltekit({
            preprocess: vitePreprocess(),
            adapter: adapter(),
            alias: {
                $components: "./src/components",
                $assets: "./src/assets",
                $utils: "./src/utils"
            }
        })
    ],
    optimizeDeps: {
        exclude: ["svelte-fa", "svelte-meta-tags"]
    },
    build: {
        minify: true,
        sourcemap: true,
        target: "esnext"
    }
};

export default config;
