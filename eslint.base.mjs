import eslint from "@eslint/js";
import prettier from "eslint-config-prettier";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export function nodeConfig({
  rootDir,
  typedFiles = ["src/**/*.ts"],
  ignores = [],
  allowConsole = false,
}) {
  return defineConfig(
    globalIgnores(["coverage/**", ...ignores]),
    eslint.configs.recommended,
    tseslint.configs.recommended,
    prettier,
    {
      languageOptions: { globals: { ...globals.node } },
    },
    {
      files: typedFiles,
      languageOptions: {
        parserOptions: { project: "./tsconfig.json", tsconfigRootDir: rootDir },
      },
      rules: {
        "no-console": allowConsole ? "off" : "error",
        "@typescript-eslint/no-explicit-any": "error",
        "@typescript-eslint/no-floating-promises": "error",
        "@typescript-eslint/consistent-type-imports": "error",
        "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      },
    }
  );
}
