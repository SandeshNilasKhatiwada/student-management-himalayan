import { Request, Response } from "express";
import { DB, Transaction } from "../models/db";

export const transactionController = {
  getAll: async (req: Request, res: Response): Promise<void> => {
    try {
      const transactions = DB.getTransactions();
      res.json(transactions);
    } catch (err) {
      console.error("Get transactions controller error", err);
      res.status(500).json({ error: "Internal server error retrieving financial records" });
    }
  },

  create: async (req: Request, res: Response): Promise<void> => {
    try {
      const { studentName, studentId, type, amount, status, date } = req.body;

      if (!studentName || !studentId || !type || amount === undefined || !status) {
        res.status(400).json({ error: "Student name, reference ID, payment type, amount, and status are required" });
        return;
      }

      const transactions = DB.getTransactions();

      // Auto-generate transaction ID (e.g., #TRX-94025)
      const count = transactions.length;
      const id = `#TRX-${94021 + count}`;

      const newTransaction: Transaction = {
        id,
        studentName,
        studentId,
        type,
        amount: Number(amount),
        status,
        date: date || new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      };

      transactions.unshift(newTransaction); // Add to the front
      DB.saveTransactions(transactions);

      res.status(201).json(newTransaction);
    } catch (err) {
      console.error("Create transaction error", err);
      res.status(500).json({ error: "Internal server error posting financial transaction" });
    }
  },
};
