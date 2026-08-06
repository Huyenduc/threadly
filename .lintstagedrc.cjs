module.exports = {
  "**/*.{js,jsx,ts,tsx}": [
    "biome check --write --no-errors-on-unmatched",
    "bash -c \"yarn typecheck\"",
  ],
};