import type { ContractRunner } from "ethers";
import { ethers, upgrades } from "hardhat";
import {
  type Bluff,
  Bluff__factory,
  type BluffCashier,
  BluffCashier__factory,
  type BluffInvites,
  BluffInvites__factory,
  type ChipFaucet,
  ChipFaucet__factory,
  type RulesHarness,
} from "../types";

interface UupsContracts {
  Bluff: Bluff;
  BluffCashier: BluffCashier;
  BluffInvites: BluffInvites;
  ChipFaucet: ChipFaucet;
}

const CONNECT: {
  [Name in keyof UupsContracts]: (
    address: string,
    runner: ContractRunner | null
  ) => UupsContracts[Name];
} = {
  Bluff: Bluff__factory.connect,
  BluffCashier: BluffCashier__factory.connect,
  BluffInvites: BluffInvites__factory.connect,
  ChipFaucet: ChipFaucet__factory.connect,
};

export async function deployUups<Name extends keyof UupsContracts>(
  name: Name,
  args: unknown[]
): Promise<UupsContracts[Name]> {
  const proxy = await upgrades.deployProxy(await ethers.getContractFactory(name), args, {
    kind: "uups",
  });
  return CONNECT[name](await proxy.getAddress(), proxy.runner);
}

export async function deployRulesFixture(): Promise<{ rules: RulesHarness }> {
  const rules = await ethers.deployContract("RulesHarness");
  await rules.waitForDeployment();
  return { rules };
}

export async function deployGameFixture() {
  const [owner, alice, bob, carol] = await ethers.getSigners();

  const dollars = await ethers.deployContract("MockUSDT");
  const chips = await ethers.deployContract("MockConfidentialUSDT", [await dollars.getAddress()]);

  const bluff = await deployUups("Bluff", [owner.address]);
  const cashier = await deployUups("BluffCashier", [
    owner.address,
    await chips.getAddress(),
    await bluff.getAddress(),
  ]);
  await (await bluff.connect(owner).setCashier(await cashier.getAddress())).wait();

  const invites = await deployUups("BluffInvites", [owner.address, await bluff.getAddress()]);
  await (await bluff.connect(owner).setInvites(await invites.getAddress())).wait();

  const faucet = await deployUups("ChipFaucet", [
    owner.address,
    await chips.getAddress(),
    await dollars.getAddress(),
  ]);

  return { owner, alice, bob, carol, dollars, chips, bluff, cashier, invites, faucet };
}
