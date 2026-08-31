import * as reportService from "../services/report.service.js";
import { inngest } from "../inngest/client.js";

const FILE_SIZES = ["small", "medium", "large"];
const ALLOWED_INPUT_FIELDS = ["topic", "notes", "fileSize", "uploadedFilePath"];

const closestFileSize = (value) => {
    const normalizedValue = value.trim().toLowerCase();
    const aliases = { smal: "small", medum: "medium", larg: "large" };
    return aliases[normalizedValue] || null;
};

export const createReport = async (req, res) => {
    if (!req.body || Array.isArray(req.body) || typeof req.body !== "object") {
        return res.status(400).json({
            error: "Request body must be a JSON object.",
            allowedFields: ALLOWED_INPUT_FIELDS
        });
    }

    const unknownFields = Object.keys(req.body).filter(
        (field) => !ALLOWED_INPUT_FIELDS.includes(field)
    );

    if (unknownFields.length > 0) {
        return res.status(400).json({
            error: `Unknown field${unknownFields.length > 1 ? "s" : ""}: ${unknownFields.join(", ")}.`,
            allowedFields: ALLOWED_INPUT_FIELDS
        });
    }

    const { topic, notes, fileSize: requestedFileSize, uploadedFilePath } = req.body;
    const fileSize = typeof requestedFileSize === "string"
        ? requestedFileSize.trim().toLowerCase()
        : requestedFileSize;
    
    if (!topic || !notes) {
        return res.status(400).json({ error: "Missing required input: topic and notes are required" });
    }

    if (fileSize && !FILE_SIZES.includes(fileSize)) {
        const correction = closestFileSize(fileSize);
        return res.status(400).json({
            error: correction
                ? `Invalid fileSize \"${requestedFileSize}\". Did you mean \"${correction}\"?`
                : "Invalid fileSize. Use one of: small, medium, large."
        });
    }

    if (fileSize && !uploadedFilePath) {
        return res.status(400).json({ error: "uploadedFilePath is required when fileSize is provided." });
    }
    
    const report = await reportService.createReportRequest(topic, notes, fileSize, uploadedFilePath);
    
    await inngest.send({
        name: "report/requested",
        data: { id: report.id, topic, notes, fileSize, uploadedFilePath }
    });
    
    return res.status(202).json({ id: report.id, status: report.status });
};

export const getReport = async (req, res) => {
    const report = await reportService.getReport(req.params.id);
    if (!report) {
        return res.status(404).json({ error: "Report not found" });
    }
    return res.json(report);
};

export const getAllReports = async (req, res) => {
    const reports = await reportService.getAllReports();
    return res.json(reports);
};
