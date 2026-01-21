import { relations } from "drizzle-orm";
import { integer, pgTable, timestamp, varchar } from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
};

export const departments = pgTable("departments", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  name: varchar("name", { length: 225 }).notNull(),
  description: varchar("description", { length: 225 }),
  ...timestamps,
});

export const subjects = pgTable("subjects", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  departmentId: integer("department_id")
    .notNull()
    .references(() => departments.id, { onDelete: "restrict" }),
  code: varchar("code", { length: 50 }).notNull().unique(),
  name: varchar("name", { length: 225 }).notNull(),
  description: varchar("description", { length: 225 }),
  ...timestamps,
});

// departments is the parent table
// subjects is the child table
// many(subjects) means a department is related to multiple subjects
// For getting the subjects related to a specific department
export const departmentRelations = relations(departments, ({ many }) => ({
  subjects: many(subjects),
}));

// For getting the departments related to a specific subject
export const subjectsRelations = relations(subjects, ({ one, many }) => ({
  department: one(departments, {
    fields: [subjects.departmentId],
    references: [departments.id],
  }),
}));

// Take the structure of the departments table
// Infer (automatically figure out) what a selected row looks like
// Use that as a TypeScript type called Department
export type Department = typeof departments.$inferSelect;

// NewDepartment represents what data you must (or can) provide when adding a department.
export type NewDepartment = typeof departments.$inferInsert;

export type Subject = typeof subjects.$inferSelect;
export type NewSubject = typeof subjects.$inferInsert;

// $inferSelect → data you get from the database
// $inferInsert → data you send to the database
