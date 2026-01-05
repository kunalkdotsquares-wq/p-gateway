const mongoose = require("mongoose");

const MONGO_URI = process.env.MONGO_URI;
const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 5000;

if (!MONGO_URI) {
  throw new Error("MONGO_URI missing");
}

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

const validateConnection = async () => {
  const state = mongoose.connection.readyState;

  // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  if (state !== 1) {
    throw new Error(`MongoDB not connected. readyState=${state}`);
  }

  // Ping DB
  await mongoose.connection.db.admin().ping();
};

const connectMongo = async () => {
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      await mongoose.connect(MONGO_URI, {
        autoIndex: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      await validateConnection();

      console.info("✅ MongoDB connection established");
      return;
    } catch (err) {
      console.error(
        `❌ MongoDB connection attempt ${attempt} failed`,
        err.message
      );

      if (attempt === MAX_RETRIES) {
        console.error("🚨 MongoDB unreachable after max retries");
        process.exit(1);
      }

      await sleep(RETRY_DELAY_MS);
    }
  }
};

/* ======================
   Runtime Monitoring
====================== */

mongoose.connection.on("connected", () => {
  console.info("📡 MongoDB socket connected");
});

mongoose.connection.on("disconnected", () => {
  console.error("🔌 MongoDB disconnected");
});

mongoose.connection.on("reconnected", () => {
  console.info("🔄 MongoDB reconnected");
});

mongoose.connection.on("error", (err) => {
  console.error("🔥 MongoDB runtime error:", err);
});

/* ======================
   Graceful Shutdown
====================== */

const shutdown = async (signal) => {
  console.warn(`📴 ${signal} received. Closing MongoDB...`);
  await mongoose.connection.close();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

module.exports = {
  connectMongo,
};
