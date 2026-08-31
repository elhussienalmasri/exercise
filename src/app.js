import express from "express";
import { serve } from "inngest/express";
import { inngest } from "./inngest/client.js";
import * as inngestFunctions from "./inngest/functions.js";
import reportRoutes from "./routes/report.routes.js";
import { connectDB } from "./lib/mongoose.js";

const app = express();
app.use(express.json());

connectDB();

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/reports", reportRoutes);

app.use("/api/inngest", serve({ client: inngest, functions: Object.values(inngestFunctions) }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
