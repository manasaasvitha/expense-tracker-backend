import express from "express";
import History from "../models/History.js";

const router = express.Router();

router.get("/:email", async (req, res) => {
  try {
    const history = await History.find({ email: req.params.email }).sort({
      deletedAt: -1,
    });

    res.json(history);
  } catch (err) {
    res.status(500).json({ message: "Error fetching history" });
  }
});

export default router;
