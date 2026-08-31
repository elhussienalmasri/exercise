import { inngest } from "./client.js";
import * as reportService from "../services/report.service.js";

export const sayHello = inngest.createFunction(
    { id: "say-hello" },
    { event: "test/hello" },
    async ({ event, step }) => {
        return "Hello from the background!";
    }
);

export const makeReport = inngest.createFunction(
    { 
        id: "make-report", 
        retries: 2,
        concurrency: { limit: 2 },
        onFailure: async ({ event, error }) => {
            const reportId = event.data.event.data.id;
            await reportService.updateReport(reportId, {
                status: "failed",
                error: "An internal error occurred while generating the report after retries."
            });
        }
    },
    { event: "report/requested" },
    async ({ event, step }) => {
        const { id, topic, notes, fileSize, uploadedFilePath } = event.data;
        
        const currentReport = await step.run("check-status", async () => {
            return await reportService.getReport(id);
        });
        
        if (currentReport && currentReport.status === "done") {
            return { message: "Report already completed. Skipping." };
        }

        await step.run("mark-processing", async () => {
            await reportService.updateReport(id, { status: "processing" });
        });

        let analysisResult = "";

        // This is a demo app simulating the processing of different file sizes. 
        // There must be a function that actually processes it, but for now we just make a demo function.
        if (fileSize === "large") {
            await step.sleep("wait-for-large-file", "10s");
            analysisResult = await step.run("process-large-file", async () => {
                console.log("process large file");
                return ` [Analysis of massive file at '${uploadedFilePath}' completed.]`;
            });
        } else if (fileSize === "medium") {
            await step.sleep("wait-for-medium-file", "5s");
            analysisResult = await step.run("process-medium-file", async () => {
                console.log("process medium file");
                return ` [Analysis of medium file at '${uploadedFilePath}' completed.]`;
            });
        } else if (fileSize === "small") {
            await step.sleep("wait-for-small-file", "1s");
            analysisResult = await step.run("process-small-file", async () => {
                console.log("process small file");
                return ` [Analysis of small file at '${uploadedFilePath}' completed.]`;
            });
        } else {
            analysisResult = await step.run("process-no-file", async () => {
                return ` [No files attached.]`;
            });
        }

        const reportContent = await step.run("build-report-content", async () => {
            if (topic === "fail") {
                throw new Error("The report oven is broken!");
            }
            return `Report on ${topic}: The user noted that "${notes}".${analysisResult}`;
        });

        const filePath = await step.run("write-report-file", async () => {
            return await reportService.writeReportFile(id, reportContent);
        });

        await step.run("mark-done", async () => {
            await reportService.updateReport(id, {
                status: "done",
                result: reportContent,
                filePath: filePath
            });
        });

        await step.run("notify-owner", async () => {
            console.log(`Notification: Report ${id} is ready at ${filePath}`);
            return true;
        });
        
        await step.sleep("wait-before-followup", "1m");
        
        await step.run("send-followup-email", async () => {
            await reportService.updateReport(id, { followUpSent: true });
            console.log(`Follow-up email sent to user for report ${id}`);
            return true;
        });

        return { success: true, id };
    }
);

export const heartbeat = inngest.createFunction(
    { id: "heartbeat" },
    { cron: "* * * * *" }, 
    async ({ step }) => {
        await step.run("log-summary", async () => {
            const reports = await reportService.getAllReports();
            const summary = reports.reduce((acc, curr) => {
                acc[curr.status] = (acc[curr.status] || 0) + 1;
                return acc;
            }, { pending: 0, processing: 0, done: 0, failed: 0 });
            
            console.log(`Heartbeat Summary: ${summary.pending} pending, ${summary.processing} processing, ${summary.done} done, ${summary.failed} failed`);
            return summary;
        });
    }
);

export const cleanupReports = inngest.createFunction(
    { id: "cleanup-reports" },
    { cron: "0 * * * *" }, 
    async ({ step }) => {
        await step.run("cleanup", async () => {
            const reports = await reportService.getAllReports();
            const now = new Date();
            let cleanedCount = 0;
            
            for (const report of reports) {
                if (report.status === "done") {
                    const updatedAt = new Date(report.updatedAt);
                    const diffMins = (now - updatedAt) / (1000 * 60);
                    if (diffMins > 10) {
                        await reportService.deleteReportFile(report.id);
                        await reportService.deleteReportData(report.id);
                        cleanedCount++;
                    }
                }
            }
            console.log(`Cleanup Summary: Deleted ${cleanedCount} old reports`);
            return { cleanedCount };
        });
    }
);
