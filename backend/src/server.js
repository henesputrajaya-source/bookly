
import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import pool from "./config/database.js";
import {
  startOverdueReminderJob,
} from "./modules/notifications/overdueReminder.job.js";

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  let reminderJob;

  try {
    await pool.query("SELECT 1");

    console.log("PostgreSQL connected successfully!");

    const server = app.listen(PORT, () => {
      console.log(
        `Bookly API running at http://localhost:${PORT}`
      );

      reminderJob = startOverdueReminderJob();
    });

    server.on("error", async (error) => {
      console.error("Server error:", error.message);
      await pool.end();
      process.exit(1);
    });

    const shutdown = (signal) => {
      console.log(`${signal} received. Shutting down...`);
      reminderJob?.stop();
      server.close(async () => {
        try {
          await pool.end();
          console.log("PostgreSQL pool closed.");
          process.exit(0);
        } catch (error) {
          console.error("Shutdown error:", error.message);
          process.exit(1);
        }
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error(
      "Failed to start Bookly API:",
      error.message
    );

    await pool.end();
    process.exit(1);
  }
};

startServer();
