/* eslint-disable no-undef */
const { FlatCompat } = require("@eslint/eslintrc");
const path = require("path");
const js = require("@eslint/js");

const compat = new FlatCompat({
  baseDirectory: path.resolve(__dirname),
  resolvePluginsRelativeTo: path.resolve(__dirname),
});

module.exports = [
  js.configs.recommended,
  ...compat.extends("expo"),
  {
    ignores: [
      "**/dist/*",
      "**/rootStore.example.ts",
      "**/nativewind-env.d.ts",
      "**/node_modules/**",
      "eslint.config.js",
    ],
    rules: {
      "import/first": "off",
    },
  },
];
