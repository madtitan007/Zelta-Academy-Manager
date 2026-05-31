import { Router } from "express";
import { db } from "@workspace/db";
import { membersTable, activityTable } from "@workspace/db";
import { eq, ilike, sql } from "drizzle-orm";
import {
  CreateMemberBody,
  UpdateMemberBody,
  UpdateMemberParams,
  DeleteMemberParams,
  GetMemberParams,
  ListMembersQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const query = ListMembersQueryParams.safeParse(req.query);
    const params = query.success ? query.data : {};

    let q = db.select().from(membersTable).$dynamic();
    const conditions: ReturnType<typeof sql>[] = [];

    if (params.plan) conditions.push(sql`${membersTable.plan} = ${params.plan}`);
    if (params.status) conditions.push(sql`${membersTable.status} = ${params.status}`);
    if (params.search) conditions.push(
      sql`(${membersTable.name} ilike ${'%' + params.search + '%'} OR ${membersTable.email} ilike ${'%' + params.search + '%'})`
    );

    if (conditions.length > 0) {
      q = q.where(sql.join(conditions, sql` AND `)) as typeof q;
    }

    const members = await q.orderBy(sql`${membersTable.createdAt} desc`);
    res.json(members);
  } catch (err) {
    req.log.error({ err }, "list members error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = CreateMemberBody.parse(req.body);
    const [member] = await db.insert(membersTable).values({
      name: body.name,
      email: body.email,
      phone: body.phone ?? null,
      plan: body.plan ?? "Starter",
      status: body.status ?? "active",
      joinedDate: body.joinedDate ?? new Date().toISOString().split("T")[0],
      notes: body.notes ?? null,
    }).returning();

    await db.insert(activityTable).values({
      type: "signup",
      memberName: member.name,
      description: `New member joined — ${member.plan} plan`,
      memberId: member.id,
    });

    res.status(201).json(member);
  } catch (err) {
    req.log.error({ err }, "create member error");
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = GetMemberParams.parse({ id: Number(req.params.id) });
    const [member] = await db.select().from(membersTable).where(eq(membersTable.id, id));
    if (!member) return res.status(404).json({ error: "Not found" });
    res.json(member);
  } catch (err) {
    req.log.error({ err }, "get member error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { id } = UpdateMemberParams.parse({ id: Number(req.params.id) });
    const body = UpdateMemberBody.parse(req.body);
    const [member] = await db.update(membersTable).set(body).where(eq(membersTable.id, id)).returning();
    if (!member) return res.status(404).json({ error: "Not found" });
    res.json(member);
  } catch (err) {
    req.log.error({ err }, "update member error");
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = DeleteMemberParams.parse({ id: Number(req.params.id) });
    await db.delete(membersTable).where(eq(membersTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "delete member error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
