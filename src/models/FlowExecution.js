import mongoose from "mongoose";

const FlowExecutionSchema = new mongoose.Schema(
  {
    flow: { type: mongoose.Schema.Types.ObjectId, ref: "DecisionFlow", required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    input: { type: String, required: true },
    status: {
      type: String,
      enum: ["QUEUED", "RUNNING", "COMPLETED", "FAILED"],
      default: "QUEUED",
    },
    currentNodeId: { type: String, default: "" },
    result: { type: String, default: "" },
    error: { type: String, default: "" },
    logs: {
      type: [
        new mongoose.Schema(
          {
            nodeId: String,
            nodeLabel: String,
            prompt: String,
            decision: String,
            output: String,
            nextNodeId: String,
            createdAt: { type: Date, default: Date.now },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
  },
  { timestamps: true }
);

export const FlowExecution =
  mongoose.models.FlowExecution || mongoose.model("FlowExecution", FlowExecutionSchema);
