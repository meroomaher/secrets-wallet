import { build } from "esbuild";
import { transformFileAsync } from "@babel/core";
import linker from "@angular/compiler-cli/linker/babel";

// Link Angular libraries ahead of time so the sandbox never needs JIT or unsafe-eval.
await build({
  entryPoints: ["dist/renderer/theme.js"],
  outfile: "ui/generated/theme.js",
  bundle: true,
  minify: true,
  define: { ngDevMode: "false", ngJitMode: "false" },
  plugins: [
    {
      name: "angular-linker",
      setup(builder) {
        builder.onLoad(
          { filter: /[\\/]@angular[\\/].*\.mjs$/ },
          async ({ path }) => ({
            contents: (
              await transformFileAsync(path, {
                babelrc: false,
                configFile: false,
                plugins: [linker],
              })
            ).code,
          }),
        );
      },
    },
  ],
});
