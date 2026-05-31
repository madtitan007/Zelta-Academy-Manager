import { pgTable, text, serial, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const nutritionTable = pgTable("nutrition", {
  id: serial("id").primaryKey(),
  memberId: integer("member_id"),
  meal: text("meal").notNull(),
  calories: integer("calories").notNull().default(0),
  protein: numeric("protein", { precision: 6, scale: 1 }).notNull().default("0"),
  carbs: numeric("carbs", { precision: 6, scale: 1 }).notNull().default("0"),
  fats: numeric("fats", { precision: 6, scale: 1 }).notNull().default("0"),
  date: text("date").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertNutritionSchema = createInsertSchema(nutritionTable).omit({ id: true, createdAt: true });
export type InsertNutrition = z.infer<typeof insertNutritionSchema>;
export type Nutrition = typeof nutritionTable.$inferSelect;
