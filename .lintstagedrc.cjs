const quote = (file) => `"${file.replaceAll('"', '\\"')}"`;

module.exports = {
  "apps/app/**/*.{js,jsx,ts,tsx,json}": (files) => [
    `pnpm --filter @threadly/app exec biome check --write --no-errors-on-unmatched ${files.map(quote).join(" ")}`,
    "pnpm --filter @threadly/app check-types",
  ],
};
