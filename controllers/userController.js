import Transaction from "../models/Transaction.js";
import User from "../models/User.js";
import Wallet from "../models/Wallet.js";
import {
  BTCWalletGenerator,
  DOGEWalletGenerator,
  ETHWalletGenerator,
  SolanaWalletGenerator,
} from "../utils/walletGenerator.js";

export const registerUser = async (req, res) => {
  try {
    const { username } = req.body;
    if (!username) {
      return res.status(400).json({
        message: "username is required",
      });
    }

    let user = await User.findOne({ username });
    if (user) {
      return res.status(400).json({
        message: "username already exists",
      });
    }

    user = await User.create({ username });

    console.log(user);
    const userWallet = await Wallet.create({
      userId: user._id,
      type: "user",
      addresses: {
        BTC: BTCWalletGenerator(),
        ETH: ETHWalletGenerator(),
        SOL: SolanaWalletGenerator(),
        DOGE: DOGEWalletGenerator(),
      },
      balances: {
        BTC: 0,
        ETH: 0,
        SOL: 0,
        DOGE: 0,
      },
    });

    res.status(201).json({
      message: "User created",
      user: user._id,
      wallet: userWallet.addresses,
    });
  } catch (error) {
    console.log("Error Occured: ", error.message);
  }
};

export const depositUser = async (req, res) => {
  try {
    const { userId, crypto, amount } = req.body;
    const user = await User.findById(userId);

    console.log(user);
    console.log(typeof user._id);
    const userWallet = await Wallet.findOne({
      userId: user._id,
    });
    if (!userWallet) {
      console.log("No wallet found");
    }

    userWallet.balances[crypto] += amount;

    await userWallet.save();

    const transaction = new Transaction({
      userId,
      type: "deposit",
      cryptocurrency: crypto,
      amount,
    });

    await transaction.save();

    res.json({
      message: "Amount deposited",
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json("Server error");
  }
};

export const playGame = async (req, res) => {
  try {
    console.log("Game Started");
    const { userId, cryptocurrency, betAmount } = req.body;

    const user = await User.findById(userId);

    console.log(user);
    console.log(typeof user._id);
    const userWallet = await Wallet.findOne({ userId: user._id });
    console.log("Fetched wallet");
    if (!userWallet) {
      console.log("No wallet found");
    }

    if (userWallet.balances[cryptocurrency] < betAmount) {
      return res.status(400).json({
        message: "Insufficient balance",
      });
    }

    const outcome = Math.random() < 0.5 ? "won" : "lost";

    if (outcome === "won") {
      userWallet.balances[cryptocurrency] =
        userWallet.balances[cryptocurrency] + betAmount * 2;
    } else {
      userWallet.balances[cryptocurrency] =
        userWallet.balances[cryptocurrency] - betAmount;
    }

    await userWallet.save();

    const transaction = new Transaction({
      userId,
      type: "game",
      cryptocurrency,
      amount: betAmount,
      outcome,
    });

    await transaction.save();

    res.json({
      message: `You ${outcome}`,
      newBalance: userWallet.balances[cryptocurrency],
    });
  } catch (error) {
    console.log(error);
    res.status(500).json("Server error");
  }
};

export const performWithdraw = async (req, res) => {
  try {
    const { userId, cryptocurrency, amount } = req.body;

    const user = await User.findById(userId);

    console.log(user);
    console.log(typeof user._id);
    const userWallet = await Wallet.findOne({ userId: user._id });
    console.log("Fetched wallet");
    if (!userWallet) {
      console.log("No wallet found");
    }

    const casinoWallet = await Wallet.findOne({
      type: "casino",
      userId: "6890d084468df31ef181da39",
    });
    if (!casinoWallet) {
      res.status(400).json({
        message: `Casino Wallet not found`,
      });
    }

    const totalAvailable =
      userWallet.balances[cryptocurrency] +
      casinoWallet.balances[cryptocurrency];
    if (totalAvailable < amount) {
      res.status(400).json({
        message: `Insufficient balance in system`,
      });
    }

    const userBalance = userWallet.balances[cryptocurrency];
    let amountFromuser = 0;
    let amountFromCasino = 0;

    if (userBalance >= amount) {
      amountFromuser = amount;
      userWallet.balances[cryptocurrency] -= amount;
    } else {
      amountFromuser = userBalance;
      amountFromCasino = amount - userBalance;

      userWallet.balances[cryptocurrency] = 0;
      casinoWallet.balances[cryptocurrency] -= amountFromCasino;

      await casinoWallet.save();
    }

    await userWallet.save();

    const transaction = new Transaction({
      userId,
      type: "withdraw",
      cryptocurrency,
      amount,
    });

    await transaction.save();

    res.json({
      message: "Withdrawal successful",
      withdrawalAmount: amount,
      amountFromuser: amountFromuser,
      amountFromCasino: amountFromCasino,
      newUserBalance: userWallet.balances[cryptocurrency],
    });
  } catch (error) {
    console.log(error);
    res.status(500).json("Server error");
  }
};

export const getBalance = async (req, res) => {
  try {
    const { userId } = req.params;
    const wallet = await Wallet.findOne({ userId });

    if (!wallet) {
      res.status(400).json({
        message: "Wallet not found",
      });
    }

    res.json(wallet.balances);
  } catch (error) {
    console.log(error);
    res.status(500).json("Server error");
  }
};

export const getTransactions = async (req, res) => {
  try {
    const { userId } = req.params;
    const transactions = await Transaction.find({ userId }).sort({
      timestamp: -1,
    });

    if (!transactions) {
      return res.status(404).json({ message: "Transactions not found" });
    }

    res.json(transactions);
  } catch (error) {
    console.log(error);
    res.status(500).json("Server error");
  }
};

export const findUser = async (req, res) => {
  const { userId } = req.body;
  const user = await User.findById(userId);
  res.json(user);
};
