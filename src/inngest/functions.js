import { inngest } from "./client.js";

export const sayHello = inngest.createFunction(
    { id: "say-hello" },
    { event: "test/hello" },
    async ({ step }) => {
        await step.sleep("wait-before-hello", "5s");
        return "Hello from the background!";
    }
);
