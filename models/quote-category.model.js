import mongoose from "mongoose";

const quoteCategorySchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
    },

    author: String,

    authorProfile: String,

    tag: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tag",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("QuoteCategory", quoteCategorySchema);
