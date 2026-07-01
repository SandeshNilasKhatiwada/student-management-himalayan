import { Request, Response } from "express";
import { DB, User } from "../models/db";

export const authController = {
  signIn: async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        res.status(400).json({ error: "Email and password are required" });
        return;
      }

      const users = DB.getUsers();
      const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

      if (!user || user.password !== password) {
        res.status(401).json({ error: "Invalid institutional credentials" });
        return;
      }

      // Do not return password to the frontend
      const { password: _, ...userWithoutPassword } = user;
      res.json({
        user: userWithoutPassword,
        token: `mock-token-${user.id}`,
      });
    } catch (err) {
      console.error("Sign-in controller error", err);
      res.status(500).json({ error: "Internal server error during sign-in" });
    }
  },

  signUp: async (req: Request, res: Response): Promise<void> => {
    try {
      const { fullName, email, department, password } = req.body;
      if (!fullName || !email || !department || !password) {
        res.status(400).json({ error: "All registration fields are required" });
        return;
      }

      const users = DB.getUsers();
      const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
      if (exists) {
        res.status(400).json({ error: "An administrator with this email already exists" });
        return;
      }

      const newUser: User = {
        id: `user-${Date.now()}`,
        name: fullName,
        email: email,
        password: password,
        department: department,
      };

      users.push(newUser);
      DB.saveUsers(users);

      const { password: _, ...userWithoutPassword } = newUser;
      res.status(201).json({
        user: userWithoutPassword,
        token: `mock-token-${newUser.id}`,
      });
    } catch (err) {
      console.error("Sign-up controller error", err);
      res.status(500).json({ error: "Internal server error during registration" });
    }
  },

  getCurrentUser: async (req: Request, res: Response): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        res.status(401).json({ error: "No authorization token provided" });
        return;
      }

      const token = authHeader.split(" ")[1];
      const userId = token.replace("mock-token-", "");

      const users = DB.getUsers();
      const user = users.find((u) => u.id === userId);

      if (!user) {
        res.status(401).json({ error: "Invalid token or user session expired" });
        return;
      }

      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (err) {
      console.error("Get current user error", err);
      res.status(500).json({ error: "Internal server error validating session" });
    }
  },
};
