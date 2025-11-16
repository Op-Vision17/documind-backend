import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    fileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "File",
      required: false,
    },

    query: {
      type: String,
      required: true,
    },

    answer: {
      type: String,
      required: true,
    },

    sources: {
      type: Array,
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.model("Chat", chatSchema);
