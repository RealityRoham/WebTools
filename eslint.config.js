import globals from "globals";
export default [
  {
    files: ["assets/*.{js,jsx}", "scripts/*.js"],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        Babel: "readonly",
        React: "readonly",
        ReactDOM: "readonly",
      },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      "no-undef": "error",
      "no-dupe-keys": "error",
      "no-unreachable": "error",
      "no-duplicate-case": "error",
      "no-constant-condition": "error",
    },
  },
];
