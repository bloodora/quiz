import express from "express";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcryptjs";
import db from "../db.ts";
import { authenticateToken } from "../auth.ts";

const router = express.Router();

// Middleware to check role hierarchy
const authorizeUserManagement = (req: any, res: any, next: any) => {
  const { role } = req.user;
  if (['super_admin', 'admin', 'teacher'].includes(role)) {
    next();
  } else {
    res.status(403).json({ error: "Access denied" });
  }
};

// Helper for audit logs
const logAction = (userId: string, action: string, details: string) => {
  db.prepare("INSERT INTO audit_logs (id, user_id, action, details) VALUES (?, ?, ?, ?)")
    .run(uuidv4(), userId, action, details);
};

router.get("/", authenticateToken, authorizeUserManagement, (req, res) => {
  const { role: requesterRole } = (req as any).user;
  let users;

  try {
    if (requesterRole === 'super_admin') {
      users = db.prepare("SELECT * FROM users").all();
    } else if (requesterRole === 'admin') {
      // Admins can see teachers and students
      users = db.prepare("SELECT * FROM users WHERE role IN ('teacher', 'student')").all();
    } else {
      // Teachers can only see students
      users = db.prepare("SELECT * FROM users WHERE role = 'student'").all();
    }
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

router.post("/", authenticateToken, authorizeUserManagement, (req, res) => {
  const { 
    full_name, email, password, role: newUserRole, phone,
    student_id, roll_number, registration_number, class: className, section, group_name, shift,
    gender, dob, blood_group, religion, nationality, parent_name, parent_phone, address
  } = req.body;
  const { id: requesterId, role: requesterRole } = (req as any).user;

  // Validation: Hierarchy check
  if (requesterRole === 'admin' && newUserRole === 'super_admin') {
    return res.status(403).json({ error: "Admins cannot create Super Admins" });
  }
  if (requesterRole === 'teacher' && (newUserRole === 'admin' || newUserRole === 'super_admin' || newUserRole === 'teacher')) {
    return res.status(403).json({ error: "Teachers can only create students" });
  }

  try {
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (existing) return res.status(400).json({ error: "Email already exists" });

    const id = uuidv4();
    const hashedPassword = bcrypt.hashSync(password || "123456", 10);
    
    db.prepare(`
      INSERT INTO users (
        id, full_name, email, password_hash, role, phone, created_by,
        student_id, roll_number, registration_number, class, section, group_name, shift,
        gender, dob, blood_group, religion, nationality, parent_name, parent_phone, address
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, full_name, email, hashedPassword, newUserRole, phone || null, requesterId,
      student_id || null, roll_number || null, registration_number || null, className || null, section || null, group_name || null, shift || null,
      gender || null, dob || null, blood_group || null, religion || null, nationality || "Bangladeshi", parent_name || null, parent_phone || null, address || null
    );

    logAction(requesterId, "CREATE_USER", `Created ${newUserRole}: ${email}`);
    res.status(201).json({ message: "User created successfully", id });
  } catch (error) {
    console.error("Create User Error:", error);
    res.status(500).json({ error: "Failed to create user" });
  }
});

router.patch("/:id", authenticateToken, authorizeUserManagement, (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const { id: requesterId, role: requesterRole } = (req as any).user;

  try {
    const target = db.prepare("SELECT role FROM users WHERE id = ?").get(id) as any;
    if (!target) return res.status(404).json({ error: "User not found" });

    // Validate permission to edit
    if (requesterRole === 'admin' && target.role === 'super_admin') {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    if (requesterRole === 'teacher' && target.role !== 'student') {
      return res.status(403).json({ error: "Teachers can only edit students" });
    }

    const allowedFields = [
      'full_name', 'email', 'role', 'phone', 'is_active',
      'student_id', 'roll_number', 'registration_number', 'class', 'section', 'group_name', 'shift',
      'gender', 'dob', 'blood_group', 'religion', 'nationality', 'parent_name', 'parent_phone', 'address'
    ];
    const fields = Object.keys(updates).filter(k => allowedFields.includes(k));
    const finalUpdates: any = { ...updates };

    if (updates.password) {
      finalUpdates.password_hash = bcrypt.hashSync(updates.password, 10);
      fields.push('password_hash');
    }

    const setClause = fields.map(f => `${f} = ?`).join(', ');
    const values = fields.map(f => finalUpdates[f]);
    
    if (fields.length > 0) {
      db.prepare(`UPDATE users SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(...values, id);
      logAction(requesterId, "UPDATE_USER", `Updated user ${id}: ${fields.join(', ')}`);
    }

    res.json({ message: "User updated successfully" });
  } catch (error) {
    console.error("Update User Error:", error);
    res.status(500).json({ error: "Failed to update user" });
  }
});

router.delete("/:id", authenticateToken, authorizeUserManagement, (req, res) => {
  const { id } = req.params;
  const { id: requesterId, role: requesterRole } = (req as any).user;

  try {
    const target = db.prepare("SELECT role FROM users WHERE id = ?").get(id) as any;
    if (!target) return res.status(404).json({ error: "User not found" });

    if (requesterRole === 'admin' && target.role === 'super_admin') {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    if (requesterRole === 'teacher' && target.role !== 'student') {
      return res.status(403).json({ error: "Insufficient permissions" });
    }

    db.prepare("DELETE FROM users WHERE id = ?").run(id);
    logAction(requesterId, "DELETE_USER", `Deleted user: ${id}`);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete user" });
  }
});

export default router;
