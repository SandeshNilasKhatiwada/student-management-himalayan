import { Router } from "express";
import { authController } from "../controllers/authController";
import { studentController } from "../controllers/studentController";
import { courseController } from "../controllers/courseController";
import { transactionController } from "../controllers/transactionController";

const router = Router();

// Authentication Routes
router.post("/auth/signin", authController.signIn);
router.post("/auth/signup", authController.signUp);
router.get("/auth/me", authController.getCurrentUser);

// Student Routes
router.get("/students", studentController.getAll);
router.post("/students", studentController.create);
router.put("/students/:id", studentController.update);
router.delete("/students/:id", studentController.delete);

// Course Routes
router.get("/courses", courseController.getAll);
router.post("/courses", courseController.create);
router.put("/courses/:id", courseController.update);
router.delete("/courses/:id", courseController.delete);

// Transaction Routes
router.get("/transactions", transactionController.getAll);
router.post("/transactions", transactionController.create);

export default router;
