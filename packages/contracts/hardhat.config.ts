import "@fhevm/hardhat-plugin";
import "@nomicfoundation/hardhat-chai-matchers";
import "@nomicfoundation/hardhat-ethers";
import "@nomicfoundation/hardhat-verify";
import "@openzeppelin/hardhat-upgrades";
import "@typechain/hardhat";
import "hardhat-gas-reporter";
import type { HardhatUserConfig } from "hardhat/config";
import { vars } from "hardhat/config";
import "solidity-coverage";

import OPTIMIZER_RUNS from "./config/optimizer-runs.json";
import "./tasks/accounts";
import "./tasks/deploy";
import "./tasks/upgrade";
import "./tasks/validate-layout";

const MNEMONIC = vars.has("MNEMONIC") ? vars.get("MNEMONIC") : undefined;
const SEPOLIA_RPC_URL = vars.get("SEPOLIA_RPC_URL", "https://ethereum-sepolia-rpc.publicnode.com");

function compilerSettings(runs: number) {
  return {
    metadata: { bytecodeHash: "none" as const },
    optimizer: { enabled: true, runs },
    evmVersion: "cancun",
  };
}

const config: HardhatUserConfig = {
  defaultNetwork: "hardhat",
  etherscan: {
    apiKey: vars.get("ETHERSCAN_API_KEY", ""),
  },
  gasReporter: {
    currency: "USD",
    enabled: Boolean(process.env.REPORT_GAS),
  },
  networks: {
    hardhat: {
      chainId: 31337,
    },
    sepolia: {
      accounts: MNEMONIC ? { mnemonic: MNEMONIC, path: "m/44'/60'/0'/0/", count: 10 } : [],
      chainId: 11155111,
      url: SEPOLIA_RPC_URL,
    },
  },
  paths: {
    artifacts: "./artifacts",
    cache: "./cache",
    sources: "./contracts",
    tests: "./test",
  },
  solidity: {
    compilers: [{ version: "0.8.27", settings: compilerSettings(OPTIMIZER_RUNS.default) }],
    overrides: Object.fromEntries(
      Object.entries(OPTIMIZER_RUNS.overrides).map(([file, runs]) => [
        file,
        { version: "0.8.27", settings: compilerSettings(runs) },
      ])
    ),
  },
  typechain: {
    outDir: "types",
    target: "ethers-v6",
  },
};

export default config;
