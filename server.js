import express, { Router } from "express";
import {
  depositUser,
  findUser,
  getBalance,
  getTransactions,
  performWithdraw,
  playGame,
  registerUser,
} from "./controllers/userController.js";
import db from "./db.js";
import Wallet from "./models/Wallet.js";

const app = express();

db();

const setupCasino = async () => {
  let casinoWallet = await Wallet.findOne({ type: "casino" });
  if (!casinoWallet) {
    casinoWallet = new Wallet({
      userId: "6890d084468df31ef181da39",
      type: "casino",
      addresses: {
        BTC: "16f67af617d66bb137c69ba2ffd2a2e17a2eec992",
        ETH: "0x610783384a79dc343c1be698926afab169a600a6",
        DOGE: "D1bfec1c1a9ce92c011b8ca375ab05b95f016ba8a",
        SOL: "npadZRjVuQsdWwnUdPrHaiTP1dUhJxBLawuHcppmywXHRsnCPWQeUnwygiLm",
      },
      balances: {
        BTC: 10,
        ETH: 100,
        DOGE: 10000,
        SOL: 1000,
      },
    });

    await casinoWallet.save();
    console.log("Casino Wallet Setup done");
  }
};

setupCasino();

const router = Router();

router.post("/register", registerUser);
router.post("/deposit", depositUser);
router.post("/play", playGame);
router.post("/withdraw", performWithdraw);
router.get("/balance/:userId", getBalance);
router.get("/transactions/:userId", getTransactions);

router.post("/getme", findUser);

app.use(express.json());
app.use(router);

app.listen(8080, () => console.log("Server running on port 8080"));
