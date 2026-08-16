import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    price: String,

    stock: String,

    rating: String,

    link: String,
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Book", bookSchema);
