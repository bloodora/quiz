import express from "express";
import { v4 as uuidv4 } from "uuid";
import db from "../db.ts";
import { authenticateToken } from "../auth.ts";

const router = express.Router();

router.post("/:examId/submit", authenticateToken, (req, res) => {
  const { examId } = req.params;
  const { answers } = req.body; // { questionId: optionId }
  const userId = (req as any).user.id;
  const submissionId = uuidv4();

  try {
    const exam = db.prepare("SELECT * FROM exams WHERE id = ?").get(examId) as any;
    if (!exam) return res.status(404).json({ error: "Exam not found" });

    // Check if player already submitted
    const existing = db.prepare("SELECT id FROM submissions WHERE user_id = ? AND exam_id = ? AND status = 'submitted'").get(userId, examId);
    if (existing) {
      return res.status(400).json({ error: "Exam already submitted" });
    }

    const questions = db.prepare("SELECT id, points FROM questions WHERE exam_id = ?").all(examId) as any[];
    
    // Pre-fetch correct options in one query
    const questionIds = questions.map(q => q.id);
    let correctOptions: any[] = [];
    if (questionIds.length > 0) {
      const placeholders = questionIds.map(() => '?').join(',');
      correctOptions = db.prepare(`SELECT id, question_id FROM options WHERE question_id IN (${placeholders}) AND is_correct = 1`).all(...questionIds);
    }

    let score = 0;

    const transaction = db.transaction(() => {
      db.prepare(`
        INSERT INTO submissions (id, user_id, exam_id, status, submitted_at)
        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
      `).run(submissionId, userId, examId, "submitted");

      for (const question of questions) {
        const correctOption = correctOptions.find(o => o.question_id === question.id);
        const selectedOptionId = answers[question.id];
        
        if (selectedOptionId) {
          db.prepare(`
            INSERT INTO answers (submission_id, question_id, selected_option_id)
            VALUES (?, ?, ?)
          `).run(submissionId, question.id, selectedOptionId);

          if (correctOption && selectedOptionId === correctOption.id) {
            score += question.points;
          } else {
            score -= (exam.negative_marking || 0);
          }
        }
      }

      db.prepare("UPDATE submissions SET score = ? WHERE id = ?").run(Math.max(0, score), submissionId);
    });

    transaction();
    res.json({ message: "Exam submitted successfully", score: Math.max(0, score) });
  } catch (error) {
    console.error("Submission Error:", error);
    res.status(500).json({ error: "Failed to submit exam" });
  }
});

// Get user performance / results
router.get("/my-results", authenticateToken, (req, res) => {
  const userId = (req as any).user.id;
  try {
    const results = db.prepare(`
      SELECT s.*, e.title as exam_title 
      FROM submissions s 
      JOIN exams e ON s.exam_id = e.id 
      WHERE s.user_id = ? 
      ORDER BY s.submitted_at DESC
    `).all(userId);
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch results" });
  }
});

router.get("/recent-activity", authenticateToken, (req, res) => {
  const { role, id } = (req as any).user;
  try {
    let query = `
      SELECT s.*, e.title as exam_title, u.full_name as user_name, u.avatar
      FROM submissions s 
      JOIN exams e ON s.exam_id = e.id 
      JOIN users u ON s.user_id = u.id
    `;
    const params: any[] = [];

    if (role === 'teacher') {
      query += " WHERE e.teacher_id = ?";
      params.push(id);
    } else if (role === 'student') {
      query += " WHERE s.user_id = ?";
      params.push(id);
    }
    // super_admin and admin see all

    query += " ORDER BY s.submitted_at DESC LIMIT 10";
    
    const results = db.prepare(query).all(...params);
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch recent activity" });
  }
});

router.get("/:examId/result", authenticateToken, (req, res) => {
  const { examId } = req.params;
  const userId = (req as any).user.id;
  
  try {
    const submission = db.prepare(`
      SELECT * FROM submissions WHERE exam_id = ? AND user_id = ? AND status = 'submitted'
      ORDER BY submitted_at DESC LIMIT 1
    `).get(examId, userId) as any;

    if (!submission) return res.status(404).json({ error: "No submission found" });

    const questions = db.prepare(`
      SELECT q.id, q.question_text, q.explanation, q.points, a.selected_option_id
      FROM questions q
      LEFT JOIN answers a ON q.id = a.question_id AND a.submission_id = ?
      WHERE q.exam_id = ?
    `).all(submission.id, examId) as any[];

    const options = db.prepare(`
      SELECT id, question_id, option_text, is_correct
      FROM options
      WHERE question_id IN (SELECT id FROM questions WHERE exam_id = ?)
    `).all(examId) as any[];

    const result = {
      ...submission,
      questions: questions.map(q => ({
        ...q,
        options: options.filter(o => o.question_id === q.id)
      }))
    };

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch submission result" });
  }
});

export default router;
