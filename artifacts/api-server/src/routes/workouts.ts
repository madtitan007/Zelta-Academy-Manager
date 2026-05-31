import { Router } from "express";
import { db } from "@workspace/db";
import { workoutsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import {
  CreateWorkoutBody,
  DeleteWorkoutParams,
  ListWorkoutsQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const query = ListWorkoutsQueryParams.safeParse(req.query);
    const params = query.success ? query.data : {};

    let q = db.select().from(workoutsTable).$dynamic();
    const conditions: ReturnType<typeof sql>[] = [];

    if (params.category) conditions.push(sql`${workoutsTable.category} = ${params.category}`);
    if (params.difficulty) conditions.push(sql`${workoutsTable.difficulty} = ${params.difficulty}`);

    if (conditions.length > 0) {
      q = q.where(sql.join(conditions, sql` AND `)) as typeof q;
    }

    const workouts = await q.orderBy(workoutsTable.name);
    res.json(workouts);
  } catch (err) {
    req.log.error({ err }, "list workouts error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = CreateWorkoutBody.parse(req.body);
    const [workout] = await db.insert(workoutsTable).values({
      name: body.name,
      category: body.category,
      difficulty: body.difficulty ?? "Intermediate",
      duration: body.duration,
      description: body.description ?? null,
      muscleGroup: body.muscleGroup ?? null,
      equipment: body.equipment ?? null,
    }).returning();
    res.status(201).json(workout);
  } catch (err) {
    req.log.error({ err }, "create workout error");
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = DeleteWorkoutParams.parse({ id: Number(req.params.id) });
    await db.delete(workoutsTable).where(eq(workoutsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "delete workout error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
