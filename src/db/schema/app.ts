import {
    integer,
    jsonb,
    pgEnum,
    pgTable,
    text,
    timestamp,
    unique,
    varchar,
    index,
    primaryKey
} from "drizzle-orm/pg-core";
import {relations} from "drizzle-orm";
import { user } from "./auth";
// import {user} from "./auth.ts";

export const classStatusEnum = pgEnum("class_status", [
  "active",
  "inactive",
  "archived",
]);

const timestamps = {
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().$onUpdate(() => new Date()).notNull()
}

export const departments = pgTable('departments', {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    code: varchar('code', {length: 50}).notNull().unique(),
    name: varchar('name', {length: 255}).notNull(),
    description: varchar('description', {length: 255}),
    ...timestamps
});

export const subjects = pgTable('subjects', {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    departmentId: integer('department_id').notNull().references(() => departments.id, { onDelete: 'restrict' }),
    name: varchar('name', {length: 255}).notNull(),
    code: varchar('code', {length: 50}).notNull().unique(),
    description: varchar('description', {length: 255}),
    ...timestamps
});

export const classes = pgTable('classes', {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    subjectId: integer('subject_id').notNull().references(() => subjects.id, { onDelete: 'cascade' }),
    teacherId: text('teacher_id').notNull().references(() => user.id, { onDelete: 'restrict' }),
    inviteCode: text('invite_code').notNull().unique(),
    name: varchar('name', {length: 255}).notNull(),
    bannerCldPubId: text('banner_cld_pub_id'),
    bannerUrl: text('banner_url'),
    description: text('description'),
    capacity: integer('capacity').default(50).notNull(),
    status: classStatusEnum('status').default('active').notNull(),
    schedules: jsonb('schedules').$type<any[]>().default([]).notNull(),
    ...timestamps
}, (table) => [
    index('classes_subject_id_idx').on(table.subjectId),
    index('classes_teacher_id_idx').on(table.teacherId),
]);

export const enrollments = pgTable('enrollments', {
    studentId: text('student_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
    classId: integer('class_id').notNull().references(() => classes.id, { onDelete: 'cascade' }),
}, (table) => [
    primaryKey({ columns: [table.studentId, table.classId] }),
    unique('enrollments_student_id_class_id_unique').on(table.studentId, table.classId),
    index('enrollments_student_id_idx').on(table.studentId),
    index('enrollments_class_id_idx').on(table.classId),
]);

export const departmentRelations = relations(departments, ({ many }) => ({ subjects: many(subjects) }));

export const subjectsRelations = relations(subjects, ({ one, many }) => ({
    department: one(departments, {
        fields: [subjects.departmentId],
        references: [departments.id],
    }),
    classes: many(classes)
}));

export const classesRelations = relations(classes, ({ one, many }) => ({
    subject: one(subjects, {
        fields: [classes.subjectId],
        references: [subjects.id],
    }),
    teacher: one(user, {
        fields: [classes.teacherId],
        references: [user.id],
    }),
    enrollments: many(enrollments)
}));

export const enrollmentsRelations = relations(enrollments, ({ one }) => ({
    student: one(user, {
        fields: [enrollments.studentId],
        references: [user.id],
    }),
    class: one(classes, {
        fields: [enrollments.classId],
        references: [classes.id],
    }),
}));

export type Department = typeof departments.$inferSelect;
export type NewDepartment = typeof departments.$inferInsert;

export type Subject = typeof subjects.$inferSelect;
export type NewSubject = typeof subjects.$inferInsert;

export type Class = typeof classes.$inferSelect;
export type NewClass = typeof classes.$inferInsert;

export type Enrollment = typeof enrollments.$inferSelect;
export type NewEnrollment = typeof enrollments.$inferInsert;

// import { relations } from "drizzle-orm";
// import {
//   integer,
//   pgTable,
//   timestamp,
//   varchar,
//   text,
//   pgEnum,
//   json,
//   index,
//   uniqueIndex,
// } from "drizzle-orm/pg-core";
// import { user } from "./auth";

// const timestamps = {
//   createdAt: timestamp("created_at").defaultNow().notNull(),
//   updatedAt: timestamp("updated_at")
//     .defaultNow()
//     .$onUpdate(() => new Date())
//     .notNull(),
// };

// export const departments = pgTable("departments", {
//   id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
//   code: varchar("code", { length: 50 }).notNull().unique(),
//   name: varchar("name", { length: 225 }).notNull(),
//   description: varchar("description", { length: 225 }),
//   ...timestamps,
// });

// export const subjects = pgTable("subjects", {
//   id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
//   departmentId: integer("department_id")
//     .notNull()
//     .references(() => departments.id, { onDelete: "restrict" }),
//   code: varchar("code", { length: 50 }).notNull().unique(),
//   name: varchar("name", { length: 225 }).notNull(),
//   description: varchar("description", { length: 225 }),
//   ...timestamps,
// });

// // departments is the parent table
// // subjects is the child table
// // many(subjects) means a department is related to multiple subjects
// // For getting the subjects related to a specific department
// export const departmentRelations = relations(departments, ({ many }) => ({
//   subjects: many(subjects),
// }));

// // For getting the departments related to a specific subject
// export const subjectsRelations = relations(subjects, ({ one, many }) => ({
//   department: one(departments, {
//     fields: [subjects.departmentId],
//     references: [departments.id],
//   }),
// }));

// // Enum for class status
// export const classStatus = pgEnum("class_status", ["active", "inactive", "archived"]);

// // Classes table
// export const classes = pgTable(
//   "classes",
//   {
//     id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
//     subjectId: integer("subject_id")
//       .notNull()
//       .references(() => subjects.id, { onDelete: "cascade" }),
//     teacherId: text("teacher_id")
//       .notNull()
//       .references(() => user.id, { onDelete: "restrict" }),
//     inviteCode: varchar("invite_code", { length: 100 }).notNull(),
//     name: varchar("name", { length: 255 }).notNull(),
//     bannerCldPubId: text("banner_cld_pub_id"),
//     bannerUrl: text("banner_url"),
//     description: text("description"),
//     capacity: integer("capacity").default(50).notNull(),
//     status: classStatus("status").notNull().default("active"),
//     schedules: json("schedules").array(),
//     ...timestamps,
//   },
//   (table) => ({
//     subjectIdx: index("classes_subject_id_idx").on(table.subjectId),
//     teacherIdx: index("classes_teacher_id_idx").on(table.teacherId),
//     inviteCodeUnique: uniqueIndex("classes_invite_code_unique").on(table.inviteCode),
//   })
// );

// // Enrollments table
// export const enrollments = pgTable(
//   "enrollments",
//   {
//     id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
//     studentId: text("student_id")
//       .notNull()
//       .references(() => user.id, { onDelete: "cascade" }),
//     classId: integer("class_id")
//       .notNull()
//       .references(() => classes.id, { onDelete: "cascade" }),
//     ...timestamps,
//   },
//   (table) => ({
//     studentIdx: index("enrollments_student_id_idx").on(table.studentId),
//     classIdx: index("enrollments_class_id_idx").on(table.classId),
//     studentClassUnique: uniqueIndex("enrollments_student_class_unique").on(table.studentId, table.classId),
//   })
// );

// // Relations for classes and enrollments
// export const classesRelations = relations(classes, ({ one, many }) => ({
//   subject: one(subjects, {
//     fields: [classes.subjectId],
//     references: [subjects.id],
//   }),
//   teacher: one(user, {
//     fields: [classes.teacherId],
//     references: [user.id],
//   }),
//   enrollments: many(enrollments),
// }));

// export const enrollmentsRelations = relations(enrollments, ({ one }) => ({
//   student: one(user, {
//     fields: [enrollments.studentId],
//     references: [user.id],
//   }),
//   class: one(classes, {
//     fields: [enrollments.classId],
//     references: [classes.id],
//   }),
// }));

// // Take the structure of the departments table
// // Infer (automatically figure out) what a selected row looks like
// // Use that as a TypeScript type called Department
// export type Department = typeof departments.$inferSelect;

// // NewDepartment represents what data you must (or can) provide when adding a department.
// export type NewDepartment = typeof departments.$inferInsert;

// export type Subject = typeof subjects.$inferSelect;
// export type NewSubject = typeof subjects.$inferInsert;

// export type Class = typeof classes.$inferSelect;
// export type NewClass = typeof classes.$inferInsert;

// export type Enrollment = typeof enrollments.$inferSelect;
// export type NewEnrollment = typeof enrollments.$inferInsert;

// // $inferSelect → data you get from the database
// // $inferInsert → data you send to the database
