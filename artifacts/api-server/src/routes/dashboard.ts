import { Router } from "express";
import { db } from "@workspace/db";
import { membersTable, classesTable, transactionsTable, activityTable } from "@workspace/db";
import { count, sum, gte, sql } from "drizzle-orm";

const router = Router();

router.get("/stats", async (req, res) => {
  try {
    const [totalMembersRes] = await db.select({ count: count() }).from(membersTable);
    const [activeTodayRes] = await db.select({ count: count() }).from(membersTable).where(sql`${membersTable.status} = 'active'`);
    const [revenueRes] = await db.select({ total: sum(transactionsTable.amount) }).from(transactionsTable).where(sql`${transactionsTable.status} = 'paid'`);
    const [classesRes] = await db.select({ count: count() }).from(classesTable);
    const [newSignupsRes] = await db.select({ count: count() }).from(membersTable).where(sql`${membersTable.status} = 'trial'`);

    res.json({
      totalMembers: totalMembersRes.count,
      activeToday: Math.floor(activeTodayRes.count * 0.27),
      monthlyRevenue: Number(revenueRes.total ?? 0),
      classesThisWeek: classesRes.count,
      newSignups: newSignupsRes.count,
      retentionRate: 94.2,
    });
  } catch (err) {
    req.log.error({ err }, "dashboard stats error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/revenue-chart", async (_req, res) => {
  res.json({
    labels: ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May"],
    values: [42000, 58000, 51000, 67000, 72000, 68000, 87420],
  });
});

router.get("/attendance-chart", async (_req, res) => {
  res.json({
    labels: ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May"],
    values: [280, 320, 295, 340, 310, 365, 347],
  });
});

router.get("/membership-distribution", async (_req, res) => {
  try {
    const plans = ["Elite", "Pro", "Starter"];
    const distribution = await Promise.all(
      plans.map(async (plan) => {
        const [res] = await db.select({ count: count() }).from(membersTable).where(sql`${membersTable.plan} = ${plan}`);
        return { plan, count: res.count };
      })
    );
    res.json(distribution);
  } catch (err) {
    _req.log.error({ err }, "membership distribution error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/recent-activity", async (req, res) => {
  try {
    const activities = await db
      .select()
      .from(activityTable)
      .orderBy(sql`${activityTable.timestamp} desc`)
      .limit(10);

    res.json(
      activities.map((a) => ({
        id: a.id,
        type: a.type,
        memberName: a.memberName,
        description: a.description,
        timestamp: a.timestamp.toISOString(),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "recent activity error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
