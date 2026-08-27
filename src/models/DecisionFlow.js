import mongoose from "mongoose";

const DecisionFlowSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    nodes: { type: [mongoose.Schema.Types.Mixed], default: [] },
    edges: { type: [mongoose.Schema.Types.Mixed], default: [] },
    startNodeId: { type: String, default: "" },
  },
  { timestamps: true }
);

export const DecisionFlow =
  mongoose.models.DecisionFlow || mongoose.model("DecisionFlow", DecisionFlowSchema);
