import { Router } from "express";
import { db } from "@workspace/db";
import { classesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import {
  CreateClassBody,
  UpdateClassBody,
  UpdateClassParams,
  DeleteClassParams,
  GetClassParams,
  BookClassParams,
  ListClassesQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const query = ListClassesQueryParams.safeParse(req.query);
    const params = query.success ? query.data : {};

    let q = db.select().from(classesTable).$dynamic();
    const conditions: ReturnType<typeof sql>[] = [];

    if (params.day) conditions.push(sql`${classesTable.day} = ${params.day}`);
    if (params.coach) conditions.push(sql`${classesTable.coach} ilike ${'%' + params.coach + '%'}`);

    if (conditions.length > 0) {
      q = q.where(sql.join(conditions, sql` AND `)) as typeof q;
    }

    const classes = await q.orderBy(classesTable.day, classesTable.time);
    res.json(classes);
  } catch (err) {
    req.log.error({ err }, "list classes error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = CreateClassBody.parse(req.body);
    const [cls] = await db.insert(classesTable).values({
      name: body.name,
      coach: body.coach,
      day: body.day,
      time: body.time,
      duration: body.duration,
      capacity: body.capacity,
    }).returning();
    res.status(201).json(cls);
  } catch (err) {
    req.log.error({ err }, "create class error");
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = GetClassParams.parse({ id: Number(req.params.id) });
    const [cls] = await db.select().from(classesTable).where(eq(classesTable.id, id));
    if (!cls) return res.status(404).json({ error: "Not found" });
    res.json(cls);
  } catch (err) {
    req.log.error({ err }, "get class error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { id } = UpdateClassParams.parse({ id: Number(req.params.id) });
    const body = UpdateClassBody.parse(req.body);
    const [cls] = await db.update(classesTable).set(body).where(eq(classesTable.id, id)).returning();
    if (!cls) return res.status(404).json({ error: "Not found" });
    res.json(cls);
  } catch (err) {
    req.log.error({ err }, "update class error");
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = DeleteClassParams.parse({ id: Number(req.params.id) });
    await db.delete(classesTable).where(eq(classesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "delete class error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/book", async (req, res) => {
  try {
    const { id } = BookClassParams.parse({ id: Number(req.params.id) });
    const [cls] = await db.select().from(classesTable).where(eq(classesTable.id, id));
    if (!cls) return res.status(404).json({ error: "Not found" });
    if (cls.booked >= cls.capacity) return res.status(400).json({ error: "Class is full" });
    const [updated] = await db.update(classesTable)
      .set({ booked: cls.booked + 1 })
      .where(eq(classesTable.id, id))
      .returning();
    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "book class error");
    res.status(400).json({ error: "Bad request" });
  }
});

export default router;
