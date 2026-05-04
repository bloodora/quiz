import express from "express";
import { v4 as uuidv4 } from "uuid";
import db from "../db.ts";
import { authenticateToken, authorizeRole } from "../auth.ts";

const router = express.Router();

// Get all exams for a subject/class (Student/Teacher)
router.get("/", authenticateToken, (req, res) => {
  const { class_id, subject_id } = req.query;
  const user = (req as any).user;
  const params: any[] = [];
  let query = `
    SELECT e.*, s.name as subject_name 
    FROM exams e 
    LEFT JOIN subjects s ON e.subject_id = s.id 
    WHERE 1=1
  `;
  
  if (user.role === 'student') {
    query += " AND e.status = 'published'";
  } else if (user.role === 'teacher') {
    query += " AND (e.teacher_id = ? OR e.status = 'published')";
    params.push(user.id);
  }
  // super_admin and admin see all
  
  if (class_id) {
    query += " AND subject_id IN (SELECT id FROM subjects WHERE class_id = ?)";
    params.push(class_id);
  }
  
  if (subject_id) {
    query += " AND subject_id = ?";
    params.push(subject_id);
  }

  try {
    const exams = db.prepare(query).all(...params);
    res.json(exams);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch exams" });
  }
});

// Create exam (Teacher/Admin/SuperAdmin)
router.post("/", authenticateToken, authorizeRole(["teacher", "admin", "super_admin"]), (req, res) => {
  const { title, description, subject_id, start_time, end_time, duration, total_marks, passing_marks, negative_marking, random_questions } = req.body;
  const teacher_id = (req as any).user.id;
  const id = uuidv4();

  if (!title || !subject_id || !duration || !passing_marks) {
    return res.status(400).json({ error: "Missing required fields: title, subject_id, duration, and passing_marks are required." });
  }

  try {
    db.prepare(`
      INSERT INTO exams (id, title, description, subject_id, teacher_id, start_time, end_time, duration, total_marks, passing_marks, negative_marking, random_questions, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')
    `).run(id, title, description, subject_id, teacher_id, start_time, end_time, duration, total_marks, passing_marks, negative_marking || 0, random_questions || 1);
    
    res.status(201).json({ id, title });
  } catch (error) {
    console.error("Create Exam Error:", error);
    res.status(500).json({ error: "Failed to create exam" });
  }
});

// Add questions to exam
router.post("/:examId/questions", authenticateToken, authorizeRole(["teacher", "admin"]), (req, res) => {
  const { examId } = req.params;
  const { questions } = req.body; // Array of questions with options

  const transaction = db.transaction((qs) => {
    for (const q of qs) {
      const qId = uuidv4();
      db.prepare(`
        INSERT INTO questions (id, exam_id, question_text, question_type, points, explanation, image_url)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(qId, examId, q.text, q.type || 'mcq', q.points || 1, q.explanation, q.image_url);

      for (const opt of q.options) {
        db.prepare(`
          INSERT INTO options (id, question_id, option_text, is_correct)
          VALUES (?, ?, ?, ?)
        `).run(uuidv4(), qId, opt.text, opt.is_correct ? 1 : 0);
      }
    }
  });

  try {
    transaction(questions);
    res.json({ message: "Questions added successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to add questions" });
  }
});

// Get exam with questions (for taking exam)
router.get("/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  try {
    const exam = db.prepare(`
      SELECT e.*, s.name as subject_name 
      FROM exams e 
      LEFT JOIN subjects s ON e.subject_id = s.id 
      WHERE e.id = ?
    `).get(id) as any;
    if (!exam) return res.status(404).json({ error: "Exam not found" });

    // Enforce schedule and status for students
    if ((req as any).user.role === 'student') {
      if (exam.status !== 'published') {
        return res.status(403).json({ error: "Exam is not published" });
      }
      const now = new Date();
      if (exam.start_time && new Date(exam.start_time) > now) {
        return res.status(403).json({ error: "Exam hasn't started yet" });
      }
      if (exam.end_time && new Date(exam.end_time) < now) {
        return res.status(403).json({ error: "Exam has ended" });
      }
    }

    const questions = db.prepare("SELECT * FROM questions WHERE exam_id = ?").all(id) as any[];
    const questionIds = questions.map(q => q.id);
    
    if (questionIds.length > 0) {
      const placeholders = questionIds.map(() => '?').join(',');
      const allOptions = db.prepare(`SELECT * FROM options WHERE question_id IN (${placeholders})`).all(...questionIds) as any[];
      
      for (const q of questions) {
        q.options = allOptions.filter(o => o.question_id === q.id).map(o => ({
          id: o.id,
          option_text: o.option_text
        }));
      }
    }

    res.json({ ...exam, questions });
  } catch (error) {
    console.error("Fetch Exam Details Error:", error);
    res.status(500).json({ error: "Failed to fetch exam details" });
  }
});

// Update exam status
router.patch("/:id/status", authenticateToken, authorizeRole(["teacher", "admin", "super_admin"]), (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const result = db.prepare("UPDATE exams SET status = ? WHERE id = ?").run(status, id);
    if (result.changes === 0) return res.status(404).json({ error: "Exam not found" });
    res.json({ message: "Status updated successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to update status" });
  }
});

export default router;
