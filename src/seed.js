import mongoose from "mongoose";
import { inngest } from "./inngest/client.js";
import { connectDB } from "./lib/mongoose.js";
import {
    createReportRequest,
    updateReport,
    writeReportFile
} from "./services/report.service.js";

const reportExamples = [
    { label: "no-file report", topic: "new checkout page", notes: "Customers describe the checkout flow as faster and easier to understand.", fileSize: null, uploadedFilePath: null },
    { label: "small-file report", topic: "mobile navigation", notes: "The test file contains a small set of navigation feedback.", fileSize: "small", uploadedFilePath: "uploads/mobile-navigation.txt" },
    { label: "medium-file report", topic: "pricing survey", notes: "The test file contains medium-sized pricing survey results.", fileSize: "medium", uploadedFilePath: "uploads/pricing-survey.csv" },
    { label: "large-file report", topic: "support export", notes: "The test file contains a large customer-support export.", fileSize: "large", uploadedFilePath: "uploads/support-export.json" },
    { label: "retry test report", topic: "fail", notes: "This report intentionally fails so the dashboard shows all retry attempts.", fileSize: null, uploadedFilePath: null }
];

// Creates no-file, small, medium, large, and failing reports so make-report can test every event-driven path.
const createPendingReports = async () => Promise.all(
    reportExamples.map(async ({ label, ...reportData }) => {
        const report = await createReportRequest(
            reportData.topic,
            reportData.notes,
            reportData.fileSize,
            reportData.uploadedFilePath
        );

        console.log(`Created ${label}: ${report.id}`);
        return report;
    })
);

// Creates an old completed report and output file so cleanup-reports has safe data to remove on its schedule.
const createCleanupExample = async () => {
    const report = await createReportRequest(
        "expired demo report",
        "This completed report is intentionally old so cleanup-reports has safe demo data."
    );

    const result = "This report is ready to be cleaned up.";
    const filePath = await writeReportFile(report.id, result);
    const expiredAt = new Date(Date.now() - 11 * 60 * 1000);
    await updateReport(report.id, {
        status: "done",
        result,
        filePath,
        followUpSent: true,
        createdAt: expiredAt,
        updatedAt: expiredAt
    });

    console.log(`Created cleanup example: ${report.id}`);
    return report;
};

// Sends events to test say-hello and make-report because Inngest runs those background functions after the seed process finishes.
const triggerBackgroundTests = async (reports) => {
    await inngest.send({ name: "test/hello", data: { source: "seed" } });
    await Promise.all(reports.map((report) => inngest.send({
        name: "report/requested",
        data: {
            id: report.id,
            topic: report.topic,
            notes: report.notes,
            fileSize: report.fileSize,
            uploadedFilePath: report.uploadedFilePath
        }
    })));

    console.log("Queued say-hello and make-report tests, including small, medium, large, and retry examples.");
    console.log("Watch the npm start terminal for make-report file-processing logs because the API process runs the background function.");
    // Heartbeat and cleanup-reports are not sent by seed because their cron schedules start them in the Inngest Dev Server.
    console.log("Keep the Inngest Dev Server running to observe the heartbeat each minute and cleanup on the hour.");
};

const seedDemoData = async () => {
    let connected = false;

    try {
        connected = await connectDB();
        if (!connected) {
            console.log("Creating temporary in-memory seed data because MongoDB is unavailable.");
        }

        const reports = await createPendingReports();
        await createCleanupExample();
        await triggerBackgroundTests(reports);
    } catch (error) {
        console.error("Error seeding test data:", error);
        process.exitCode = 1;
    } finally {
        if (connected) {
            await mongoose.disconnect();
        }
    }
};

seedDemoData();
