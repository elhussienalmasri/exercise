import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

const reportSchema = new mongoose.Schema({
    id: { type: String, default: randomUUID, unique: true },
    topic: { type: String, required: true },
    notes: { type: String, required: true },
    fileSize: { type: String, enum: ["small", "medium", "large"], default: null },
    uploadedFilePath: { type: String, default: null }, // This is any string, just a demo path
    status: { type: String, enum: ["pending", "processing", "done", "failed"], default: "pending" },
    result: { type: String, default: null },
    filePath: { type: String, default: null }, // the generated output file path
    error: { type: String, default: null },
    followUpSent: { type: Boolean, default: false }
}, { timestamps: true });

const Report = mongoose.model("Report", reportSchema);

export default Report;
