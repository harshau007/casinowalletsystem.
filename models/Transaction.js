import { model, Schema } from "mongoose";

const TransactionSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  type: {
    type: String,
    required: true,
  },
  cryptocurrency: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  outcome: {
    type: String,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

export default model("Transaction", TransactionSchema);
