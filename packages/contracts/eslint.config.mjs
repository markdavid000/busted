import { nodeConfig } from "../../eslint.base.mjs";

export default nodeConfig({
  rootDir: import.meta.dirname,
  typedFiles: ["**/*.ts"],
  allowConsole: true,
  ignores: [
    "artifacts/**",
    "cache/**",
    "fhevmTemp/**",
    "types/**",
    "deployments/**",
    "exports/abis.ts",
  ],
});
