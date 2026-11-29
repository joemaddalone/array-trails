require("esbuild")
  .build({
    entryPoints: ["src/index.js"],
    bundle: true,
    platform: "browser",
    outdir: "public",
    define: {
      "process.env.NODE_ENV": '"development"',
    },
  })
  .catch(() => process.exit(1));
