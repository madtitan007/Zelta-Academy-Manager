import { Router } from "express";
import { db } from "@workspace/db";
import { settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { UpdateSettingsBody } from "@workspace/api-zod";

const router = Router();

async function ensureSettings() {
  const [existing] = await db.select().from(settingsTable).limit(1);
  if (!existing) {
    const [settings] = await db.insert(settingsTable).values({}).returning();
    return settings;
  }
  return existing;
}

router.get("/", async (req, res) => {
  try {
    const settings = await ensureSettings();
    res.json({ ...settings, updatedAt: settings.updatedAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "get settings error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/", async (req, res) => {
  try {
    const settings = await ensureSettings();
    const body = UpdateSettingsBody.parse(req.body);
    const [updated] = await db.update(settingsTable).set(body).where(eq(settingsTable.id, settings.id)).returning();
    res.json({ ...updated, updatedAt: updated.updatedAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "update settings error");
    res.status(400).json({ error: "Bad request" });
  }
});

export default router;
