import { pgTable, text, serial, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const settingsTable = pgTable("settings", {
  id: serial("id").primaryKey(),
  studioName: text("studio_name").notNull().default("Zelta Training Academy"),
  address: text("address").notNull().default("507 North Azusa Ave. Suite A, La Puente, CA 91744"),
  phone: text("phone").notNull().default("(626) 324-7482"),
  email: text("email").notNull().default("admin@zeltaacademy.com"),
  website: text("website"),
  timezone: text("timezone").notNull().default("America/Los_Angeles"),
  currency: text("currency").notNull().default("USD"),
  notifyNewSignups: boolean("notify_new_signups").notNull().default(true),
  notifyPayments: boolean("notify_payments").notNull().default(true),
  notifyClassCapacity: boolean("notify_class_capacity").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSettingsSchema = createInsertSchema(settingsTable).omit({ id: true, updatedAt: true });
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settingsTable.$inferSelect;
