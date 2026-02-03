import express from "express";
import Expense from "../models/Expense.js";
import auth from "../middleware/authMiddleware.js";

const router = express.Router();

/* ===============================
   ADD EXPENSE
================================ */
router.post("/", auth, async (req, res) => {
  try {
    const { title, amount, category, date } = req.body;

    if (!title || !amount || !category || category === "Select a Category") {
      return res.status(400).json({ message: "All fields are required" });
    }

    const expense = await Expense.create({
      title,
      amount,
      category,
      date,
      userId: req.user.id, // 🔐 linked to logged-in user
    });

    res.status(201).json(expense);
  } catch (err) {
    console.error("ADD EXPENSE ERROR:", err);
    res.status(500).json({ message: "Server error while adding expense" });
  }
});

/* ===============================
   GET EXPENSES (WITH USER INFO)
================================ */
router.get("/", auth, async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.user.id })
      .populate("userId", "name email") // ✅ USER NAME / EMAIL
      .sort({ date: -1 });

    res.json(expenses);
  } catch (err) {
    console.error("GET EXPENSES ERROR:", err);
    res.status(500).json({ message: "Failed to fetch expenses" });
  }
});

/* ===============================
   UPDATE EXPENSE (EDIT / SAVE)
================================ */
router.put("/:id", auth, async (req, res) => {
  try {
    const { title, amount, category, date } = req.body;

    const updatedExpense = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id }, // 🔐 ownership check
      { title, amount, category, date },
      { new: true }
    );

    if (!updatedExpense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json(updatedExpense);
  } catch (err) {
    console.error("UPDATE EXPENSE ERROR:", err);
    res.status(500).json({ message: "Failed to update expense" });
  }
});

/* ===============================
   DELETE EXPENSE
================================ */
router.delete("/:id", auth, async (req, res) => {
  try {
    const deleted = await Expense.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json({ message: "Expense deleted" });
  } catch (err) {
    console.error("DELETE EXPENSE ERROR:", err);
    res.status(500).json({ message: "Failed to delete expense" });
  }
});

// routes/expenseRoutes.js
router.delete("/clear/:userId", async (req, res) => {
  try {
    await Expense.deleteMany({ userId: req.params.userId });
    res.status(200).json({ message: "All expenses deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete expenses" });
  }
});

export default router;
