const express = require("express");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const contactRoutes = require("./routes/contactRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
    res.json({
        message: "StudentMart API is running"
    });
});

app.use((req, res, next) => {
    console.log("Incoming request:", req.method, req.originalUrl);
    next();
});

// Ensure MongoDB connection in serverless environments (Vercel)
app.use(async (req, res, next) => {
    if (mongoose.connection.readyState === 1) {
        return next();
    }
    const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (uri && !uri.includes("<username>") && !uri.includes("<password>")) {
        try {
            await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
            return next();
        } catch (err) {
            return res.status(503).json({
                message: `Database connection failed: ${err.message}`
            });
        }
    }
    if (process.env.VERCEL) {
        return res.status(503).json({
            message: "MONGO_URI environment variable is not configured on Vercel."
        });
    }
    return next();
});

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/orders", orderRoutes);

// Return JSON for unknown API routes.
app.use("/api", (req, res) => {
    res.status(404).json({
        message: "API endpoint not found"
    });
});

// Serve built React frontend in production if dist exists
const clientDistPath = path.join(__dirname, "..", "client", "dist");
if (fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));
    app.get("*", (req, res) => {
        res.sendFile(path.join(clientDistPath, "index.html"));
    });
} else {
    app.get("/", (req, res) => {
        res.json({
            message: "StudentMart API is running"
        });
    });
}

const PORT = process.env.PORT || 5002;
const rawUri = process.env.MONGO_URI || process.env.MONGODB_URI || "";

const startServer = async () => {
    let connected = false;

    // 1. Try Atlas connection if configured
    if (rawUri && !rawUri.includes("<username>") && !rawUri.includes("<password>")) {
        try {
            console.log("🔄 Connecting to configured MongoDB Atlas database...");
            const conn = await mongoose.connect(rawUri, {
                serverSelectionTimeoutMS: 3000
            });
            console.log(`✅ Connected to MongoDB Atlas at: ${conn.connection.host}`);
            connected = true;
        } catch (err) {
            console.warn(`⚠️ Could not reach Atlas (${err.message}). Trying local MongoDB on port 27017...`);
        }
    }

    // 2. Try Local MongoDB on standard port 27017 (Compass default)
    if (!connected) {
        try {
            const localUri = "mongodb://127.0.0.1:27017/studentmart_db";
            const conn = await mongoose.connect(localUri, {
                serverSelectionTimeoutMS: 2000
            });
            console.log(`✅ Connected to persistent Local MongoDB at: ${conn.connection.host}:27017 (Database: studentmart_db)`);
            connected = true;
        } catch (err) {
            console.warn(`⚠️ Local MongoDB port 27017 not available (${err.message}). Trying in-memory DB...`);
        }
    }

    // 3. Fallback to in-memory DB if needed
    if (!connected) {
        try {
            const { MongoMemoryServer } = require("mongodb-memory-server");
            const mongod = await MongoMemoryServer.create();
            const uri = mongod.getUri();
            await mongoose.connect(uri);
            console.log(`✅ Connected via in-memory database at: ${uri}`);
            connected = true;
        } catch (err) {
            console.error("❌ Failed to start in-memory database:", err.message);
        }
    }

    app.listen(PORT, () => {
        console.log(`🚀 StudentMart Server running on http://localhost:${PORT}`);
    });
};

if (!process.env.VERCEL) {
    startServer();
}

module.exports = app;
