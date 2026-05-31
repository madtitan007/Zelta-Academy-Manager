import { Router } from "express";
import { db } from "@workspace/db";
import { membersTable, classesTable, transactionsTable } from "@workspace/db";
import { count, sum, sql } from "drizzle-orm";

const router = Router();

router.get("/summary", async (_req, res) => {
  try {
    const [revenueRes] = await db.select({ total: sum(transactionsTable.amount) })
      .from(transactionsTable)
      .where(sql`${transactionsTable.status} = 'paid'`);
    const totalRevenue = Number(revenueRes.total ?? 0);
    const [memberRes] = await db.select({ count: count() }).from(membersTable);
    const memberCount = memberRes.count || 1;

    const mrr = totalRevenue / 7;
    const ltv = mrr * 18;
    const cac = 85;
    const churnRate = 5.8;

    res.json({ mrr, churnRate, ltv, cac });
  } catch (err) {
    _req.log.error({ err }, "analytics summary error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/top-classes", async (_req, res) => {
  try {
    const classes = await db.select().from(classesTable).orderBy(sql`${classesTable.booked} desc`).limit(8);
    const result = classes.map((c) => ({
      name: c.name,
      attendanceRate: c.capacity > 0 ? Math.round((c.booked / c.capacity) * 100) : 0,
      totalBookings: c.booked,
    }));
    res.json(result);
  } catch (err) {
    _req.log.error({ err }, "top classes error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/acquisition-sources", async (_req, res) => {
  res.json([
    { source: "Referral", count: 412, percentage: 32.1 },
    { source: "Social Media", count: 358, percentage: 27.9 },
    { source: "Walk-In", count: 243, percentage: 18.9 },
    { source: "Website", count: 186, percentage: 14.5 },
    { source: "Other", count: 85, percentage: 6.6 },
  ]);
});

export default router;
