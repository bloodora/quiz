import express from "express";
import db from "../db.ts";
import { authenticateToken, authorizeRole } from "../auth.ts";

const router = express.Router();

// Get analytics overview
router.get("/overview", authenticateToken, authorizeRole(["super_admin", "admin", "teacher"]), (req, res) => {
  try {
    const totalStudents = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'student'").get() as any;
    const avgScore = db.prepare("SELECT AVG(score) as avg FROM submissions WHERE status = 'submitted'").get() as any;
    const totalQuizzes = db.prepare("SELECT COUNT(*) as count FROM submissions WHERE status = 'submitted'").get() as any;
    
    const passRateData = db.prepare(`
      SELECT 
        (SUM(CASE WHEN s.score >= e.passing_marks THEN 1 ELSE 0 END) * 100.0 / COUNT(*)) as pass_rate
      FROM submissions s
      JOIN exams e ON s.exam_id = e.id
      WHERE s.status = 'submitted'
    `).get() as any;

    res.json({
      totalStudents: totalStudents.count || 0,
      avgScore: Math.round((avgScore.avg || 0) * 10) / 10,
      totalQuizzes: totalQuizzes.count || 0,
      passRate: Math.round(passRateData.pass_rate || 0)
    });
  } catch (error) {
    console.error("Analytics Overview Error:", error);
    res.status(500).json({ error: "Failed to fetch analytics overview" });
  }
});

// Get registration trends
router.get("/trends", authenticateToken, authorizeRole(["super_admin", "admin", "teacher"]), (req, res) => {
  try {
    const trends = db.prepare(`
      SELECT date(created_at) as date, COUNT(*) as count
      FROM users
      WHERE role = 'student'
      GROUP BY date(created_at)
      ORDER BY date ASC
      LIMIT 30
    `).all();
    res.json(trends);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch trends" });
  }
});

// Get performance by subject
router.get("/subjects", authenticateToken, authorizeRole(["super_admin", "admin", "teacher"]), (req, res) => {
  try {
    const subjectPerformance = db.prepare(`
      SELECT s.name as subject, AVG(sub.score) as averageScore
      FROM subjects s
      JOIN exams e ON s.id = e.subject_id
      JOIN submissions sub ON e.id = sub.exam_id
      WHERE sub.status = 'submitted'
      GROUP BY s.id
      ORDER BY averageScore DESC
    `).all();
    res.json(subjectPerformance);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch subject performance" });
  }
});

export default router;
