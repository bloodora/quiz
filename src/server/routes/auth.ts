import express from "express";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import db from "../db.ts";
import { generateToken, authenticateToken } from "../auth.ts";

const router = express.Router();

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
    
    if (!user || user.is_active === 0 || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    
    // Update last login
    db.prepare("UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?").run(user.id);

    const token = generateToken({ id: user.id, role: user.role, email: user.email });
    
    res.json({
      token,
      user: {
        id: user.id,
        name: user.full_name,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        school_id: user.school_id,
        force_password_change: user.force_password_change === 1,
        profile_completed: user.profile_completed === 1,
        student_id: user.student_id,
        roll_number: user.roll_number,
        registration_number: user.registration_number,
        class: user.class,
        section: user.section,
        group_name: user.group_name,
        shift: user.shift,
        gender: user.gender,
        dob: user.dob,
        blood_group: user.blood_group,
        religion: user.religion,
        nationality: user.nationality,
        parent_name: user.parent_name,
        parent_phone: user.parent_phone,
        address: user.address,
        avatar: user.avatar,
        phone: user.phone
      }
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/change-password", authenticateToken, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = (req as any).user.id;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: "Current and new password are required" });
  }

  try {
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as any;
    if (!bcrypt.compareSync(currentPassword, user.password_hash)) {
      return res.status(400).json({ error: "Incorrect current password" });
    }

    const hashedPassword = bcrypt.hashSync(newPassword, 10);
    db.prepare("UPDATE users SET password_hash = ?, force_password_change = 0 WHERE id = ?").run(hashedPassword, userId);
    
    res.json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("Change Password Error:", error);
    res.status(500).json({ error: "Failed to update password" });
  }
});

// Registration removed for security as requested
// Account creation is now handled by authorized users in /api/users

router.get("/me", authenticateToken, (req, res) => {
  const userId = (req as any).user.id;
  try {
    const user = db.prepare(`
      SELECT id, full_name as name, email, role, school_id, profile_completed,
      student_id, roll_number, registration_number, class, section, group_name, shift,
      gender, dob, blood_group, religion, nationality, parent_name, parent_phone, address 
      FROM users WHERE id = ?
    `).get(userId);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch user data" });
  }
});

router.post("/update-profile", authenticateToken, (req, res) => {
  const userId = (req as any).user.id;
  const { 
    full_name, phone, avatar,
    student_id, roll_number, registration_number, class: className, section, group_name, shift,
    gender, dob, blood_group, religion, nationality, parent_name, parent_phone, address
  } = req.body;
  
  try {
    db.prepare(`
      UPDATE users 
      SET full_name = ?, phone = ?, avatar = ?, profile_completed = 1,
      student_id = ?, roll_number = ?, registration_number = ?, class = ?, section = ?, group_name = ?, shift = ?,
      gender = ?, dob = ?, blood_group = ?, religion = ?, nationality = ?, parent_name = ?, parent_phone = ?, address = ?
      WHERE id = ?
    `).run(
      full_name, phone || null, avatar || null,
      student_id || null, roll_number || null, registration_number || null, className || null, section || null, group_name || null, shift || null,
      gender || null, dob || null, blood_group || null, religion || null, nationality || null, parent_name || null, parent_phone || null, address || null,
      userId
    );
    
    res.json({ message: "Profile updated successfully" });
  } catch (error) {
    console.error("Update Profile Error:", error);
    res.status(500).json({ error: "Failed to update profile" });
  }
});

export default router;
