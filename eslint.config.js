export default [
  {
    files: ["assets/**/*.js", "portal-cube/**/*.js", "fireworks/**/*.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: { window: "readonly", document: "readonly", console: "readonly", navigator: "readonly", performance: "readonly", setTimeout: "readonly", clearTimeout: "readonly", requestAnimationFrame: "readonly", cancelAnimationFrame: "readonly", Math: "readonly", JSON: "readonly", TextEncoder: "readonly", TextDecoder: "readonly" }
    },
    plugins: {},
    rules: {
      "no-unused-vars": "warn",
      "no-console": "off",
      "strict": ["error", "never"],
      "no-var": "error",
      "prefer-const": "error",
      "no-undef": "error"
    }
  }
];
