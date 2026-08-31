import * as fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import Report from "../models/report.model.js";
import { isDatabaseAvailable } from "../lib/mongoose.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const memoryReports = new Map();

const createMemoryReport = (topic, notes, fileSize, uploadedFilePath) => {
    const now = new Date();
    const report = {
        id: randomUUID(),
        topic,
        notes,
        fileSize,
        uploadedFilePath,
        status: "pending",
        result: null,
        filePath: null,
        error: null,
        followUpSent: false,
        createdAt: now,
        updatedAt: now
    };

    memoryReports.set(report.id, report);
    return report;
};

export const createReportRequest = async (topic, notes, fileSize = null, uploadedFilePath = null) => {
    if (!isDatabaseAvailable()) {
        return createMemoryReport(topic, notes, fileSize, uploadedFilePath);
    }

    const report = new Report({ topic, notes, fileSize, uploadedFilePath });
    await report.save();
    return report;
};

export const getReport = async (id) => {
    if (!isDatabaseAvailable()) {
        return memoryReports.get(id) || null;
    }

    return await Report.findOne({ id });
};

export const getAllReports = async () => {
    if (!isDatabaseAvailable()) {
        return Array.from(memoryReports.values());
    }

    return await Report.find({});
};

export const updateReport = async (id, updates) => {
    if (!isDatabaseAvailable()) {
        const report = memoryReports.get(id);
        if (!report) {
            return null;
        }

        const updatedReport = {
            ...report,
            ...updates,
            updatedAt: updates.updatedAt || new Date()
        };
        memoryReports.set(id, updatedReport);
        return updatedReport;
    }

    return await Report.findOneAndUpdate(
        { id },
        updates,
        { new: true, timestamps: !updates.updatedAt }
    );
};

export const writeReportFile = async (id, content) => {
    const outboxDir = path.join(__dirname, "../../outbox");
    await fs.mkdir(outboxDir, { recursive: true });
    const filePath = path.join(outboxDir, `${id}.txt`);
    await fs.writeFile(filePath, content, "utf-8");
    return filePath;
};

export const deleteReportFile = async (id) => {
    const filePath = path.join(__dirname, "../../outbox", `${id}.txt`);
    try {
        await fs.unlink(filePath);
    } catch (err) {
        if (err.code !== "ENOENT") throw err;
    }
};

export const deleteReportData = async (id) => {
    if (!isDatabaseAvailable()) {
        memoryReports.delete(id);
        return;
    }

    await Report.findOneAndDelete({ id });
};
