import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(process.cwd(), "database.sqlite");
const db = new Database(dbPath);

// Enable WAL mode for better performance
db.pragma("journal_mode = WAL");
db.pragma("synchronous = NORMAL");

export function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schools (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      address TEXT,
      contact TEXT,
      settings TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS classes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      school_id TEXT,
      FOREIGN KEY (school_id) REFERENCES schools(id)
    );

    CREATE TABLE IF NOT EXISTS sections (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      class_id TEXT,
      FOREIGN KEY (class_id) REFERENCES classes(id)
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT CHECK(role IN ('super_admin', 'admin', 'teacher', 'student')) NOT NULL,
      school_id TEXT,
      class_id TEXT,
      section_id TEXT,
      phone TEXT,
      avatar TEXT,
      is_active INTEGER DEFAULT 1,
      created_by TEXT,
      last_login DATETIME,
      force_password_change INTEGER DEFAULT 1,
      profile_completed INTEGER DEFAULT 0,
      student_id TEXT,
      roll_number TEXT,
      registration_number TEXT,
      class TEXT,
      section TEXT,
      group_name TEXT,
      shift TEXT,
      gender TEXT,
      dob TEXT,
      blood_group TEXT,
      religion TEXT,
      nationality TEXT,
      parent_name TEXT,
      parent_phone TEXT,
      address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (school_id) REFERENCES schools(id),
      FOREIGN KEY (class_id) REFERENCES classes(id),
      FOREIGN KEY (section_id) REFERENCES sections(id)
    );

    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_users_school ON users(school_id);
    CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      action TEXT NOT NULL,
      details TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS subjects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      class_id TEXT,
      FOREIGN KEY (class_id) REFERENCES classes(id)
    );

    CREATE TABLE IF NOT EXISTS exams (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      subject_id TEXT,
      teacher_id TEXT,
      start_time DATETIME,
      end_time DATETIME,
      duration INTEGER,
      total_marks INTEGER,
      passing_marks INTEGER,
      negative_marking REAL DEFAULT 0,
      random_questions INTEGER DEFAULT 1,
      status TEXT CHECK(status IN ('published', 'closed')) DEFAULT 'published',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (subject_id) REFERENCES subjects(id),
      FOREIGN KEY (teacher_id) REFERENCES users(id)
    );

    CREATE INDEX IF NOT EXISTS idx_exams_subject ON exams(subject_id);
    CREATE INDEX IF NOT EXISTS idx_exams_teacher ON exams(teacher_id);
    CREATE INDEX IF NOT EXISTS idx_exams_status ON exams(status);

    CREATE TABLE IF NOT EXISTS questions (
      id TEXT PRIMARY KEY,
      exam_id TEXT,
      question_text TEXT NOT NULL,
      question_type TEXT DEFAULT 'mcq',
      points INTEGER DEFAULT 1,
      explanation TEXT,
      image_url TEXT,
      audio_url TEXT,
      FOREIGN KEY (exam_id) REFERENCES exams(id)
    );

    CREATE INDEX IF NOT EXISTS idx_questions_exam ON questions(exam_id);

    CREATE TABLE IF NOT EXISTS options (
      id TEXT PRIMARY KEY,
      question_id TEXT,
      option_text TEXT NOT NULL,
      is_correct INTEGER DEFAULT 0,
      FOREIGN KEY (question_id) REFERENCES questions(id)
    );

    CREATE INDEX IF NOT EXISTS idx_options_question ON options(question_id);

    CREATE TABLE IF NOT EXISTS submissions (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      exam_id TEXT,
      score REAL DEFAULT 0,
      started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      submitted_at DATETIME,
      status TEXT DEFAULT 'ongoing',
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (exam_id) REFERENCES exams(id)
    );

    CREATE INDEX IF NOT EXISTS idx_submissions_user ON submissions(user_id);
    CREATE INDEX IF NOT EXISTS idx_submissions_exam ON submissions(exam_id);

    CREATE TABLE IF NOT EXISTS answers (
      submission_id TEXT,
      question_id TEXT,
      selected_option_id TEXT,
      PRIMARY KEY (submission_id, question_id),
      FOREIGN KEY (submission_id) REFERENCES submissions(id),
      FOREIGN KEY (question_id) REFERENCES questions(id)
    );

    CREATE TABLE IF NOT EXISTS notices (
      id TEXT PRIMARY KEY,
      school_id TEXT,
      title TEXT NOT NULL,
      content TEXT,
      target_role TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (school_id) REFERENCES schools(id)
    );

    CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      title TEXT NOT NULL,
      description TEXT,
      badge_url TEXT,
      earned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // Handle migrations for unified column names if table already exists
  const tableInfo = db.prepare("PRAGMA table_info(users)").all() as any[];
  const columns = tableInfo.map(col => col.name);
  
  if (columns.includes('name') && !columns.includes('full_name')) {
    db.exec("ALTER TABLE users RENAME COLUMN name TO full_name;");
  }
  if (columns.includes('password') && !columns.includes('password_hash')) {
    db.exec("ALTER TABLE users RENAME COLUMN password TO password_hash;");
  }
  if (!columns.includes('profile_completed')) {
    db.exec("ALTER TABLE users ADD COLUMN profile_completed INTEGER DEFAULT 0;");
  }

  const studentCols = [
    'student_id', 'roll_number', 'registration_number', 'class', 'section', 
    'group_name', 'shift', 'gender', 'dob', 'blood_group', 'religion', 
    'nationality', 'parent_name', 'parent_phone', 'address'
  ];

  studentCols.forEach(col => {
    if (!columns.includes(col)) {
      db.exec(`ALTER TABLE users ADD COLUMN ${col} TEXT;`);
    }
  });

  const superAdminEmail = 'superadmin@kgschool.com';
  const superAdminId = 'super-admin-001';
  const superAdmin = db.prepare("SELECT * FROM users WHERE email = ? OR id = ?").get(superAdminEmail, superAdminId);
  
  if (!superAdmin) {
    const hashedPassword = bcrypt.hashSync("SuperAdmin@123", 10);
    db.prepare(`
      INSERT INTO users (id, full_name, email, password_hash, role, force_password_change)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(superAdminId, "Global Super Administrator", superAdminEmail, hashedPassword, "super_admin", 0);
    console.log(`Super Admin seeded: ${superAdminEmail}`);
  }

  // Seed Default Admin if not exists
  const defaultAdminEmail = 'default@gmail.com';
  const defaultAdminId = 'admin-001';
  const admin = db.prepare("SELECT * FROM users WHERE email = ? OR id = ?").get(defaultAdminEmail, defaultAdminId);
  
  if (!admin) {
    const hashedPassword = bcrypt.hashSync("123456", 10);
    db.prepare(`
      INSERT INTO users (id, full_name, email, password_hash, role, force_password_change)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(defaultAdminId, "Institutional Administrator", defaultAdminEmail, hashedPassword, "admin", 1);
    console.log(`Default Admin seeded: ${defaultAdminEmail}`);
  }

  // Seed Default Subjects
  const subjects = ['Mathematics', 'Science', 'English', 'Computer Science', 'History'];
  const checkSubject = db.prepare("SELECT * FROM subjects LIMIT 1").get();
  if (!checkSubject) {
    const insertSubject = db.prepare("INSERT INTO subjects (id, name) VALUES (?, ?)");
    subjects.forEach(name => {
      insertSubject.run(uuidv4(), name);
    });
    console.log("Default subjects seeded");
  }
}

export default db;
