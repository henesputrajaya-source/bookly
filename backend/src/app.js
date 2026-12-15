
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import authRoutes from "./modules/auth/auth.routes.js";

import { notFound } from "./middlewares/not-found.middleware.js";

import { errorHandler } from "./middlewares/error.middleware.js";

import categoryRoutes from "./modules/categories/category.routes.js";

import bookRoutes from "./modules/books/book.routes.js";

import loanRoutes from "./modules/loans/loan.routes.js";

import staffScheduleRoutes from "./modules/staff-schedules/staff-schedule.routes.js";

import announcementRoutes from "./modules/announcements/announcement.routes.js";

import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";

import userRoutes from "./modules/users/user.routes.js";

import notificationRoutes from "./modules/notifications/notification.routes.js";

import reportRoutes from "./modules/reports/report.routes.js";

import { runOverdueReminderJob } from "./modules/notifications/overdueReminder.job.js";

import activityLogRoutes from "./modules/activity-logs/activity-log.routes.js";

const app = express();

app.use(helmet());

app.use(cors({
  origin: process.env.FRONTEND_URL?.replace(/\/$/, ""),
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(morgan("dev"));

// Halaman utama
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Bookly API",
    application: "Bookly",
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Bookly API is running",
  });
});

// Auth routes
app.use("/api/auth", authRoutes);

app.use("/api/categories", categoryRoutes);

app.use("/api/books", bookRoutes);

app.use("/api/loans", loanRoutes);

app.use("/api/staff-schedules", staffScheduleRoutes);

app.use("/api/announcements", announcementRoutes);

app.use("/api/dashboard", dashboardRoutes);

app.use("/api/users", userRoutes);

app.use("/api/notifications", notificationRoutes);

app.use("/api/reports", reportRoutes);

app.use("/api/activity-logs", activityLogRoutes);

// Dipanggil otomatis oleh Vercel Cron setiap hari (00:00 UTC = 07:00 WIB)
app.get("/api/cron/overdue-reminder", async (req, res, next) => {
  try {
    const secret = process.env.CRON_SECRET;

    if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const created = await runOverdueReminderJob();

    return res.status(200).json({ success: true, created });
  } catch (error) {
    next(error);
  }
});

// Middleware 404
app.use(notFound);

// Middleware error
app.use(errorHandler);

export default app;
