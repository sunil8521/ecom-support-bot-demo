import express from "express";
import "dotenv/config";
import cors from "cors";
import { connectDB } from "./db.js";
import router from "./routes/Routes.js";
import { initializeAgent } from "./agent.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
    origin: [process.env.CLIENT as string],
    credentials: true
}));
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

app.get("/", (_req, res) => {
    res.json({ success: true, message: "E-commerce Support API is running" });
});

const startServer = async () => {
    // 1. Connect Mongoose
    await connectDB();

    // 2. Initialize AI Agent (async because MongoDBStore.fromConnString is async)
    await initializeAgent();

    // 3. Start Express
    app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
    });
};

startServer();