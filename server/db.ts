import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import crypto from "crypto";

dotenv.config();

export function generateReferralCode(phone: string): string {
  const suffix = phone.slice(-4);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ST247${suffix}${rand}`;
}

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "_study247_salt_secret").digest("hex");
}

export interface MySQLStatus {
  connected: boolean;
  host: string;
  database: string;
  errorMessage?: string;
  usingFallback: boolean;
}

// Read database configuration variables
const host = process.env.VITE_DB_HOST || "localhost";
const port = parseInt(process.env.VITE_DB_PORT || "3306", 10);
const database = process.env.VITE_DB_NAME || "study247";
const user = process.env.VITE_DB_USER || "root";
const password = process.env.VITE_DB_PASSWORD || "";

let pool: mysql.Pool | null = null;
let isConnected = false;
let fallbackStore = {
  users: new Map<string, any>([
    ["admin", {
      id: "admin",
      name: "System Administrator",
      email: "admin@study247.com",
      phone: "admin",
      role: "ADMIN_PROVISIONAL",
      password_hash: hashPassword("admin"),
      referral_code: "ADMINCODE",
      created_at: new Date().toISOString()
    }]
  ]),
  otp_verifications: new Map<string, any>(),
  sessions: new Map<string, any>(),
  referrals: [] as any[],
  referral_rewards: [] as any[],
  books: new Map<number, any>([
    [1, { id: 1, title: 'Rajasthan CET Complete Guide (2025 Edition)', description: 'A comprehensive guide book for Common Eligibility Test (CET) with subject-wise theory and 5000+ practice questions.', price: "450.00", old_price: "600.00", thumbnail_url: 'https://placehold.co/400x600/2563eb/ffffff?text=CET+Guide+Book', category: 'CET', is_enabled: true }],
    [2, { id: 2, title: 'History of Rajasthan - Heritage Edition', description: 'Standard reference book for Rajasthan Administrative Services preparation covering ancient to modern era.', price: "350.00", old_price: "500.00", thumbnail_url: 'https://placehold.co/400x600/10b981/ffffff?text=Raj+History+Book', category: 'RAS History', is_enabled: true }]
  ]),
  courses: new Map<number, any>([
    [1, { 
      id: 1, 
      title: 'RAS Foundation Course 2026', 
      instructor: 'Rakesh Sir', 
      instructor_id: 'inst_1', 
      description: 'Comprehensive course preparing you for the Rajasthan Administrative Services Exams with complete live video syllabus classes & PDF lecture notes.', 
      features: '["Full syllabus coverage", "Weekly mocks", "Professional guidance"]',
      requirements: 'Basic understanding of state geography, graduation preferred',
      benefits: '300+ hours of video, Lifetime access, 50+ PDFs',
      faculty: 'Rakesh Sir (History), Sunil Sir (Geography), Vikram Sir (Polity)',
      duration: '12 Months',
      thumbnail_url: 'https://placehold.co/600x400/10b981/ffffff?text=RAS+Foundation+2026', 
      price: "4500.00", 
      old_price: "9000.00", 
      category: 'RAS Prep', 
      rating: "4.90", 
      enrolled_count: 1250,
      is_enabled: true
    }],
    [2, { 
      id: 2, 
      title: 'Rajasthan CET Full Batch (Graduation)', 
      instructor: 'Sunil Sir & Team', 
      instructor_id: 'inst_2', 
      description: 'Exclusive study materials, daily mock tests, and systematic audio lectures tailored for clearing Common Eligibility Test (CET) graduation tier exam.', 
      features: '["Dedicated CET curriculum", "Doubt sessions", "Daily practice sets"]',
      requirements: 'Completed or final year of graduation',
      benefits: 'Daily MCQs, Detailed explainers',
      faculty: 'Sunil Sir, Aarti Maam',
      duration: '6 Months',
      thumbnail_url: 'https://placehold.co/600x400/2563eb/ffffff?text=CET+Full+Batch', 
      price: "2500.00", 
      old_price: "5000.00", 
      category: 'CET', 
      rating: "4.70", 
      enrolled_count: 940,
      is_enabled: true
    }],
    [3, { 
      id: 3, 
      title: 'Rajasthan High Court LDC Special 2026', 
      instructor: 'Vikram Sir', 
      instructor_id: 'inst_3', 
      description: 'Complete targeted test collection, video explainers, current affairs modules and live revisions for High Court LDC aspirants.', 
      features: '["LDC focused mock tests", "Revision notes", "Speed typing tips"]',
      requirements: '12th pass with basic computer knowledge',
      benefits: 'Targeted preparation, Fast track revision',
      faculty: 'Vikram Sir, Team Utkarsh',
      duration: '4 Months',
      thumbnail_url: 'https://placehold.co/600x400/d97706/ffffff?text=LDC+Special+Batch', 
      price: "1999.00", 
      old_price: "4000.00", 
      category: 'LDC Prep', 
      rating: "4.80", 
      enrolled_count: 520,
      is_enabled: true
    }]
  ]),
  enrollments: [] as { user_id: string; course_id: number; enrolled_at: string }[],
  orders: new Map<string, any>(),
  posts: new Map<string, any>(),
  comments: [] as any[],
  likes: [] as any[],
  tests: new Map<number, any>([
    [1, { id: 1, title: "CET Practice Mock Test - 1", duration_minutes: 120, total_questions: 150, max_marks: 300, syllabus: "Complete Graduation level CET syllabus" }],
    [2, { id: 2, title: "RAS Preliminary GS Full Mock", duration_minutes: 180, total_questions: 150, max_marks: 200, syllabus: "Full RAS Prelims GS paper syllabus" }]
  ]),
  test_questions: [
    { id: 'q1_1', test_id: 1, question_text: 'Which of the following districts of Rajasthan does not touch the international border with Pakistan?', option_a: 'Bikaner', option_b: 'Jaisalmer', option_c: 'Jodhpur', option_d: 'Barmer', correct_option: 'C', marks: 2, order_index: 1 },
    { id: 'q1_2', test_id: 1, question_text: 'The "Keoladeo Ghana National Park" is located in which district of Rajasthan?', option_a: 'Bharatpur', option_b: 'Sawai Madhopur', option_c: 'Alwar', option_d: 'Karauli', correct_option: 'A', marks: 2, order_index: 2 },
    { id: 'q1_3', test_id: 1, question_text: 'Who built the famous Hawa Mahal in Jaipur in the year 1799?', option_a: 'Sawai Jai Singh', option_b: 'Sawai Pratap Singh', option_c: 'Sawai Madho Singh', option_d: 'Raja Man Singh', correct_option: 'B', marks: 2, order_index: 3 }
  ],
  test_attempts: new Map<string, any>(),
  test_results: new Map<string, any>(),
  bookmarks: [] as any[],
  downloads: [] as any[],
  support_tickets: [
    {
      id: "TCK-2026-9014",
      user_id: "usr_static",
      name: "Dinesh Kumar",
      email: "dineshlothiya19@gmail.com",
      phone: "admin",
      category: "Payment Issue",
      subject: "Amount deducted but Rajasthani History course is locked",
      message: "I paid utilizing UPI and got my bank notification text, but clicking on the course catalog still prompts me to purchase again.",
      status: "OPEN",
      created_at: new Date(Date.now() - 3600 * 1000).toISOString()
    }
  ] as any[],
  settings: [
    { id: "s_1", user_id: "system", key_name: "app_name", key_value: "Study 247" },
    { id: "s_2", user_id: "system", key_name: "app_logo", key_value: "🎓" },
    { id: "s_3", user_id: "system", key_name: "app_theme", key_value: "Light" },
    { id: "s_4", user_id: "system", key_name: "referral_bonus", key_value: "100" }
  ] as any[],
  course_subjects: new Map<number, any>([
    [1, { id: 1, course_id: 1, title: 'History of Rajasthan', order_index: 0 }],
    [2, { id: 2, course_id: 1, title: 'Geography of Rajasthan', order_index: 1 }],
    [3, { id: 3, course_id: 2, title: 'Language & General Studies', order_index: 0 }],
    [4, { id: 4, course_id: 3, title: 'Educational Psychology', order_index: 0 }]
  ]),
  course_chapters: new Map<number, any>([
    [1, { id: 1, subject_id: 1, title: 'Chapter 1: Ancient History', order_index: 0 }],
    [2, { id: 2, subject_id: 1, title: 'Chapter 2: Mewar Dynasty', order_index: 1 }],
    [3, { id: 3, subject_id: 2, title: 'Chapter 1: Physical Features', order_index: 0 }],
    [4, { id: 4, subject_id: 3, title: 'Chapter 1: Hindi Grammar', order_index: 0 }],
    [5, { id: 5, subject_id: 4, title: 'Chapter 1: Child Development', order_index: 0 }]
  ]),
  course_lessons: [
    { id: 'l1', course_id: 1, chapter_id: 1, title: 'Lec 1: Introduction to Rajasthan History', duration: '45 mins', video_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ', order_index: 0 },
    { id: 'l2', course_id: 1, chapter_id: 1, title: 'Lec 2: Gurjar Pratihar Dynasty', duration: '55 mins', video_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ', order_index: 1 },
    { id: 'l3', course_id: 1, chapter_id: 2, title: 'Lec 3: Origin of Guhilots', duration: '50 mins', video_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ', order_index: 0 },
    { id: 'l4', course_id: 1, chapter_id: 3, title: 'Lec 4: Aravali Range', duration: '60 mins', video_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ', order_index: 0 },
    { id: 'cetl1', course_id: 2, chapter_id: 4, title: 'Lec 1: Sandhi & Samas', duration: '48 mins', video_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ', order_index: 0 },
    { id: 'tl1', course_id: 3, chapter_id: 5, title: 'Lec 1: Growth and Maturation', duration: '62 mins', video_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ', order_index: 0 }
  ] as any[],
  course_notes: [
    { id: 'p1', course_id: 1, subject_id: 1, chapter_id: 1, title: 'Class Notes: Introduction', pdf_url: 'https://pdfobject.com/pdf/sample.pdf', file_size: '12 Pages' },
    { id: 'p2', course_id: 1, subject_id: 1, chapter_id: 2, title: 'Class Notes: Mewar Dynasty', pdf_url: 'https://pdfobject.com/pdf/sample.pdf', file_size: '18 Pages' },
    { id: 'p3', course_id: 1, subject_id: 2, chapter_id: 3, title: 'Class Notes: Aravali', pdf_url: 'https://pdfobject.com/pdf/sample.pdf', file_size: '15 Pages' },
    { id: 'cetp1', course_id: 2, subject_id: 3, chapter_id: 4, title: 'Notes: Hindi Rules PDF', pdf_url: 'https://pdfobject.com/pdf/sample.pdf', file_size: '14 Pages' },
    { id: 'tp1', course_id: 3, subject_id: 4, chapter_id: 5, title: 'Study Notes: Growth PDF', pdf_url: 'https://pdfobject.com/pdf/sample.pdf', file_size: '20 Pages' }
  ] as any[],
  course_tests: [
    { id: 'ct1', course_id: 1, subject_id: 1, chapter_id: 1, test_id: 1 },
    { id: 'ct2', course_id: 2, subject_id: 3, chapter_id: 4, test_id: 1 }
  ] as any[],
  notifications: [
    { id: 1, user_id: null as any, type: 'News', title: 'Free RAS Mock Test Scheduled', description: 'Complete state-level RAS Prelims full mock test is available free for preparation starting tomorrow morning at 09:00 AM.', time_label: '2 hours ago', is_read: false, created_at: new Date().toISOString() }
  ] as any[]
};

export async function initializeDatabase(): Promise<MySQLStatus> {
  console.log(`[DB] Attempting connection to physical MySQL/MariaDB database: ${host}:${port}/${database}`);
  try {
    // 1. Create a raw connection without a database to ensure we can create the database if needed
    const setupConn = await mysql.createConnection({
      host,
      port,
      user,
      password,
      connectTimeout: 4000
    });

    console.log("[DB] Raw connection successful. Creating database if missing.");
    await setupConn.query(`CREATE DATABASE IF NOT EXISTS \`${database}\`;`);
    await setupConn.end();

    // 2. Setup the full connection pool
    pool = mysql.createPool({
      host,
      port,
      database,
      user,
      password,
      waitForConnections: true,
      connectionLimit: 15,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 10000
    });

    // Test pool connection
    const conn = await pool.getConnection();
    console.log("[DB] Connection pool created. Connected successfully!");
    conn.release();
    isConnected = true;

    // 3. Auto Schema Evolution: Run migration files from /database/migrations/ if available
    await runPendingMigrations();

    return {
      connected: true,
      host,
      database,
      usingFallback: false
    };
  } catch (err: any) {
    console.warn(`[DB-WARN] Could not connect to physical MySQL database. Using dynamic fail-safe memory tables: ${err.message}`);
    isConnected = false;
    pool = null;
    return {
      connected: false,
      host,
      database,
      errorMessage: err.message,
      usingFallback: true
    };
  }
}

// Evolution and Migration Processor
async function runPendingMigrations() {
  if (!pool) return;
  console.log("[DB-MIGRATION] Checking schema evolution files...");
  try {
    // Read and enforce table creations to ensure proper database schema setups on every reload
    const schemaFile = path.join(process.cwd(), "database", "schema.sql");
    if (fs.existsSync(schemaFile)) {
      console.log(`[DB-MIGRATION] Running primary schema from: ${schemaFile}`);
      const schemaSql = fs.readFileSync(schemaFile, "utf-8");
      
      // Parse individual queries split by semicolon while disregarding comments and empty items
      const queries = schemaSql
        .split(/;\s*$/m)
        .map(q => q.trim())
        .filter(q => q.length > 0 && !q.startsWith("--"));

      for (const query of queries) {
        try {
          await pool.query(query);
        } catch (queryErr: any) {
          // Log query error but continue if target already exists
          if (!queryErr.message.includes("already exists")) {
            console.warn(`[DB-QUERY] Sched error during auto-schema parse: ${queryErr.message}`);
          }
        }
      }
      console.log("[DB-MIGRATION] Database tables synchronized successfully.");

      // Seed default admin accounts
      try {
        const [rows]: any = await pool.query("SELECT id FROM users WHERE phone = 'admin' OR id = 'admin'");
        if (rows.length === 0) {
          const crypto = require("crypto");
          const hashPassword = (p: string) => crypto.createHash("sha256").update(p + "_study247_salt_secret").digest("hex");
          await pool.execute(
            "INSERT INTO users (id, name, email, phone, role, password_hash, referral_code, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())",
            ["admin", "System Administrator", "admin@study247.com", "admin", "ADMIN_PROVISIONAL", hashPassword("admin"), "ADMINCODE"]
          );
          console.log("[DB] Seeded default administrator accounts successfully.");
        }
      } catch (adminErr: any) {
        console.error("[DB] Admin seed error:", adminErr.message);
      }

      // Seed default subjects if missing
      try {
        const [subRows]: any = await pool.query("SELECT id FROM course_subjects LIMIT 1");
        if (subRows.length === 0) {
          console.log("[DB-SEED] Seeding subjects, chapters and lecture lessons into schema...");
          await pool.execute("INSERT INTO course_subjects (id, course_id, title, order_index) VALUES (1, 1, 'History of Rajasthan', 0)");
          await pool.execute("INSERT INTO course_subjects (id, course_id, title, order_index) VALUES (2, 1, 'Geography of Rajasthan', 1)");
          await pool.execute("INSERT INTO course_subjects (id, course_id, title, order_index) VALUES (3, 2, 'Language & General Studies', 0)");
          await pool.execute("INSERT INTO course_subjects (id, course_id, title, order_index) VALUES (4, 3, 'Educational Psychology', 0)");

          await pool.execute("INSERT INTO course_chapters (id, subject_id, title, order_index) VALUES (1, 1, 'Chapter 1: Ancient History', 0)");
          await pool.execute("INSERT INTO course_chapters (id, subject_id, title, order_index) VALUES (2, 1, 'Chapter 2: Mewar Dynasty', 1)");
          await pool.execute("INSERT INTO course_chapters (id, subject_id, title, order_index) VALUES (3, 2, 'Chapter 1: Physical Features', 0)");
          await pool.execute("INSERT INTO course_chapters (id, subject_id, title, order_index) VALUES (4, 3, 'Chapter 1: Hindi Grammar', 0)");
          await pool.execute("INSERT INTO course_chapters (id, subject_id, title, order_index) VALUES (5, 4, 'Chapter 1: Child Development', 0)");

          await pool.execute("INSERT INTO course_lessons (id, course_id, chapter_id, title, duration, video_url, order_index) VALUES ('l1', 1, 1, 'Lec 1: Introduction to Rajasthan History', '45 mins', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 0)");
          await pool.execute("INSERT INTO course_lessons (id, course_id, chapter_id, title, duration, video_url, order_index) VALUES ('l2', 1, 1, 'Lec 2: Gurjar Pratihar Dynasty', '55 mins', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 1)");
          await pool.execute("INSERT INTO course_lessons (id, course_id, chapter_id, title, duration, video_url, order_index) VALUES ('l3', 1, 2, 'Lec 3: Origin of Guhilots', '50 mins', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 0)");
          await pool.execute("INSERT INTO course_lessons (id, course_id, chapter_id, title, duration, video_url, order_index) VALUES ('l4', 1, 3, 'Lec 4: Aravali Range', '60 mins', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 0)");
          await pool.execute("INSERT INTO course_lessons (id, course_id, chapter_id, title, duration, video_url, order_index) VALUES ('cetl1', 2, 4, 'Lec 1: Sandhi & Samas', '48 mins', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 0)");
          await pool.execute("INSERT INTO course_lessons (id, course_id, chapter_id, title, duration, video_url, order_index) VALUES ('tl1', 3, 5, 'Lec 1: Growth and Maturation', '62 mins', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 0)");

          await pool.execute("INSERT INTO course_notes (id, course_id, title, pdf_url, file_size) VALUES ('p1', 1, 'Class Notes: Introduction', 'https://pdfobject.com/pdf/sample.pdf', '12 Pages')");
          await pool.execute("INSERT INTO course_notes (id, course_id, title, pdf_url, file_size) VALUES ('p2', 1, 'Class Notes: Mewar Dynasty', 'https://pdfobject.com/pdf/sample.pdf', '18 Pages')");
          await pool.execute("INSERT INTO course_notes (id, course_id, title, pdf_url, file_size) VALUES ('p3', 1, 'Class Notes: Aravali', 'https://pdfobject.com/pdf/sample.pdf', '15 Pages')");
          await pool.execute("INSERT INTO course_notes (id, course_id, title, pdf_url, file_size) VALUES ('cetp1', 2, 'Notes: Hindi Rules PDF', 'https://pdfobject.com/pdf/sample.pdf', '14 Pages')");
          await pool.execute("INSERT INTO course_notes (id, course_id, title, pdf_url, file_size) VALUES ('tp1', 3, 'Study Notes: Growth PDF', 'https://pdfobject.com/pdf/sample.pdf', '20 Pages')");

          await pool.execute("INSERT INTO notifications (type, title, description, time_label, is_read, created_at) VALUES ('News', 'Free RAS Mock Test Scheduled', 'Complete state-level RAS Prelims full mock test is available free for preparation starting tomorrow morning at 09:00 AM.', '2 hours ago', FALSE, NOW())");

          console.log("[DB-SEED] Initial database tables seeded completed.");
        }
      } catch (seedErr: any) {
        console.error("[DB] Error seeding content:", seedErr.message);
      }
    }
  } catch (err: any) {
    console.error("[DB-MIGRATION] Error parsing and applying SQL schemas:", err.message);
  }
}

// Dynamic DAO Interface representing our Repository Pattern design
export const db = {
  isMySQLActive(): boolean {
    return isConnected && pool !== null;
  },

  async query(sql: string, params?: any[]): Promise<any> {
    if (isConnected && pool) {
      const [rows] = await pool.execute(sql, params);
      return rows;
    }
    throw new Error("Active connection requested, but backup emulator mode is currently operating.");
  },

  // USERS CRUD
  async getUserById(id: string): Promise<any | null> {
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute("SELECT * FROM users WHERE id = ?", [id]);
        return rows[0] || null;
      } catch (err) {
        console.error("MySQL Select users error, using memory layer:", err);
      }
    }
    return fallbackStore.users.get(id) || null;
  },

  async getUserByPhone(phone: string): Promise<any | null> {
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute("SELECT * FROM users WHERE phone = ?", [phone]);
        return rows[0] || null;
      } catch (err) {
        console.error("MySQL Select phone error:", err);
      }
    }
    // Search fallback
    return Array.from(fallbackStore.users.values()).find(u => u.phone === phone) || null;
  },

  async getUserByReferralCode(refCode: string): Promise<any | null> {
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute("SELECT * FROM users WHERE referral_code = ?", [refCode]);
        return rows[0] || null;
      } catch (err) {
        console.error("MySQL Select getUserByReferralCode error:", err);
      }
    }
    return Array.from(fallbackStore.users.values()).find(u => u.referral_code === refCode) || null;
  },

  async getReferralStats(userId: string): Promise<{ referredCount: number; rewardEarned: number; referralsList: any[] }> {
    if (isConnected && pool) {
      try {
        // Fetch referrals joined with users and rewards details
        const [referrals]: any = await pool.execute(
          `SELECT u.name, u.phone, r.created_at, rw.reward_amount, rw.status as reward_status
           FROM referrals r
           JOIN users u ON r.referred_user_id = u.id
           LEFT JOIN referral_rewards rw ON rw.referral_id = r.id
           WHERE r.referrer_id = ?`,
          [userId]
        );
        let rewardEarned = 0;
        referrals.forEach((ref: any) => {
          if (ref.reward_status === "COMPLETED") {
            rewardEarned += parseFloat(ref.reward_amount || "0");
          }
        });
        return {
          referredCount: referrals.length,
          rewardEarned,
          referralsList: referrals
        };
      } catch (err) {
        console.error("MySQL getReferralStats error:", err);
      }
    }

    // Fallback logic
    const referrals = fallbackStore.referrals
      .filter(r => r.referrer_id === userId)
      .map(r => {
        const u = fallbackStore.users.get(r.referred_user_id);
        const reward = fallbackStore.referral_rewards.find(rw => rw.referral_id === r.id);
        return {
          name: u?.name || "Student Aspirant",
          phone: u?.phone || "",
          created_at: r.created_at,
          reward_amount: reward?.reward_amount || "100.00",
          reward_status: reward?.status || "COMPLETED"
        };
      });

    const rewardEarned = referrals.reduce((acc, current) => acc + parseFloat(current.reward_amount), 0);

    return {
      referredCount: referrals.length,
      rewardEarned,
      referralsList: referrals
    };
  },

  async updateUserProfile(userId: string, name: string, email: string): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute("UPDATE users SET name = ?, email = ? WHERE id = ?", [name, email, userId]);
        return true;
      } catch (err) {
        console.error("MySQL updateUserProfile error:", err);
      }
    }
    const userObj = fallbackStore.users.get(userId);
    if (userObj) {
      userObj.name = name;
      userObj.email = email;
      fallbackStore.users.set(userId, userObj);
      fallbackStore.users.set(userObj.phone, userObj);
      return true;
    }
    return false;
  },

  async updateUserPassword(userId: string, passwordHash: string): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, userId]);
        return true;
      } catch (err) {
        console.error("MySQL updateUserPassword error:", err);
      }
    }
    const userObj = fallbackStore.users.get(userId);
    if (userObj) {
      userObj.password_hash = passwordHash;
      fallbackStore.users.set(userId, userObj);
      fallbackStore.users.set(userObj.phone, userObj);
      return true;
    }
    return false;
  },

  async updateUserPreferences(userId: string, language: string, theme: string, notificationsEnabled: boolean): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute(
          "UPDATE users SET language = ?, theme = ?, notifications_enabled = ? WHERE id = ?",
          [language, theme, notificationsEnabled, userId]
        );
        return true;
      } catch (err) {
        console.error("MySQL updateUserPreferences error:", err);
      }
    }
    const userObj = fallbackStore.users.get(userId);
    if (userObj) {
      userObj.language = language;
      userObj.theme = theme;
      userObj.notifications_enabled = notificationsEnabled;
      fallbackStore.users.set(userId, userObj);
      fallbackStore.users.set(userObj.phone, userObj);
      return true;
    }
    return false;
  },

  async createUser(id: string, phone: string, name?: string, email?: string, passwordHash?: string, referredByCode?: string): Promise<any> {
    const defaultEmail = email || `${phone}@study247.com`;
    const defaultName = name || `Aspirant ${phone.slice(-4)}`;
    const userRole = "STUDENT";
    const refCode = generateReferralCode(phone);
    const now = new Date();

    let referredByUserId: string | null = null;
    if (referredByCode) {
      const referrer = await this.getUserByReferralCode(referredByCode);
      if (referrer) {
        referredByUserId = referrer.id;
      }
    }

    if (isConnected && pool) {
      try {
        await pool.execute(
          "INSERT INTO users (id, name, email, phone, role, password_hash, referral_code, referred_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())",
          [id, defaultName, defaultEmail, phone, userRole, passwordHash || null, refCode, referredByUserId]
        );
        
        if (referredByUserId) {
          // Log referral
          await pool.execute(
            "INSERT INTO referrals (referrer_id, referred_user_id, created_at) VALUES (?, ?, NOW())",
            [referredByUserId, id]
          );
          const [refRows]: any = await pool.execute("SELECT id FROM referrals WHERE referred_user_id = ?", [id]);
          if (refRows.length > 0) {
            await pool.execute(
              "INSERT INTO referral_rewards (referral_id, reward_amount, status, created_at) VALUES (?, 100.00, 'COMPLETED', NOW())",
              [refRows[0].id]
            );
          }
        }

        return { 
          id, 
          phone, 
          name: defaultName, 
          email: defaultEmail, 
          role: userRole, 
          password_hash: passwordHash || null,
          referral_code: refCode,
          referred_by: referredByUserId,
          language: 'English',
          theme: 'Light',
          notifications_enabled: true,
          createdAt: now 
        };
      } catch (err) {
        console.error("SQL Insert user error:", err);
      }
    }

    // Fallback store
    const userObj = { 
      id, 
      phone, 
      name: defaultName, 
      email: defaultEmail, 
      role: userRole, 
      password_hash: passwordHash || null,
      referral_code: refCode,
      referred_by: referredByUserId,
      language: 'English',
      theme: 'Light',
      notifications_enabled: true,
      createdAt: now 
    };
    fallbackStore.users.set(phone, userObj);
    fallbackStore.users.set(id, userObj);

    if (referredByUserId) {
      const referralId = fallbackStore.referrals.length + 1;
      fallbackStore.referrals.push({
        id: referralId,
        referrer_id: referredByUserId,
        referred_user_id: id,
        created_at: now.toISOString()
      });
      fallbackStore.referral_rewards.push({
        id: fallbackStore.referral_rewards.length + 1,
        referral_id: referralId,
        reward_amount: "100.00",
        status: "COMPLETED",
        created_at: now.toISOString()
      });
    }

    return userObj;
  },

  // ORDERS
  async createOrder(userId: string, itemId: number, amount: number, type: string = 'COURSE', transactionRef?: string, receiptImg?: string): Promise<any> {
    const id = `ORD-${Date.now()}`;
    if (isConnected && pool) {
      try {
        await pool.execute(
          "INSERT INTO orders (id, user_id, order_type, item_id, total_amount, status, transaction_ref, receipt_img, created_at) VALUES (?, ?, ?, ?, ?, 'PENDING', ?, ?, NOW())",
          [id, userId, type, itemId, amount, transactionRef || null, receiptImg || null]
        );
      } catch (e) {
        console.error(e);
      }
    }
    const orderObj = { 
      id, 
      user_id: userId, 
      order_type: type,
      item_id: itemId, 
      total_amount: amount, 
      status: 'PENDING', 
      transaction_ref: transactionRef,
      receipt_img: receiptImg,
      created_at: new Date().toISOString() 
    };
    fallbackStore.orders.set(id, orderObj);
    return orderObj;
  },

  async getOrders(userId?: string): Promise<any[]> {
    if (isConnected && pool) {
      try {
        let sql = `
          SELECT o.*, u.name as user_name, u.phone as user_phone,
          CASE 
            WHEN o.order_type = 'COURSE' THEN (SELECT title FROM courses WHERE id = o.item_id)
            WHEN o.order_type = 'BOOK' THEN (SELECT title FROM books WHERE id = o.item_id)
            ELSE 'Unknown Item'
          END as item_name
          FROM orders o 
          JOIN users u ON o.user_id = u.id
        `;
        let params: any[] = [];
        if (userId) {
          sql += " WHERE o.user_id = ?";
          params.push(userId);
        }
        sql += " ORDER BY o.created_at DESC";
        const [rows]: any = await pool.execute(sql, params);
        return rows;
      } catch (e) {
        console.error(e);
      }
    }
    const list = Array.from(fallbackStore.orders.values());
    const refined = list.map(o => {
      const u = fallbackStore.users.get(o.user_id);
      let itemName = 'Unknown';
      if (o.order_type === 'COURSE') itemName = (fallbackStore as any).courses.get(o.item_id)?.title || 'Course';
      else if (o.order_type === 'BOOK') itemName = (fallbackStore as any).books.get(o.item_id)?.title || 'Book';
      return { ...o, item_name: itemName, user_name: u?.name, user_phone: u?.phone };
    });
    if (userId) return refined.filter(o => o.user_id === userId);
    return refined.sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async updateOrderStatus(orderId: string, status: string, remarks?: string, handledBy?: string): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute(
          "UPDATE orders SET status = ?, admin_remarks = ?, handled_by = ? WHERE id = ?", 
          [status, remarks || null, handledBy || null, orderId]
        );
        if (status === 'COMPLETED') {
          const [order]: any = await pool.execute("SELECT user_id, order_type, item_id FROM orders WHERE id = ?", [orderId]);
          if (order.length > 0) {
            const o = order[0];
            if (o.order_type === 'COURSE') {
              await this.enrollUser(o.user_id, o.item_id);
              const [course]: any = await pool.execute("SELECT title FROM courses WHERE id = ?", [o.item_id]);
              await this.createNotification({
                user_id: o.user_id,
                type: 'All',
                category: 'Course',
                title: 'Course Activated! 🎉',
                description: `Your purchase for ${course[0]?.title || 'the course'} has been verified. You can now access it from My Library.`,
                target_type: 'course',
                target_id: String(o.item_id)
              });
            } else {
              const [book]: any = await pool.execute("SELECT title FROM books WHERE id = ?", [o.item_id]);
              await this.createNotification({
                user_id: o.user_id,
                type: 'All',
                category: 'Book',
                title: 'Book Order Approved! 📚',
                description: `Your order for ${book[0]?.title || 'the book'} has been approved and will be dispatched soon.`,
                target_type: 'book',
                target_id: String(o.item_id)
              });
            }
          }
        } else if (status === 'REJECTED') {
          const [order]: any = await pool.execute("SELECT user_id, order_type, item_id FROM orders WHERE id = ?", [orderId]);
          if (order.length > 0) {
            await this.createNotification({
              user_id: order[0].user_id,
              type: 'All',
              category: 'General',
              title: 'Order Rejected ❌',
              description: `Your order was rejected. Reason: ${remarks || 'Incorrect payment details'}`,
            });
          }
        }
        return true;
      } catch (e) {
        console.error(e);
      }
    }
    const o = (fallbackStore as any).orders.get(orderId);
    if (o) {
      o.status = status;
      o.admin_remarks = remarks;
      o.handled_by = handledBy;
      if (status === 'COMPLETED' && o.order_type === 'COURSE') {
        await this.enrollUser(o.user_id, o.item_id);
      }
      return true;
    }
    return false;
  },

  // NOTIFICATIONS
  // SYLLABUS DETAILS
  async getLessonById(id: string): Promise<any | null> {
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute("SELECT * FROM course_lessons WHERE id = ?", [id]);
        return rows[0] || null;
      } catch (err) {
        console.error("MySQL Select course_lessons error:", err);
      }
    }
    return null;
  },

  async getNoteById(id: string): Promise<any | null> {
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute("SELECT * FROM course_notes WHERE id = ?", [id]);
        return rows[0] || null;
      } catch (err) {
        console.error("MySQL Select course_notes error:", err);
      }
    }
    return null;
  },

  async getSubjectById(id: number): Promise<any | null> {
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute("SELECT * FROM course_subjects WHERE id = ?", [id]);
        return rows[0] || null;
      } catch (err) {
        console.error("MySQL Select course_subjects error:", err);
      }
    }
    return null;
  },

  async getChapterById(id: number): Promise<any | null> {
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute("SELECT * FROM course_chapters WHERE id = ?", [id]);
        return rows[0] || null;
      } catch (err) {
        console.error("MySQL Select course_chapters error:", err);
      }
    }
    return null;
  },
  async getAllNotifications(userId?: string): Promise<any[]> {
    if (isConnected && pool) {
      try {
        let sql = "SELECT * FROM notifications WHERE user_id IS NULL";
        let params: any[] = [];
        if (userId) {
          sql += " OR user_id = ?";
          params.push(userId);
        }
        sql += " ORDER BY created_at DESC";
        const [rows]: any = await pool.execute(sql, params);
        return rows;
      } catch (e) {
        console.error("MySQL Select notifications error:", e);
      }
    }
    return (fallbackStore.notifications || [])
      .filter((n: any) => !n.user_id || n.user_id === userId)
      .sort((a: any, b: any) => b.created_at.localeCompare(a.created_at));
  },

  async markNotificationRead(id: number): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute("UPDATE notifications SET is_read = TRUE WHERE id = ?", [id]);
        return true;
      } catch (e) {
        console.error(e);
      }
    }
    const n = fallbackStore.notifications.find((notif: any) => notif.id === id);
    if (n) {
      n.is_read = true;
      return true;
    }
    return false;
  },

  async enrollUser(userId: string, courseId: number): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute(
          "INSERT INTO enrollments (user_id, course_id, enrolled_at) VALUES (?, ?, NOW()) ON DUPLICATE KEY UPDATE enrolled_at=enrolled_at",
          [userId, courseId]
        );
        return true;
      } catch (err) {
        console.error("MySQL Enroll error:", err);
      }
    }

    // Fallback
    const exists = fallbackStore.enrollments.some(e => e.user_id === userId && e.course_id === courseId);
    if (!exists) {
      fallbackStore.enrollments.push({
        user_id: userId,
        course_id: courseId,
        enrolled_at: new Date().toISOString()
      });
    }
    return true;
  },

  async getUserEnrollments(userId: string): Promise<string[]> {
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute("SELECT CAST(course_id AS CHAR) as course_id FROM enrollments WHERE user_id = ?", [userId]);
        return rows.map((r: any) => r.course_id);
      } catch (err) {
        console.error("MySQL Select enrollments error:", err);
      }
    }
    return (fallbackStore.enrollments || [])
      .filter(e => e.user_id === userId)
      .map(e => String(e.course_id));
  },

  // COMMUNITY POSTS SOLUTIONS
  async getCommunityPosts(): Promise<any[]> {
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute(
          `SELECT p.*, 
            (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) as real_likes,
            (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) as real_comments
           FROM posts p ORDER BY p.created_at DESC`
        );
        
        // Populate nested comments
        const postsList = [];
        for (const r of rows) {
          const [comments]: any = await pool.execute("SELECT * FROM comments WHERE post_id = ? ORDER BY created_at ASC", [r.id]);
          const [likesRows]: any = await pool.execute("SELECT user_id FROM likes WHERE post_id = ?", [r.id]);
          
          postsList.push({
            id: r.id,
            authorName: r.author_name,
            authorRole: r.author_role,
            tag: r.tag,
            authorInitials: r.avatar_text,
            timeAgo: "Live Update",
            content: r.content,
            likes: r.real_likes || r.likes_count,
            likedBy: likesRows.map((l: any) => l.user_id),
            comments: comments.map((c: any) => ({
              id: c.id,
              authorName: c.author_name,
              authorRole: "Student",
              text: c.content,
              createdAt: c.created_at,
              timeAgo: "Recent"
            })),
            isOfficial: Boolean(r.is_official)
          });
        }
        return postsList;
      } catch (err) {
        console.error("MySQL community select posts block, fallback trigger:", err);
      }
    }

    // Return fallback lists
    return Array.from(fallbackStore.posts.values());
  },

  async createCommunityPost(id: string, userId: string, authorName: string, authorRole: string, initials: string, content: string, tag: string): Promise<any> {
    const uppercaseTag = (tag || "GENERAL").toUpperCase();
    if (isConnected && pool) {
      try {
        await pool.execute(
          "INSERT INTO posts (id, user_id, author_name, author_role, avatar_text, content, tag, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())",
          [id, userId, authorName, authorRole, initials, content, uppercaseTag]
        );
        return { id, authorName, authorRole, tag: uppercaseTag, authorInitials: initials, timeAgo: "Just now", content, likes: 0, likedBy: [], comments: [] };
      } catch (err) {
        console.error("MySQL save post error:", err);
      }
    }

    // Fallback store write
    const newPostObj = {
      id,
      authorName,
      authorRole,
      tag: uppercaseTag,
      authorInitials: initials,
      timeAgo: "Just now",
      content,
      likes: 0,
      likedBy: [],
      comments: []
    };
    fallbackStore.posts.set(id, newPostObj);
    return newPostObj;
  },

  async toggleLikePost(postId: string, userId: string): Promise<any> {
    if (isConnected && pool) {
      try {
        // Enforce safe locks check if liked
        const [existing]: any = await pool.execute("SELECT * FROM likes WHERE post_id = ? AND user_id = ?", [postId, userId]);
        if (existing.length > 0) {
          // Unlike
          await pool.execute("DELETE FROM likes WHERE post_id = ? AND user_id = ?", [postId, userId]);
          await pool.execute("UPDATE posts SET likes_count = GREATEST(0, likes_count - 1) WHERE id = ?", [postId]);
        } else {
          // Like
          const id = `lk_${Date.now()}`;
          await pool.execute("INSERT INTO likes (id, post_id, user_id, created_at) VALUES (?, ?, ?, NOW())", [id, postId, userId]);
          await pool.execute("UPDATE posts SET likes_count = likes_count + 1 WHERE id = ?", [postId]);
        }
        
        // Select fresh metrics
        const [likesList]: any = await pool.execute("SELECT user_id FROM likes WHERE post_id = ?", [postId]);
        return {
          likes: likesList.length,
          likedBy: likesList.map((l: any) => l.user_id)
        };
      } catch (err) {
        console.error("MySQL like handler check error:", err);
      }
    }

    // Fallback dynamic action
    const postObj = fallbackStore.posts.get(postId);
    if (postObj) {
      const idx = postObj.likedBy.indexOf(userId);
      if (idx > -1) {
        postObj.likedBy.splice(idx, 1);
        postObj.likes = Math.max(0, postObj.likes - 1);
      } else {
        postObj.likedBy.push(userId);
        postObj.likes += 1;
      }
      return { likes: postObj.likes, likedBy: postObj.likedBy };
    }
    return { likes: 0, likedBy: [] };
  },

  async createComment(postId: string, userId: string, authorName: string, text: string): Promise<any> {
    const commentId = `c_${Date.now()}`;
    if (isConnected && pool) {
      try {
        await pool.execute(
          "INSERT INTO comments (id, post_id, user_id, author_name, content, created_at) VALUES (?, ?, ?, ?, ?, NOW())",
          [commentId, postId, userId, authorName, text]
        );
        await pool.execute("UPDATE posts SET comments_count = comments_count + 1 WHERE id = ?", [postId]);
        return { id: commentId, authorName, authorRole: "Student", text, createdAt: new Date().toISOString(), timeAgo: "Just now" };
      } catch (err) {
        console.error("MySQL select save comment crash:", err);
      }
    }

    // Fallback comments push
    const postObj = fallbackStore.posts.get(postId);
    const commentObj = { id: commentId, authorName, authorRole: "Student", text, createdAt: new Date().toISOString(), timeAgo: "Just now" };
    if (postObj) {
      postObj.comments.push(commentObj);
    }
    return commentObj;
  },

  // DASHBOARD STATS
  async getRecentDashboardItems(): Promise<any> {
    if (isConnected && pool) {
      try {
        const [recentOrders]: any = await pool.query(`
          SELECT o.*, u.name as user_name, c.title as course_title 
          FROM orders o 
          JOIN users u ON o.user_id = u.id 
          JOIN courses c ON o.course_id = c.id 
          ORDER BY o.created_at DESC LIMIT 5
        `);
        const [recentTickets]: any = await pool.query(`
          SELECT * FROM support_tickets 
          WHERE status = 'OPEN' 
          ORDER BY created_at DESC LIMIT 5
        `);
        const [recentNotifications]: any = await pool.query(`
          SELECT * FROM notifications 
          ORDER BY created_at DESC LIMIT 5
        `);
        const [recentEnrolls]: any = await pool.query(`
          SELECT e.*, u.name as user_name, c.title as course_title 
          FROM enrollments e 
          JOIN users u ON e.user_id = u.id 
          JOIN courses c ON e.course_id = c.id 
          ORDER BY e.created_at DESC LIMIT 5
        `);

        return {
          recentOrders,
          recentTickets,
          recentNotifications,
          recentEnrolls
        };
      } catch (err) {
        console.error("Dashboard items query error:", err);
      }
    }
    // Fallback store
    const fallbackOrders = Array.from(fallbackStore.orders.values())
      .sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5)
      .map(o => {
        const u = fallbackStore.users.get(o.user_id);
        const c = fallbackStore.courses.get(o.course_id);
        return { ...o, user_name: u?.name, course_title: c?.title };
      });

    return {
      recentOrders: fallbackOrders,
      recentTickets: fallbackStore.support_tickets.filter(t => t.status === 'OPEN').slice(0, 5),
      recentNotifications: fallbackStore.notifications.slice(0, 5),
      recentEnrolls: fallbackStore.enrollments.slice(0, 5).map(e => {
        const u = fallbackStore.users.get(e.user_id);
        const c = fallbackStore.courses.get(e.course_id);
        return { ...e, user_name: u?.name, course_title: c?.title };
      })
    };
  },
  async getDashboardStats(): Promise<any> {
    if (isConnected && pool) {
      try {
        const [users]: any = await pool.query("SELECT COUNT(*) as count FROM users");
        const [courses]: any = await pool.query("SELECT COUNT(*) as count FROM courses");
        const [enrolls]: any = await pool.query("SELECT COUNT(*) as count FROM enrollments");
        const [pendingOrders]: any = await pool.query("SELECT COUNT(*) as count FROM orders WHERE status = 'PENDING'");
        const [tests]: any = await pool.query("SELECT COUNT(*) as count FROM tests");
        const [pdfs]: any = await pool.query("SELECT COUNT(*) as count FROM course_notes");
        const [videos]: any = await pool.query("SELECT COUNT(*) as count FROM course_lessons");
        const [tickets]: any = await pool.query("SELECT COUNT(*) as count FROM support_tickets WHERE status = 'OPEN'");
        
        return {
          users: users[0]?.count || 0,
          courses: courses[0]?.count || 0,
          enrollments: enrolls[0]?.count || 0,
          pendingOrders: pendingOrders[0]?.count || 0,
          tests: tests[0]?.count || 0,
          pdfs: pdfs[0]?.count || 0,
          videos: videos[0]?.count || 0,
          tickets: tickets[0]?.count || 0
        };
      } catch (err) {
        console.error("Dashboard stats query error:", err);
      }
    }
    // Fallback counts
    return {
      users: fallbackStore.users.size,
      courses: fallbackStore.courses.size,
      enrollments: fallbackStore.enrollments.length,
      pendingOrders: Array.from(fallbackStore.orders.values()).filter(o => o.status === 'PENDING').length,
      tests: fallbackStore.tests.size,
      pdfs: fallbackStore.course_notes.length,
      videos: fallbackStore.course_lessons.length,
      tickets: fallbackStore.support_tickets.filter((t: any) => t.status === 'OPEN').length
    };
  },

  async getAllUsers(): Promise<any[]> {
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute("SELECT * FROM users ORDER BY created_at DESC");
        return rows;
      } catch (e) {
        console.error(e);
      }
    }
    return Array.from(fallbackStore.users.values());
  },

  async searchUsers(term: string): Promise<any[]> {
    const list = await this.getAllUsers();
    if (!term) return list;
    const lower = term.toLowerCase();
    return list.filter(u => 
      (u.name && u.name.toLowerCase().includes(lower)) || 
      (u.phone && u.phone.includes(lower)) || 
      (u.email && u.email.toLowerCase().includes(lower))
    );
  },

  async updateUserRole(id: string, role: string): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute("UPDATE users SET role = ? WHERE id = ?", [role, id]);
        return true;
      } catch (e) {
        console.error(e);
      }
    }
    const u = fallbackStore.users.get(id);
    if (u) {
      u.role = role;
      fallbackStore.users.set(id, u);
      return true;
    }
    return false;
  },

  async getAllCourses(): Promise<any[]> {
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute("SELECT * FROM courses ORDER BY created_at DESC");
        return rows;
      } catch (e) {
        console.error(e);
      }
    }
    return Array.from(fallbackStore.courses.values());
  },

  async deleteCourse(id: number): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute("DELETE FROM courses WHERE id = ?", [id]);
        return true;
      } catch (e) {
        console.error(e);
      }
    }
    fallbackStore.courses.delete(id);
    return true;
  },

  async createCourse(data: any): Promise<any> {
    const { title, instructor, description, features, requirements, benefits, faculty, duration, thumbnail_url, price, old_price, category } = data;
    let newCourse;
    if (isConnected && pool) {
      try {
        const [res]: any = await pool.execute(
          "INSERT INTO courses (title, instructor, instructor_id, description, features, requirements, benefits, faculty, duration, thumbnail_url, price, old_price, category, is_enabled, created_at) VALUES (?, ?, 'inst_admin', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE, NOW())",
          [title, instructor, description, features, requirements, benefits, faculty, duration, thumbnail_url, price, old_price, category]
        );
        const insertId = res.insertId;
        const [newRows]: any = await pool.execute("SELECT * FROM courses WHERE id = ?", [insertId]);
        newCourse = newRows[0];
      } catch (e) {
        console.error(e);
      }
    } else {
      const nextId = Array.from(fallbackStore.courses.keys()).reduce((max, c) => Math.max(max, c), 0) + 1;
      newCourse = { id: nextId, title, instructor, instructor_id: 'inst_admin', description, features, requirements, benefits, faculty, duration, thumbnail_url, price: String(price), old_price: String(old_price), category, rating: "4.50", enrolled_count: 0, is_enabled: true, created_at: new Date().toISOString() };
      fallbackStore.courses.set(nextId, newCourse);
    }
    
    if (newCourse) {
      await this.createNotification({
        type: 'All',
        category: 'New Course',
        title: 'New Course Launched! 🚀',
        description: `${newCourse.title} is now available in our catalog. Check it out!`,
        target_type: 'course',
        target_id: String(newCourse.id)
      });
    }
    return newCourse;
  },

  async updateCourse(id: number, data: any): Promise<any> {
    const { title, instructor, description, features, requirements, benefits, faculty, duration, thumbnail_url, price, old_price, category, is_enabled } = data;
    if (isConnected && pool) {
      try {
        await pool.execute(
          "UPDATE courses SET title = ?, instructor = ?, description = ?, features = ?, requirements = ?, benefits = ?, faculty = ?, duration = ?, thumbnail_url = ?, price = ?, old_price = ?, category = ?, is_enabled = ? WHERE id = ?",
          [title, instructor, description, features, requirements, benefits, faculty, duration, thumbnail_url, price, old_price, category, is_enabled !== false, id]
        );
        const [rows]: any = await pool.execute("SELECT * FROM courses WHERE id = ?", [id]);
        return rows[0];
      } catch (e) {
        console.error(e);
      }
    }
    const c = fallbackStore.courses.get(id);
    if (c) {
      Object.assign(c, { title, instructor, description, features, requirements, benefits, faculty, duration, thumbnail_url, price: String(price), old_price: String(old_price), category, is_enabled: is_enabled !== false });
      fallbackStore.courses.set(id, c);
      return c;
    }
    return null;
  },

  async getCourseDetail(courseId: number): Promise<any> {
    let courseObj: any = null;
    if (isConnected && pool) {
      try {
        const [courseRows]: any = await pool.execute("SELECT * FROM courses WHERE id = ?", [courseId]);
        if (courseRows.length > 0) {
          courseObj = { ...courseRows[0] };
          // Get subjects
          const [subjects]: any = await pool.execute("SELECT * FROM course_subjects WHERE course_id = ? ORDER BY order_index ASC", [courseId]);
          courseObj.subjects = [];
          for (const s of subjects) {
            const [chapters]: any = await pool.execute("SELECT * FROM course_chapters WHERE subject_id = ? ORDER BY order_index ASC", [s.id]);
            const sObj = { ...s, chapters: [] as any[] };
            for (const ch of chapters) {
              // Videos
              const [lessons]: any = await pool.execute("SELECT * FROM course_lessons WHERE chapter_id = ? ORDER BY order_index ASC", [ch.id]);
              const lectures = lessons.map((l: any) => ({
                id: l.id,
                title: l.title,
                type: 'video',
                duration: l.duration,
                video_url: l.video_url
              }));
              
              // PDFs
              const [notes]: any = await pool.execute("SELECT * FROM course_notes WHERE chapter_id = ? ORDER BY created_at ASC", [ch.id]);
              notes.forEach((n: any) => {
                 lectures.push({
                   id: n.id,
                   title: n.title,
                   type: 'pdf',
                   duration: n.file_size,
                   video_url: n.pdf_url
                 });
              });

              // Tests
              const [testLinks]: any = await pool.execute("SELECT tl.*, t.title as test_title, t.duration_minutes FROM course_tests tl JOIN tests t ON tl.test_id = t.id WHERE tl.chapter_id = ?", [ch.id]);
              testLinks.forEach((tl: any) => {
                 lectures.push({
                   id: tl.id,
                   test_id: tl.test_id,
                   title: tl.test_title,
                   type: 'test',
                   duration: `${tl.duration_minutes} mins`,
                   video_url: ""
                 });
              });

              sObj.chapters.push({
                id: ch.id,
                title: ch.title,
                lectures: lectures.sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
              });
            }
            courseObj.subjects.push(sObj);
          }
          return courseObj;
        }
      } catch (e) {
        console.error(e);
      }
    }

    // Fallback store nested resolve
    courseObj = fallbackStore.courses.get(courseId);
    if (!courseObj) return null;
    
    // Subjects
    const subjectsList = Array.from(fallbackStore.course_subjects.values())
      .filter((s: any) => s.course_id === courseId);
    
    const nestedSubjects = subjectsList.map((s: any) => {
      const chaptersList = Array.from(fallbackStore.course_chapters.values())
        .filter((ch: any) => ch.subject_id === s.id);
      
      const nestedChapters = chaptersList.map((ch: any) => {
        const lectures: any[] = [];
        
        // Video lessons
        fallbackStore.course_lessons
          .filter((l: any) => l.chapter_id === ch.id)
          .forEach((l: any) => lectures.push({
            id: l.id,
            title: l.title,
            type: 'video',
            duration: l.duration,
            video_url: l.video_url
          }));
        
        // PDFs
        fallbackStore.course_notes
          .filter((n: any) => n.chapter_id === ch.id)
          .forEach((n: any) => lectures.push({
            id: n.id,
            title: n.title,
            type: 'pdf',
            duration: n.file_size,
            video_url: n.pdf_url
          }));

        // Tests
        fallbackStore.course_tests
          .filter((ct: any) => ct.chapter_id === ch.id)
          .forEach((ct: any) => {
             const t = fallbackStore.tests.get(ct.test_id);
             lectures.push({
               id: ct.id,
               test_id: ct.test_id,
               title: t?.title || "Test",
               type: 'test',
               duration: `${t?.duration_minutes || 60} mins`,
               video_url: ""
             });
          });
        
        return {
          id: ch.id,
          title: ch.title,
          lectures: lectures
        };
      });

      return {
        id: s.id,
        title: s.title,
        chapters: nestedChapters
      };
    });

    return {
      ...courseObj,
      subjects: nestedSubjects
    };
  },

  async addCourseSubject(courseId: number, title: string): Promise<any> {
    if (isConnected && pool) {
      try {
        const [res]: any = await pool.execute(
          "INSERT INTO course_subjects (course_id, title, order_index) VALUES (?, ?, 0)",
          [courseId, title]
        );
        return { id: res.insertId, course_id: courseId, title };
      } catch (e) {
        console.error(e);
      }
    }
    const nextId = Array.from(fallbackStore.course_subjects.keys()).reduce((max, id) => Math.max(max, id), 0) + 1;
    const subObj = { id: nextId, course_id: courseId, title, order_index: 0 };
    fallbackStore.course_subjects.set(nextId, subObj);
    return subObj;
  },

  async addCourseChapter(subjectId: number, title: string): Promise<any> {
    if (isConnected && pool) {
      try {
        const [res]: any = await pool.execute(
          "INSERT INTO course_chapters (subject_id, title, order_index) VALUES (?, ?, 0)",
          [subjectId, title]
        );
        return { id: res.insertId, subject_id: subjectId, title };
      } catch (e) {
        console.error(e);
      }
    }
    const nextId = Array.from(fallbackStore.course_chapters.keys()).reduce((max, id) => Math.max(max, id), 0) + 1;
    const chObj = { id: nextId, subject_id: subjectId, title, order_index: 0 };
    fallbackStore.course_chapters.set(nextId, chObj);
    return chObj;
  },

  async addCourseLesson(courseId: number, chapterId: number, title: string, duration: string, video_url: string, subjectId?: number): Promise<any> {
    const lessonId = `l_${Date.now()}`;
    let lesson;
    if (isConnected && pool) {
      try {
        await pool.execute(
          "INSERT INTO course_lessons (id, course_id, subject_id, chapter_id, title, duration, video_url, order_index) VALUES (?, ?, ?, ?, ?, ?, ?, 0)",
          [lessonId, courseId, subjectId || null, chapterId, title, duration, video_url]
        );
        lesson = { id: lessonId, course_id: courseId, chapter_id: chapterId, title, duration, video_url };
      } catch (e) {
        console.error(e);
      }
    } else {
      lesson = { id: lessonId, course_id: courseId, subject_id: subjectId, chapter_id: chapterId, title, duration, video_url, order_index: 0 };
      fallbackStore.course_lessons.push(lesson);
    }

    if (lesson) {
      await this.createNotification({
        type: 'Video',
        category: 'New Video',
        title: 'New Video Lecture! 🎥',
        description: `New video "${title}" has been added to your course.`,
        target_type: 'video',
        target_id: lessonId
      });
    }
    return lesson;
  },

  async addCourseNote(courseId: number, title: string, pdf_url: string, file_size: string, subjectId?: number, chapterId?: number): Promise<any> {
    const noteId = `n_${Date.now()}`;
    let note;
    if (isConnected && pool) {
      try {
        await pool.execute(
          "INSERT INTO course_notes (id, course_id, subject_id, chapter_id, title, pdf_url, file_size, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())",
          [noteId, courseId, subjectId || null, chapterId || null, title, pdf_url, file_size]
        );
        note = { id: noteId, course_id: courseId, title, pdf_url, file_size };
      } catch (e) {
        console.error(e);
      }
    } else {
      note = { id: noteId, course_id: courseId, subject_id: subjectId, chapter_id: chapterId, title, pdf_url, file_size };
      fallbackStore.course_notes.push(note);
    }

    if (note) {
      await this.createNotification({
        type: 'News',
        category: 'New PDF',
        title: 'New Study Materials! 📚',
        description: `Download new PDF notes: "${title}"`,
        target_type: 'pdf',
        target_id: noteId
      });
    }
    return note;
  },

  async addTestToHierarchy(courseId: number, subjectId: number, chapterId: number, testId: number): Promise<any> {
    const id = `ct_${Date.now()}`;
    if (isConnected && pool) {
      try {
        await pool.execute(
          "INSERT INTO course_tests (id, course_id, subject_id, chapter_id, test_id) VALUES (?, ?, ?, ?, ?)",
          [id, courseId, subjectId, chapterId, testId]
        );
        return { id, courseId, subjectId, chapterId, testId };
      } catch (e) {
        console.error(e);
      }
    }
    const linkObj = { id, course_id: courseId, subject_id: subjectId, chapter_id: chapterId, test_id: testId };
    fallbackStore.course_tests.push(linkObj);
    return linkObj;
  },

  // TESTS CRUD
  async getAllTests(): Promise<any[]> {
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute("SELECT * FROM tests ORDER BY created_at DESC");
        return rows;
      } catch (e) {
        console.error(e);
      }
    }
    return Array.from(fallbackStore.tests.values());
  },

  async deleteTest(id: number): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute("DELETE FROM tests WHERE id = ?", [id]);
        return true;
      } catch (e) {
        console.error(e);
      }
    }
    fallbackStore.tests.delete(id);
    return true;
  },

  async createTest(title: string, duration_minutes: number, total_questions: number, max_marks: number, syllabus: string): Promise<any> {
    let test;
    if (isConnected && pool) {
      try {
        const [res]: any = await pool.execute(
          "INSERT INTO tests (title, duration_minutes, total_questions, max_marks, syllabus, created_at) VALUES (?, ?, ?, ?, ?, NOW())",
          [title, duration_minutes, total_questions, max_marks, syllabus]
        );
        const insertId = res.insertId;
        const [newRows]: any = await pool.execute("SELECT * FROM tests WHERE id = ?", [insertId]);
        test = newRows[0];
      } catch (e) {
        console.error(e);
      }
    } else {
      const nextId = Array.from(fallbackStore.tests.keys()).reduce((max, c) => Math.max(max, c), 0) + 1;
      test = { id: nextId, title, duration_minutes, total_questions, max_marks, syllabus, created_at: new Date().toISOString() };
      fallbackStore.tests.set(nextId, test);
    }

    if (test) {
      await this.createNotification({
        type: 'Test',
        category: 'New Test',
        title: 'New Mock Test Available! 📝',
        description: `New full length mock test "${title}" has been published. Start attempting now!`,
        target_type: 'test',
        target_id: String(test.id)
      });
    }
    return test;
  },

  async updateTest(id: number, title: string, duration_minutes: number, total_questions: number, max_marks: number, syllabus: string): Promise<any> {
    if (isConnected && pool) {
      try {
        await pool.execute(
          "UPDATE tests SET title = ?, duration_minutes = ?, total_questions = ?, max_marks = ?, syllabus = ? WHERE id = ?",
          [title, duration_minutes, total_questions, max_marks, syllabus, id]
        );
        const [rows]: any = await pool.execute("SELECT * FROM tests WHERE id = ?", [id]);
        return rows[0];
      } catch (e) {
        console.error(e);
      }
    }
    const t = fallbackStore.tests.get(id);
    if (t) {
      Object.assign(t, { title, duration_minutes, total_questions, max_marks, syllabus });
      fallbackStore.tests.set(id, t);
      return t;
    }
    return null;
  },

  async getTestQuestions(testId: number): Promise<any[]> {
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute("SELECT * FROM test_questions WHERE test_id = ? ORDER BY order_index ASC", [testId]);
        return rows;
      } catch (e) {
        console.error(e);
      }
    }
    return fallbackStore.test_questions.filter((q: any) => q.test_id === testId);
  },

  async deleteSubject(id: number): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute("DELETE FROM course_subjects WHERE id = ?", [id]);
        return true;
      } catch (e) {
        console.error(e);
      }
    }
    return false;
  },

  async deleteChapter(id: number): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute("DELETE FROM course_chapters WHERE id = ?", [id]);
        return true;
      } catch (e) {
        console.error(e);
      }
    }
    return false;
  },

  async deleteLesson(id: number): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute("DELETE FROM course_lessons WHERE id = ?", [id]);
        return true;
      } catch (e) {
        console.error(e);
      }
    }
    return false;
  },

  async deleteNote(id: number): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute("DELETE FROM course_notes WHERE id = ?", [id]);
        return true;
      } catch (e) {
        console.error(e);
      }
    }
    return false;
  },

  async deleteCourseTest(id: number): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute("DELETE FROM course_tests WHERE id = ?", [id]);
        return true;
      } catch (e) {
        console.error(e);
      }
    }
    return false;
  },

  async updateSubject(id: number, title: string): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute("UPDATE course_subjects SET title = ? WHERE id = ?", [title, id]);
        return true;
      } catch (e) {
        console.error(e);
      }
    }
    return false;
  },

  async updateChapter(id: number, title: string): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute("UPDATE course_chapters SET title = ? WHERE id = ?", [title, id]);
        return true;
      } catch (e) {
        console.error(e);
      }
    }
    return false;
  },

  async validateReferralCode(code: string): Promise<boolean> {
    if (!code) return false;
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute("SELECT id FROM users WHERE referral_code = ? LIMIT 1", [code]);
        return rows.length > 0;
      } catch (e) {
        console.error(e);
      }
    }
    // Fallback search
    return Array.from(fallbackStore.users.values()).some(u => u.referral_code === code);
  },

  // BOOKS
  async getBooks(): Promise<any[]> {
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute("SELECT * FROM books ORDER BY created_at DESC");
        return rows;
      } catch (e) { console.error(e); }
    }
    return Array.from(fallbackStore.books.values()).sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async getBookById(id: number): Promise<any> {
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute("SELECT * FROM books WHERE id = ?", [id]);
        return rows[0];
      } catch (e) { console.error(e); }
    }
    return fallbackStore.books.get(id);
  },

  async createBook(data: any): Promise<any> {
    const { title, description, price, old_price, thumbnail_url, category } = data;
    if (isConnected && pool) {
      try {
        const [res]: any = await pool.execute(
          "INSERT INTO books (title, description, price, old_price, thumbnail_url, category, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())",
          [title, description, price, old_price, thumbnail_url, category]
        );
        return { id: res.insertId, ...data };
      } catch (e) { console.error(e); }
    }
    const id = fallbackStore.books.size + 1;
    const item = { id, ...data, is_enabled: true, created_at: new Date().toISOString() };
    fallbackStore.books.set(id, item);
    return item;
  },

  async updateBook(id: number, data: any): Promise<boolean> {
    if (isConnected && pool) {
      try {
        const fields = Object.keys(data).map(k => `${k} = ?`).join(", ");
        const values = Object.values(data);
        await pool.execute(`UPDATE books SET ${fields} WHERE id = ?`, [...values, id]);
        return true;
      } catch (e) { console.error(e); }
    }
    const book = fallbackStore.books.get(id);
    if (book) {
      Object.assign(book, data);
      return true;
    }
    return false;
  },

  async deleteBook(id: number): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute("DELETE FROM books WHERE id = ?", [id]);
        return true;
      } catch (e) { console.error(e); }
    }
    return fallbackStore.books.delete(id);
  },

  async addTestQuestion(testId: number, question_text: string, option_a: string, option_b: string, option_c: string, option_d: string, correct_option: string, marks: number, order_index: number): Promise<any> {
    const questionId = `q_${testId}_${Date.now()}`;
    if (isConnected && pool) {
      try {
        await pool.execute(
          "INSERT INTO test_questions (id, test_id, question_text, option_a, option_b, option_c, option_d, correct_option, marks, order_index) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
          [questionId, testId, question_text, option_a, option_b, option_c, option_d, correct_option, marks, order_index]
        );
        return { id: questionId, test_id: testId, question_text, option_a, option_b, option_c, option_d, correct_option, marks, order_index };
      } catch (e) {
        console.error(e);
      }
    }
    const qObj = { id: questionId, test_id: testId, question_text, option_a, option_b, option_c, option_d, correct_option, marks, order_index };
    fallbackStore.test_questions.push(qObj);
    return qObj;
  },

  async deleteTestQuestion(id: string): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute("DELETE FROM test_questions WHERE id = ?", [id]);
        return true;
      } catch (e) {
        console.error(e);
      }
    }
    const idx = fallbackStore.test_questions.findIndex(q => q.id === id);
    if (idx > -1) {
      fallbackStore.test_questions.splice(idx, 1);
    }
    return true;
  },

  // SUPPORT TICKETS CRUD
  async getAllSupportTickets(): Promise<any[]> {
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute("SELECT * FROM support_tickets ORDER BY created_at DESC");
        return rows;
      } catch (e) {
        console.error(e);
      }
    }
    return fallbackStore.support_tickets;
  },

  async createSupportTicket(id: string, userId: string, name: string, email: string, phone: string, category: string, subject: string, message: string): Promise<any> {
    if (isConnected && pool) {
      try {
        await pool.execute(
          "INSERT INTO support_tickets (id, user_id, name, email, phone, category, subject, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'OPEN', NOW())",
          [id, userId, name, email, phone, category, subject, message]
        );
        return { id, user_id: userId, name, email, phone, category, subject, message, status: 'OPEN', created_at: new Date().toISOString() };
      } catch (e) {
        console.error(e);
      }
    }
    const tickObj = { id, user_id: userId, name, email, phone, category, subject, message, status: 'OPEN', created_at: new Date().toISOString() };
    fallbackStore.support_tickets.unshift(tickObj);
    return tickObj;
  },

  async replyToSupportTicket(id: string, replyMsg: string): Promise<boolean> {
    const appendText = `\n\n[Reply Admin]: ${replyMsg}`;
    if (isConnected && pool) {
      try {
        await pool.execute(
          "UPDATE support_tickets SET message = CONCAT(message, ?), status = 'IN_PROGRESS', updated_at = NOW() WHERE id = ?",
          [appendText, id]
        );
        const [ticket]: any = await pool.execute("SELECT user_id, subject FROM support_tickets WHERE id = ?", [id]);
        if (ticket.length > 0) {
          await this.createNotification({
            user_id: ticket[0].user_id,
            type: 'All',
            category: 'Support Reply',
            title: 'Support Team Replied 💬',
            description: `We've responded to your ticket: "${ticket[0].subject}".`,
            target_type: 'ticket',
            target_id: id
          });
        }
        return true;
      } catch (e) {
        console.error(e);
      }
    }
    const tk = fallbackStore.support_tickets.find(t => t.id === id);
    if (tk) {
      tk.message += appendText;
      tk.status = 'IN_PROGRESS';
      await this.createNotification({
        user_id: tk.user_id,
        type: 'All',
        category: 'Support Reply',
        title: 'Support Team Replied 💬',
        description: `We've responded to your ticket: "${tk.subject}".`,
        target_type: 'ticket',
        target_id: id
      });
      return true;
    }
    return false;
  },

  async closeSupportTicket(id: string): Promise<boolean> {
    if (isConnected && pool) {
      try {
        await pool.execute("UPDATE support_tickets SET status = 'RESOLVED', updated_at = NOW() WHERE id = ?", [id]);
        return true;
      } catch (e) {
        console.error(e);
      }
    }
    const tk = fallbackStore.support_tickets.find(t => t.id === id);
    if (tk) {
      tk.status = 'RESOLVED';
      return true;
    }
    return false;
  },

  // SETTINGS KEY-VALUE SYSTEM
  async getAllSettings(): Promise<any[]> {
    if (isConnected && pool) {
      try {
        const [rows]: any = await pool.execute("SELECT * FROM settings WHERE user_id = 'system'");
        return rows;
      } catch (e) {
        console.error(e);
      }
    }
    return fallbackStore.settings;
  },

  async updateSetting(keyName: string, keyValue: string): Promise<boolean> {
    const id = `set_${keyName}`;
    if (isConnected && pool) {
      try {
        await pool.execute(
          "INSERT INTO settings (id, user_id, key_name, key_value, updated_at) VALUES (?, 'system', ?, ?, NOW()) ON DUPLICATE KEY UPDATE key_value = VALUES(key_value)",
          [id, keyName, keyValue]
        );
        return true;
      } catch (e) {
        console.error(e);
      }
    }

    const item = fallbackStore.settings.find(s => s.key_name === keyName);
    if (item) {
      item.key_value = keyValue;
    } else {
      fallbackStore.settings.push({ id, user_id: 'system', key_name: keyName, key_value: keyValue });
    }
    return true;
  },

  // NOTIFICATIONS LIST & CREATION
  async createNotification(data: { type: string; category: string; title: string; description: string; user_id?: string | null; target_type?: string; target_id?: string }): Promise<any> {
    const { type, category, title, description, user_id = null, target_type, target_id } = data;
    const time_label = "Just now";
    if (isConnected && pool) {
      try {
        const [res]: any = await pool.execute(
          "INSERT INTO notifications (user_id, type, category, title, description, target_type, target_id, time_label, is_read, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, FALSE, NOW())",
          [user_id, type, category, title, description, target_type || null, target_id || null, time_label]
        );
        return { id: res.insertId, user_id, type, category, title, description, target_type, target_id, time_label, is_read: false, created_at: new Date().toISOString() };
      } catch (e) {
        console.error("MySQL Insert notification error:", e);
      }
    }
    const nextId = (fallbackStore.notifications || []).length + 1;
    const notifObj = { id: nextId, user_id, type, category, title, description, target_type, target_id, time_label, is_read: false, created_at: new Date().toISOString() };
    fallbackStore.notifications.unshift(notifObj);
    return notifObj;
  }
};

// Auto seed memory maps in fallback store with matching default seeds
fallbackStore.posts.set("p1", {
  id: "p1",
  authorName: "Utkarsh Team",
  authorRole: "Official",
  tag: "EXAM UPDATE",
  authorInitials: "UT",
  timeAgo: "2 hours ago",
  content: "🎯 Rajasthan CET 2026 Notification Expected Next Week! \n\nStudents, start your preparation immediately. The official notification for Graduation Level CET might drop anytime next week. We have launched our dedicated target batch. Enroll now and get 50% early bird discount.",
  likes: 1245,
  likedBy: [],
  comments: [
    {
      id: "c1",
      authorName: "Ramesh Kumar",
      authorRole: "Student",
      text: "Sir, what about 12th level CET? Any updates on that?",
      createdAt: new Date().toISOString(),
      timeAgo: "1h ago"
    }
  ],
  isOfficial: true
});

fallbackStore.posts.set("p2", {
  id: "p2",
  authorName: "Rahul Kumar",
  authorRole: "Student",
  tag: "DOUBT",
  authorInitials: "RK",
  timeAgo: "5 hours ago",
  content: "Can someone explain the difference between Article 352 and 356 in simple terms? I'm getting confused during mock tests. Thanks in advance! 🙏",
  likes: 45,
  likedBy: [],
  comments: [
    {
      id: "c3",
      authorName: "Rakesh Sir",
      authorRole: "Teacher",
      text: "Article 352 is National Emergency (war, external aggression, armed rebellion), whereas Article 356 is State Emergency or President's Rule.",
      createdAt: new Date().toISOString(),
      timeAgo: "4h ago"
    }
  ]
});
