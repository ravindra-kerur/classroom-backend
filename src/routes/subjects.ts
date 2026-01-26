import { Router } from "express";
import {
  and,
  count,
  desc,
  eq,
  getTableColumns,
  ilike,
  or,
  sql,
} from "drizzle-orm";
import { departments, subjects } from "../db/schema";
import { db } from "../db";

const router = Router();

// GET all subjects with optional search, filtering and agination
router.get("/", async (req, res) => {
  try {
    const { search, department, page = 1, limit = 10 } = req.query;

    const currentPage = Math.max(1, parseInt(String(page), 10) || 1);
    const limitPerPage = Math.min(
      Math.max(1, parseInt(String(limit), 10) || 10),
      100,
    );

    const offset = (currentPage - 1) * limitPerPage;

    const filterCondition = [];

    // If search query exists, filter by subject name OR subject code
    if (search) {
      filterCondition.push(
        or(
          ilike(subjects.name, `%${search}%`),
          ilike(subjects.code, `%${search}%`),
        ),
      );
    }

    // If department filter exists, match department name
    if (department) {
      // filterCondition.push(ilike(departments.name, `%${department}%`));
      filterCondition.push(
        ilike(
          departments.name,
          `%${String(department).replace(/[%_]/g, "\\$&")}%`,
        ),
      );
    }

    // Combine all filters using AND if any exists
    const whereClause =
      filterCondition.length > 0 ? and(...filterCondition) : undefined;

    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(subjects)
      .leftJoin(departments, eq(subjects.departmentId, departments.id))
      .where(whereClause);

    const totalCount = countResult[0]?.count ?? 0;

    const subjectList = await db
      .select({
        ...getTableColumns(subjects),
        department: { ...getTableColumns(departments) },
      })
      .from(subjects)
      .leftJoin(departments, eq(subjects.departmentId, departments.id))
      .where(whereClause)
      .orderBy(desc(subjects.createdAt))
      .limit(limitPerPage)
      .offset(offset);

    res.status(200).json({
      data: subjectList,
      pagination: {
        page: currentPage,
        limit: limitPerPage,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limitPerPage),
      },
    });
  } catch (error) {
    console.error(`GET /subjects error: ${error}`);
    res.json({ error: "Failed to get subjects" });
  }
});

// // GET /subjects/:id - get a subject by id
// router.get('/:id', (req, res) => {
// 	res.json({ message: `Get subject with id ${req.params.id}` });
// });

// // POST /subjects - create a new subject
// router.post('/', (req, res) => {
// 	res.json({ message: 'Create a new subject' });
// });

// // PUT /subjects/:id - update a subject by id
// router.put('/:id', (req, res) => {
// 	res.json({ message: `Update subject with id ${req.params.id}` });
// });

// // DELETE /subjects/:id - delete a subject by id
// router.delete('/:id', (req, res) => {
// 	res.json({ message: `Delete subject with id ${req.params.id}` });
// });

export default router;
