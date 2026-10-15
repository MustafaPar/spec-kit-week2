import js from "@eslint/js";

const qualityRules = {
  complexity: ["error", 15],
  "max-depth": ["error", 3],
  "max-lines-per-function": ["error", 50],
};

export default [
  {
    ignores: ["node_modules/", "coverage/", "specs/", ".specify/", ".claude/"],
  },
  js.configs.recommended,
  {
    files: ["src/**/*.js"],
    languageOptions: {
      sourceType: "module",
      globals: {
        window: "readonly",
        document: "readonly",
        localStorage: "readonly",
        performance: "readonly",
      },
    },
    rules: qualityRules,
  },
  {
    files: ["tests/**/*.js", "eslint.config.js"],
    languageOptions: {
      sourceType: "module",
      globals: {
        console: "readonly",
        performance: "readonly",
        URL: "readonly",
        DOMException: "readonly",
      },
    },
    rules: qualityRules,
  },
];
