import js from "@eslint/js";

const readonly = (...names) => Object.fromEntries(names.map((name) => [name, "readonly"]));
const shared = readonly("console", "URL", "setTimeout", "clearTimeout");

export default [
  js.configs.recommended,
  {
    rules: {
      camelcase: ["error", { properties: "never" }],
      eqeqeq: "error",
      "no-eval": "error",
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "no-var": "error",
      "prefer-const": "error",
    },
  },
  {
    files: ["src/**/*.{js,mjs}"],
    languageOptions: {
      globals: {
        ...shared,
        ...readonly(
          "window",
          "document",
          "navigator",
          "location",
          "localStorage",
          "matchMedia",
          "requestAnimationFrame",
          "cancelAnimationFrame",
          "setInterval",
          "clearInterval",
          "fetch",
        ),
      },
    },
  },
  {
    files: ["tools/**/*.{js,mjs}", "**/*.test.{js,mjs}", "*.config.{js,mjs}"],
    languageOptions: { globals: { ...shared, ...readonly("process") } },
  },
];
