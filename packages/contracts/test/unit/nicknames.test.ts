import { time } from "@nomicfoundation/hardhat-network-helpers";
import { expect } from "chai";
import { deployGameFixture } from "../fixtures";
import { writeLegacyNickname } from "../helpers/legacy-profile";

const DAY = 24 * 60 * 60;

describe("unique nicknames", function () {
  it("refuses a nickname someone else holds, whatever its letter case", async function () {
    const { alice, bob, faucet } = await deployGameFixture();
    await faucet.connect(alice).setNickname("Maki");
    await expect(faucet.connect(bob).setNickname("Maki")).to.be.revertedWithCustomError(
      faucet,
      "NicknameTaken"
    );
    await expect(faucet.connect(bob).setNickname("mAKI")).to.be.revertedWithCustomError(
      faucet,
      "NicknameTaken"
    );
    expect(await faucet.nicknameOf(bob.address)).to.equal("");
  });

  it("enforces it on every way to set a nickname, and gives no chips when refused", async function () {
    const { alice, bob, faucet } = await deployGameFixture();
    await faucet.connect(alice).claim("Maki");
    await expect(faucet.connect(bob).claim("maki")).to.be.revertedWithCustomError(
      faucet,
      "NicknameTaken"
    );
    await expect(faucet.connect(bob).claimWithAvatar("MAKI", 1)).to.be.revertedWithCustomError(
      faucet,
      "NicknameTaken"
    );
    expect(await faucet.nextClaimAt(bob.address)).to.equal(0n);
  });

  it("treats names that differ by more than letter case as different", async function () {
    const { alice, bob, faucet } = await deployGameFixture();
    await faucet.connect(alice).setNickname("Maki 1");
    await expect(faucet.connect(bob).setNickname("Maki_1"))
      .to.emit(faucet, "NicknameSet")
      .withArgs(bob.address, "Maki_1");
  });

  it("lets a player set their own nickname again, or change its case", async function () {
    const { alice, faucet } = await deployGameFixture();
    await faucet.connect(alice).setNickname("Maki");
    await expect(faucet.connect(alice).setNickname("Maki")).to.emit(faucet, "NicknameSet");
    await expect(faucet.connect(alice).setNickname("MAKI"))
      .to.emit(faucet, "NicknameSet")
      .withArgs(alice.address, "MAKI");
    await time.increase(DAY);
    await expect(faucet.connect(alice).claim("maki")).to.emit(faucet, "NicknameSet");
  });

  it("frees the old nickname when a player changes it", async function () {
    const { alice, bob, faucet } = await deployGameFixture();
    await faucet.connect(alice).setNickname("Maki");
    await faucet.connect(alice).setNickname("Ada");
    await expect(faucet.connect(bob).setNickname("maki"))
      .to.emit(faucet, "NicknameSet")
      .withArgs(bob.address, "maki");
    await expect(faucet.connect(bob).setNickname("Ada")).to.be.revertedWithCustomError(
      faucet,
      "NicknameTaken"
    );
  });

  it("says whether a nickname is taken by someone other than the asker", async function () {
    const { alice, bob, faucet } = await deployGameFixture();
    expect(await faucet.isNicknameTaken("Maki", bob.address)).to.equal(false);
    await faucet.connect(alice).setNickname("Maki");
    expect(await faucet.isNicknameTaken("maki", bob.address)).to.equal(true);
    expect(await faucet.isNicknameTaken("MAKI", alice.address)).to.equal(false);
  });

  describe("nicknames saved before names were unique", function () {
    it("lets a player change a name that someone else now holds without freeing it", async function () {
      const { alice, bob, faucet } = await deployGameFixture();
      await writeLegacyNickname(faucet, alice.address, "Maki");
      await writeLegacyNickname(faucet, bob.address, "Maki");
      await faucet.connect(alice).setNickname("Maki");
      expect(await faucet.nicknameOf(bob.address)).to.equal("Maki");
      await expect(faucet.connect(bob).setNickname("Maki")).to.be.revertedWithCustomError(
        faucet,
        "NicknameTaken"
      );
      await faucet.connect(bob).setNickname("Ada");
      expect(await faucet.nicknameOf(bob.address)).to.equal("Ada");
      expect(await faucet.isNicknameTaken("maki", bob.address)).to.equal(true);
    });
  });
});
