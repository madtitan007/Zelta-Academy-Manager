import { Router } from "express";
import { db } from "@workspace/db";
import { nutritionTable } from "@workspace/db";
import { sql, sum } from "drizzle-orm";
import {
  CreateNutritionEntryBody,
  ListNutritionEntriesQueryParams,
  GetDailyNutritionTotalsQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const query = ListNutritionEntriesQueryParams.safeParse(req.query);
    const params = query.success ? query.data : {};

    let q = db.select().from(nutritionTable).$dynamic();
    const conditions: ReturnType<typeof sql>[] = [];

    if (params.memberId) conditions.push(sql`${nutritionTable.memberId} = ${params.memberId}`);
    if (params.date) conditions.push(sql`${nutritionTable.date} = ${params.date}`);

    if (conditions.length > 0) {
      q = q.where(sql.join(conditions, sql` AND `)) as typeof q;
    }

    const entries = await q.orderBy(sql`${nutritionTable.createdAt} desc`).limit(50);
    res.json(
      entries.map((e) => ({
        ...e,
        protein: Number(e.protein),
        carbs: Number(e.carbs),
        fats: Number(e.fats),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "list nutrition error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = CreateNutritionEntryBody.parse(req.body);
    const [entry] = await db.insert(nutritionTable).values({
      memberId: body.memberId ?? null,
      meal: body.meal,
      calories: body.calories,
      protein: String(body.protein),
      carbs: String(body.carbs),
      fats: String(body.fats),
      date: body.date ?? new Date().toISOString().split("T")[0],
    }).returning();
    res.status(201).json({
      ...entry,
      protein: Number(entry.protein),
      carbs: Number(entry.carbs),
      fats: Number(entry.fats),
    });
  } catch (err) {
    req.log.error({ err }, "create nutrition error");
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/daily-totals", async (req, res) => {
  try {
    const query = GetDailyNutritionTotalsQueryParams.safeParse(req.query);
    const params = query.success ? query.data : {};
    const date = params.date ?? new Date().toISOString().split("T")[0];

    const conditions = [sql`${nutritionTable.date} = ${date}`];
    if (params.memberId) conditions.push(sql`${nutritionTable.memberId} = ${params.memberId}`);

    const [totals] = await db
      .select({
        calories: sql<number>`coalesce(sum(${nutritionTable.calories}), 0)`,
        protein: sql<number>`coalesce(sum(${nutritionTable.protein}), 0)`,
        carbs: sql<number>`coalesce(sum(${nutritionTable.carbs}), 0)`,
        fats: sql<number>`coalesce(sum(${nutritionTable.fats}), 0)`,
      })
      .from(nutritionTable)
      .where(sql.join(conditions, sql` AND `));

    res.json({
      calories: Number(totals.calories),
      protein: Number(totals.protein),
      carbs: Number(totals.carbs),
      fats: Number(totals.fats),
      date,
    });
  } catch (err) {
    req.log.error({ err }, "daily nutrition totals error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
