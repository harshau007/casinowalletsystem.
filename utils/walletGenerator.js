import bs58 from "bs58";
import { randomBytes } from "node:crypto";

export const BTCWalletGenerator = () => {
  return "1" + randomBytes(20).toString("hex");
};

export const ETHWalletGenerator = () => {
  return "0x" + randomBytes(20).toString("hex");
};

export const DOGEWalletGenerator = () => {
  return "D" + randomBytes(20).toString("hex");
};

export const SolanaWalletGenerator = () => {
  return bs58.encode(randomBytes(44));
};
