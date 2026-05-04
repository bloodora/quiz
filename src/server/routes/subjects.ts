import express from "express";
import { v4 as uuidv4 } from "uuid";
import db from "../db.ts";
import { authenticateToken, authorizeRole } from "../auth.ts";

const router = express.Router();

router.get("/", authenticateToken, (req, res) => {
  try {
    const subjects = db.prepare("SELECT * FROM subjects ORDER BY name ASC").all();
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch subjects" });
  }
});

router.post("/", authenticateToken, authorizeRole(["admin", "super_admin"]), (req, res) => {
  const { name, class_id } = req.body;
  if (!name) return res.status(400).json({ error: "Name is required" });

  try {
    const id = uuidv4();
    db.prepare("INSERT INTO subjects (id, name, class_id) VALUES (?, ?, ?)").run(id, name, class_id || null);
    res.status(201).json({ id, name });
  } catch (error) {
    res.status(500).json({ error: "Failed to create subject" });
  }
});

router.delete("/:id", authenticateToken, authorizeRole(["admin", "super_admin"]), (req, res) => {
  try {
    db.prepare("DELETE FROM subjects WHERE id = ?").run(req.params.id);
    res.json({ message: "Subject deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete subject" });
  }
});

export default router;
