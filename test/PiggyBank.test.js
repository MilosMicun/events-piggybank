const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("PiggyBank (Events)", function () {
  async function deploy() {
    const [deployer, alice] = await ethers.getSigners();
    const PiggyBank = await ethers.getContractFactory("PiggyBank");
    const piggy = await PiggyBank.deploy();
    await piggy.waitForDeployment();
    return { piggy, deployer, alice };
  }

  it("emits Deposit with correct args", async function () {
    const { piggy, alice } = await deploy();

    const amount = 7;

    await expect(piggy.connect(alice).deposit(amount))
      .to.emit(piggy, "Deposit")
      .withArgs(alice.address, amount, amount);

    expect(await piggy.balance()).to.equal(amount);
  });

  it("emits Withdraw with correct args", async function () {
    const { piggy, alice } = await deploy();

    const depositAmt = 10;
    const withdrawAmt = 4;

    await piggy.connect(alice).deposit(depositAmt);

    await expect(piggy.connect(alice).withdraw(withdrawAmt))
      .to.emit(piggy, "Withdraw")
      .withArgs(alice.address, withdrawAmt, depositAmt - withdrawAmt);

    expect(await piggy.balance()).to.equal(depositAmt - withdrawAmt);
  });

  it("reverts deposit(0) with ZeroAmount", async function () {
    const { piggy, alice } = await deploy();

    await expect(piggy.connect(alice).deposit(0))
      .to.be.revertedWithCustomError(piggy, "ZeroAmount");
  });

  it("reverts withdraw(0) with ZeroAmount", async function () {
    const { piggy, alice } = await deploy();

    await expect(piggy.connect(alice).withdraw(0))
      .to.be.revertedWithCustomError(piggy, "ZeroAmount");
  });

  it("reverts withdraw(amount > balance) with InsufficientBalance", async function () {
    const { piggy, alice } = await deploy();

    await piggy.connect(alice).deposit(3);

    await expect(piggy.connect(alice).withdraw(5))
      .to.be.revertedWithCustomError(piggy, "InsufficientBalance")
      .withArgs(5, 3);
  });
});
