import { Router } from "express";
import { db } from "@workspace/db";
import { transactionsTable } from "@workspace/db";
import { sql, count, sum } from "drizzle-orm";
import {
  CreateTransactionBody,
  ListTransactionsQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const query = ListTransactionsQueryParams.safeParse(req.query);
    const params = query.success ? query.data : {};

    let q = db.select().from(transactionsTable).$dynamic();
    const conditions: ReturnType<typeof sql>[] = [];

    if (params.status) conditions.push(sql`${transactionsTable.status} = ${params.status}`);
    if (params.type) conditions.push(sql`${transactionsTable.type} = ${params.type}`);
    if (params.memberId) conditions.push(sql`${transactionsTable.memberId} = ${params.memberId}`);

    if (conditions.length > 0) {
      q = q.where(sql.join(conditions, sql` AND `)) as typeof q;
    }

    const transactions = await q.orderBy(sql`${transactionsTable.createdAt} desc`).limit(100);
    res.json(
      transactions.map((t) => ({
        ...t,
        amount: Number(t.amount),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "list transactions error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = CreateTransactionBody.parse(req.body);
    const [tx] = await db.insert(transactionsTable).values({
      memberId: body.memberId ?? null,
      memberName: null,
      amount: String(body.amount),
      description: body.description,
      date: body.date ?? new Date().toISOString().split("T")[0],
      status: body.status ?? "paid",
      type: body.type ?? "membership",
    }).returning();
    res.status(201).json({ ...tx, amount: Number(tx.amount) });
  } catch (err) {
    req.log.error({ err }, "create transaction error");
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/summary", async (req, res) => {
  try {
    const [totalRes] = await db.select({ total: sum(transactionsTable.amount) })
      .from(transactionsTable)
      .where(sql`${transactionsTable.status} = 'paid'`);
    const [outstandingRes] = await db.select({ total: sum(transactionsTable.amount) })
      .from(transactionsTable)
      .where(sql`${transactionsTable.status} IN ('pending', 'overdue')`);
    const [paidCountRes] = await db.select({ count: count() })
      .from(transactionsTable)
      .where(sql`${transactionsTable.status} = 'paid'`);
    const [pendingCountRes] = await db.select({ count: count() })
      .from(transactionsTable)
      .where(sql`${transactionsTable.status} IN ('pending', 'overdue')`);

    res.json({
      totalRevenue: Number(totalRes.total ?? 0),
      outstandingInvoices: Number(outstandingRes.total ?? 0),
      paidCount: paidCountRes.count,
      pendingCount: pendingCountRes.count,
    });
  } catch (err) {
    req.log.error({ err }, "transaction summary error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
