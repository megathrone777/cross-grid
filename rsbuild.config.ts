import { readFileSync } from "fs";
import { resolve } from "path";

import { defineConfig, type Rspack } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { pluginTypeCheck } from "@rsbuild/plugin-type-check";
import { VanillaExtractPlugin } from "@vanilla-extract/webpack-plugin";

const sprite = readFileSync(resolve(import.meta.dirname, "public/sprite.svg"), "utf-8");

const config = defineConfig(({ envMode }) => {
  const isProduction: boolean = envMode === "production";

  return {
    dev: {
      client: {
        overlay: {
          errors: true,
          runtime: true,
        },
      },

      cliShortcuts: {
        help: false,
      },

      progressBar: true,
    },

    html: {
      template: "./public/index.html",
      templateParameters: {
        sprite,
      },
    },

    performance: {
      removeConsole: isProduction,
    },

    plugins: [
      pluginReact({
        reactCompiler: true,
      }),
      pluginTypeCheck(),
    ],

    resolve: {
      alias: {
        "@": resolve(import.meta.dirname, "src"),
        "@/ui": resolve(import.meta.dirname, "src/theme/components"),
      },
      extensions: [".js", ".ts", ".tsx"],
    },

    server: {
      host: true,
    },

    source: {
      entry: {
        index: resolve(import.meta.dirname, "src/index.tsx"),
      },

      exclude: [resolve(import.meta.dirname, "dist")],
    },

    tools: {
      rspack: (_, { appendPlugins }): Rspack.Configuration | void => {
        appendPlugins([new VanillaExtractPlugin()]);
      },
    },
  };
});

export default config;
