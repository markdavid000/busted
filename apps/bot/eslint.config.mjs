import { nodeConfig } from "../../eslint.base.mjs";

export default nodeConfig({ rootDir: import.meta.dirname, ignores: ["dist/**"] });
