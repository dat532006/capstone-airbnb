import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";

export default defineConfig([
  globalIgnores(["frontend/", "public/"]),
  {
    files: ["**/*.{js,ts}"],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
    rules: {
      // Cho phép bỏ một trường khỏi object: const { password, ...profile } = user
      "no-unused-vars": ["error", { ignoreRestSiblings: true }],
      camelcase: "error",
      eqeqeq: "error",
      "no-var": "error",
      "prefer-const": "error",
      "max-params": ["error", { max: 4 }],
    },
  },
]);
