import { Router } from "express";
import { dashboardStats, properties } from "../mockData.js";

export const adminRouter = Router();

adminRouter.get("/overview", (_req, res) => {
  res.json({
    stats: dashboardStats,
    bookingTrend: [
      { month: "Jan", bookings: 18, revenue: 210000 },
      { month: "Feb", bookings: 24, revenue: 290000 },
      { month: "Mar", bookings: 31, revenue: 380000 },
      { month: "Apr", bookings: 42, revenue: 520000 },
      { month: "May", bookings: 31, revenue: 410000 }
    ],
    aiActions: [
      { name: "Auto send", value: 74 },
      { name: "Agent review", value: 18 },
      { name: "Escalate", value: 8 }
    ],
    properties: properties.slice(0, 5)
  });
});

adminRouter.post("/contact", (req, res) => {
  res.status(201).json({ status: "received", ticketId: `CNT-${Date.now()}`, payload: req.body });
});
