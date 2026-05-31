import { Router } from "express";
import { db } from "@workspace/db";
import { coachesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateCoachBody,
  UpdateCoachBody,
  UpdateCoachParams,
  DeleteCoachParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const coaches = await db.select().from(coachesTable).orderBy(coachesTable.name);
    res.json(
      coaches.map((c) => ({
        ...c,
        rating: Number(c.rating),
        specializations: c.specializations ?? [],
      }))
    );
  } catch (err) {
    req.log.error({ err }, "list coaches error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = CreateCoachBody.parse(req.body);
    const [coach] = await db.insert(coachesTable).values({
      name: body.name,
      email: body.email ?? null,
      phone: body.phone ?? null,
      bio: body.bio ?? null,
      specializations: body.specializations ?? [],
      rating: String(body.rating ?? 4.5),
      clients: body.clients ?? 0,
      sessions: body.sessions ?? 0,
    }).returning();
    res.status(201).json({ ...coach, rating: Number(coach.rating) });
  } catch (err) {
    req.log.error({ err }, "create coach error");
    res.status(400).json({ error: "Bad request" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { id } = UpdateCoachParams.parse({ id: Number(req.params.id) });
    const body = UpdateCoachBody.parse(req.body);
    const updateData: Record<string, unknown> = { ...body };
    if (body.rating !== undefined) updateData.rating = String(body.rating);
    const [coach] = await db.update(coachesTable).set(updateData).where(eq(coachesTable.id, id)).returning();
    if (!coach) return res.status(404).json({ error: "Not found" });
    res.json({ ...coach, rating: Number(coach.rating) });
  } catch (err) {
    req.log.error({ err }, "update coach error");
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = DeleteCoachParams.parse({ id: Number(req.params.id) });
    await db.delete(coachesTable).where(eq(coachesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "delete coach error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
