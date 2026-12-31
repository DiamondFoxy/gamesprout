import js from "@eslint/js";
import ts from "typescript-eslint";
import globals from "globals";
import hooks from "eslint-plugin-react-hooks";
export default [
  {
    ignores: [
      "design/design-system/figma-plugin",
      "dist/**",
      ".toolchain/**",
      "src-tauri/**",
      "supabase/functions/**",
      "playwright-report/**",
      "test-results/**",
      "release/**",
      "node_modules/**",
    ],
  },
  js.configs.recommended,
  ...ts.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { "react-hooks": hooks },
    rules: hooks.configs.recommended.rules,
  },
  {
    // Pages for learners. Their scripts share names, because a page loads several.
    files: ["scripts/learning-content/pixel-desk/*.js"],
    rules: { "no-undef": "off", "@typescript-eslint/no-unused-vars": "off" },
  },
];
