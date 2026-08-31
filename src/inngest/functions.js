import { inngest } from "./client.js";
import * as reportService from "../services/report.service.js";

export const sayHello = inngest.createFunction(
    { id: "say-hello" },
    { event: "test/hello" },
    async ({ step }) => {
        await step.sleep("wait-before-hello", "5s");
        return "Hello from the background!";
    }
);

export const makeReport = inngest.createFunction(
    { id: "make-report" },
    { event: "report/requested" },
    async ({ event, step }) => {
        const { id, topic, notes } = event.data;
        await step.sleep("do-the-slow-work", "8s");
        const result = await step.run("build-report", async () => `Report on ${topic}: ${notes}`);
        await step.run("mark-done", async () => reportService.updateReport(id, { status: "done", result }));
        return { success: true, id };
    }
);
