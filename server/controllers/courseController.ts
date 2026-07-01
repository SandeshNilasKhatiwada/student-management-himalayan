import { Request, Response } from "express";
import { DB, Course } from "../models/db";

export const courseController = {
  getAll: async (req: Request, res: Response): Promise<void> => {
    try {
      const courses = DB.getCourses();
      res.json(courses);
    } catch (err) {
      console.error("Get courses controller error", err);
      res.status(500).json({ error: "Internal server error retrieving course catalog" });
    }
  },

  create: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id, title, instructor, credits, enrolledCount, maxCapacity } = req.body;

      if (!id || !title || !instructor || credits === undefined || maxCapacity === undefined) {
        res.status(400).json({ error: "ID, Title, Instructor, Credits, and Maximum Capacity are required" });
        return;
      }

      const courses = DB.getCourses();
      if (courses.some((c) => c.id.toLowerCase() === id.toLowerCase())) {
        res.status(400).json({ error: "A course with this catalog code already exists" });
        return;
      }

      const newCourse: Course = {
        id: id.toUpperCase(),
        title,
        instructor,
        credits: Number(credits),
        enrolledCount: Number(enrolledCount || 0),
        maxCapacity: Number(maxCapacity),
      };

      courses.push(newCourse);
      DB.saveCourses(courses);

      res.status(201).json(newCourse);
    } catch (err) {
      console.error("Create course error", err);
      res.status(500).json({ error: "Internal server error creating course catalog item" });
    }
  },

  update: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { title, instructor, credits, enrolledCount, maxCapacity } = req.body;

      const courses = DB.getCourses();
      const index = courses.findIndex((c) => c.id === id);

      if (index === -1) {
        res.status(404).json({ error: "Course catalog item not found" });
        return;
      }

      const updatedCourse: Course = {
        ...courses[index],
        title: title !== undefined ? title : courses[index].title,
        instructor: instructor !== undefined ? instructor : courses[index].instructor,
        credits: credits !== undefined ? Number(credits) : courses[index].credits,
        enrolledCount: enrolledCount !== undefined ? Number(enrolledCount) : courses[index].enrolledCount,
        maxCapacity: maxCapacity !== undefined ? Number(maxCapacity) : courses[index].maxCapacity,
      };

      courses[index] = updatedCourse;
      DB.saveCourses(courses);

      res.json(updatedCourse);
    } catch (err) {
      console.error("Update course error", err);
      res.status(500).json({ error: "Internal server error updating course catalog item" });
    }
  },

  delete: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const courses = DB.getCourses();
      const initialLength = courses.length;

      const filteredCourses = courses.filter((c) => c.id !== id);

      if (filteredCourses.length === initialLength) {
        res.status(404).json({ error: "Course catalog item not found" });
        return;
      }

      DB.saveCourses(filteredCourses);
      res.json({ message: "Course catalog item successfully removed", id });
    } catch (err) {
      console.error("Delete course error", err);
      res.status(500).json({ error: "Internal server error deleting course catalog item" });
    }
  },
};
