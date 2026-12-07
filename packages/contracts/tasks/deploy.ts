import { task } from "hardhat/config";
import type { HardhatRuntimeEnvironment } from "hardhat/types";
import { CHIP_ADDRESSES, type ChipAddresses } from "../config/networks";
import { type DeploymentRecord, writeDeployment } from "./deployments";
import { deployProxy, liveOwner } from "./chain";
import { verifyImplementation } from "./verify";

async function resolveChipAddresses(hre: HardhatRuntimeEnvironment): Promise<ChipAddresses> {
  const known = CHIP_ADDRESSES[hre.network.name];
  if (known) return known;
  const dollars = await hre.ethers.deployContract("MockUSDT");
  await dollars.waitForDeployment();
  const chips = await hre.ethers.deployContract("MockConfidentialUSDT", [
    await dollars.getAddress(),
  ]);
  await chips.waitForDeployment();
  return { chips: await chips.getAddress(), dollars: await dollars.getAddress() };
}

async function linkInvites(hre: HardhatRuntimeEnvironment, bluff: string, invites: string) {
  const game = await hre.ethers.getContractAt("Bluff", bluff);
  await (await game.setInvites(invites)).wait(hre.network.config.chainId === 31337 ? 1 : 2);
  const linked = await game.invites();
  if (linked.toLowerCase() !== invites.toLowerCase()) {
    throw new Error(`Bluff links to ${linked}, not ${invites}.`);
  }
}

task(
  "deploy",
  "Deploys Bluff, BluffCashier, BluffInvites and ChipFaucet behind UUPS proxies"
).setAction(async (_args, hre) => {
  const deployer = await liveOwner(hre);
  const { chips, dollars } = await resolveChipAddresses(hre);
  const bluff = await deployProxy(hre, "Bluff", [deployer.address]);
  const cashier = await deployProxy(hre, "BluffCashier", [deployer.address, chips, bluff.proxy]);
  const game = await hre.ethers.getContractAt("Bluff", bluff.proxy);
  await (await game.setCashier(cashier.proxy)).wait();
  const faucet = await deployProxy(hre, "ChipFaucet", [deployer.address, chips, dollars]);
  const invites = await deployProxy(hre, "BluffInvites", [deployer.address, bluff.proxy]);
  await linkInvites(hre, bluff.proxy, invites.proxy);

  const record: DeploymentRecord = {
    network: hre.network.name,
    chainId: Number((await hre.ethers.provider.getNetwork()).chainId),
    deployer: deployer.address,
    deployedAt: new Date().toISOString(),
    chips,
    dollars,
    contracts: { Bluff: bluff, BluffCashier: cashier, BluffInvites: invites, ChipFaucet: faucet },
  };
  const file = writeDeployment(record);
  console.log(`Bluff proxy ${bluff.proxy}, implementation ${bluff.implementation}`);
  console.log(`BluffCashier proxy ${cashier.proxy}, implementation ${cashier.implementation}`);
  console.log(`BluffInvites proxy ${invites.proxy}, implementation ${invites.implementation}`);
  console.log(`ChipFaucet proxy ${faucet.proxy}, implementation ${faucet.implementation}`);
  console.log(`Recorded in ${file}`);

  if (hre.network.name === "sepolia") {
    await verifyImplementation(hre, "Bluff", bluff.implementation);
    await verifyImplementation(hre, "BluffCashier", cashier.implementation);
    await verifyImplementation(hre, "BluffInvites", invites.implementation);
    await verifyImplementation(hre, "ChipFaucet", faucet.implementation);
  }
});
