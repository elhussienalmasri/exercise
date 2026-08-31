import express from "express";
import { serve } from "inngest/express";
import { inngest } from "./inngest/client.js";
import * as inngestFunctions from "./inngest/functions.js";

const app = express();
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/inngest", serve({ client: inngest, functions: Object.values(inngestFunctions) }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
