import { model, Schema } from "mongoose";

const WalletSchema = new Schema({
  userId: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
  },
  addresses: {
    BTC: {
      type: String,
      required: true,
    },
    ETH: {
      type: String,
      required: true,
    },
    DOGE: {
      type: String,
      required: true,
    },
    SOL: {
      type: String,
      required: true,
    },
  },
  balances: {
    BTC: {
      type: Number,
      default: 0,
    },
    ETH: {
      type: Number,
      default: 0,
    },
    DOGE: {
      type: Number,
      default: 0,
    },
    SOL: {
      type: Number,
      default: 0,
    },
  },
});

export default model("Wallet", WalletSchema);
