import { Request, Response } from "express";
import { DB, Student } from "../models/db";

export const studentController = {
  getAll: async (req: Request, res: Response): Promise<void> => {
    try {
      const { department, status, search, page = "1", limit = "10" } = req.query;

      let students = DB.getStudents();

      // Filter by department
      if (department && department !== "All Departments") {
        students = students.filter(
          (s) => s.department.toLowerCase() === (department as string).toLowerCase()
        );
      }

      // Filter by status
      if (status && status !== "All Statuses") {
        students = students.filter(
          (s) => s.status.toLowerCase() === (status as string).toLowerCase()
        );
      }

      // Search keyword
      if (search) {
        const query = (search as string).toLowerCase();
        students = students.filter(
          (s) =>
            s.name.toLowerCase().includes(query) ||
            s.id.toLowerCase().includes(query) ||
            s.enrolledCourse.toLowerCase().includes(query)
        );
      }

      // Pagination
      const pageNum = parseInt(page as string, 10) || 1;
      const limitNum = parseInt(limit as string, 10) || 10;
      const total = students.length;

      const startIndex = (pageNum - 1) * limitNum;
      const endIndex = pageNum * limitNum;
      const paginatedStudents = students.slice(startIndex, endIndex);

      res.json({
        students: paginatedStudents,
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
      });
    } catch (err) {
      console.error("Get students controller error", err);
      res.status(500).json({ error: "Internal server error retrieving student records" });
    }
  },

  create: async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, enrolledCourse, date, status, department, contactNumber } = req.body;

      if (!name || !enrolledCourse || !status || !department) {
        res.status(400).json({ error: "Name, enrolled course, status, and department are required" });
        return;
      }

      const students = DB.getStudents();
      
      // Auto-generate a beautiful custom sequential Student ID (e.g. #STU-2024-032)
      const year = new Date().getFullYear();
      const count = students.length + 1;
      const id = `#STU-${year}-${String(count).padStart(4, "0")}`;

      const newStudent: Student = {
        id,
        name,
        enrolledCourse,
        date: date || new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        status,
        department,
        contactNumber: contactNumber || "+1 (555) 000-0000",
      };

      students.unshift(newStudent); // add to the front
      DB.saveStudents(students);

      res.status(201).json(newStudent);
    } catch (err) {
      console.error("Create student error", err);
      res.status(500).json({ error: "Internal server error creating student record" });
    }
  },

  update: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { name, enrolledCourse, date, status, department, contactNumber } = req.body;

      const students = DB.getStudents();
      const index = students.findIndex((s) => s.id === id);

      if (index === -1) {
        res.status(404).json({ error: "Student record not found" });
        return;
      }

      const updatedStudent: Student = {
        ...students[index],
        name: name !== undefined ? name : students[index].name,
        enrolledCourse: enrolledCourse !== undefined ? enrolledCourse : students[index].enrolledCourse,
        date: date !== undefined ? date : students[index].date,
        status: status !== undefined ? status : students[index].status,
        department: department !== undefined ? department : students[index].department,
        contactNumber: contactNumber !== undefined ? contactNumber : students[index].contactNumber,
      };

      students[index] = updatedStudent;
      DB.saveStudents(students);

      res.json(updatedStudent);
    } catch (err) {
      console.error("Update student error", err);
      res.status(500).json({ error: "Internal server error updating student record" });
    }
  },

  delete: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const students = DB.getStudents();
      const initialLength = students.length;

      const filteredStudents = students.filter((s) => s.id !== id);

      if (filteredStudents.length === initialLength) {
        res.status(404).json({ error: "Student record not found" });
        return;
      }

      DB.saveStudents(filteredStudents);
      res.json({ message: "Student record successfully archived", id });
    } catch (err) {
      console.error("Delete student error", err);
      res.status(500).json({ error: "Internal server error deleting student record" });
    }
  },
};
