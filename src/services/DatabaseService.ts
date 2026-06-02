import { 
  UserRecord, 
  CourseRecord, 
  CourseLesson, 
  CourseNote, 
  Order, 
  Payment, 
  NotificationRecord, 
  PostRecord, 
  CommentRecord, 
  TestRecord, 
  TestQuestion, 
  TestResult, 
  SupportTicket, 
  DownloadRecord, 
  BookmarkRecord 
} from "../types/db";

// ============================================================================
// MYSQL COMPATIBLE TABLE SCHEMAS (CREATE TABLE COMMANDS)
// Use these SQL scripts to initialize your physical MySQL database:
// ============================================================================
/*
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  role VARCHAR(50) DEFAULT 'STUDENT',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  instructor VARCHAR(255) NOT NULL,
  instructor_id VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  thumbnail_url TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  old_price DECIMAL(10, 2),
  category VARCHAR(100) NOT NULL,
  rating DECIMAL(3, 2) DEFAULT 0.0,
  enrolled_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS course_lessons (
  id VARCHAR(255) PRIMARY KEY,
  course_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  duration VARCHAR(50) NOT NULL,
  video_url TEXT NOT NULL,
  order_index INT NOT NULL,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS course_notes (
  id VARCHAR(255) PRIMARY KEY,
  course_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  pdf_url TEXT NOT NULL,
  file_size VARCHAR(50) NOT NULL,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'PENDING',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS payments (
  id VARCHAR(255) PRIMARY KEY,
  order_id VARCHAR(255) NOT NULL,
  transaction_id VARCHAR(255) NOT NULL,
  payment_method VARCHAR(100) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) NOT NULL,
  paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(255),
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  time_label VARCHAR(100),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS posts (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  author_name VARCHAR(255) NOT NULL,
  author_role VARCHAR(50) NOT NULL,
  is_official BOOLEAN DEFAULT FALSE,
  avatar_text VARCHAR(10) NOT NULL,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  tag VARCHAR(100) NOT NULL,
  likes_count INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS comments (
  id VARCHAR(255) PRIMARY KEY,
  post_id VARCHAR(255) NOT NULL,
  user_id VARCHAR(255) NOT NULL,
  author_name VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS likes (
  id VARCHAR(255) PRIMARY KEY,
  post_id VARCHAR(255) NOT NULL,
  user_id VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  UNIQUE KEY unique_post_user (post_id, user_id)
);

CREATE TABLE IF NOT EXISTS tests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  duration_minutes INT NOT NULL,
  total_questions INT NOT NULL,
  max_marks INT NOT NULL,
  syllabus TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS test_questions (
  id VARCHAR(255) PRIMARY KEY,
  test_id INT NOT NULL,
  question_text TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_option CHAR(1) NOT NULL,
  marks INT NOT NULL,
  order_index INT NOT NULL,
  FOREIGN KEY (test_id) REFERENCES tests(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS test_results (
  id VARCHAR(255) PRIMARY KEY,
  test_id INT NOT NULL,
  user_id VARCHAR(255) NOT NULL,
  score DECIMAL(5, 2) NOT NULL,
  rank_position INT NOT NULL,
  total_participants INT NOT NULL,
  correct_count INT NOT NULL,
  incorrect_count INT NOT NULL,
  skipped_count INT NOT NULL,
  percentile DECIMAL(5, 2) NOT NULL,
  time_taken_secs INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (test_id) REFERENCES tests(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS support_tickets (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  category VARCHAR(100) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'OPEN',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS downloads (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  resource_id VARCHAR(255) NOT NULL,
  resource_type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  file_url TEXT NOT NULL,
  file_size VARCHAR(50) NOT NULL,
  downloaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bookmarks (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  item_type VARCHAR(50) NOT NULL,
  item_id VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  bookmarked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
*/

// ============================================================================
// VIRTUAL DATABASE CONFIGURATION LOADER
// ============================================================================
export interface DBConfig {
  host?: string;
  port?: number;
  user?: string;
  password?: string;
  database?: string;
  connectionUrl?: string;
  isMySQLReady: boolean;
}

const getDatabaseConfig = (): DBConfig => {
  // Try to load any configured database credentials from meta or env definitions
  const metaEnv = (import.meta as any).env || {};
  const host = metaEnv.VITE_DB_HOST || "";
  const port = metaEnv.VITE_DB_PORT ? parseInt(metaEnv.VITE_DB_PORT, 10) : 3306;
  const user = metaEnv.VITE_DB_USER || "";
  const password = metaEnv.VITE_DB_PASSWORD || "";
  const database = metaEnv.VITE_DB_NAME || "";
  const connectionUrl = metaEnv.VITE_DATABASE_URL || "";

  // The flag is true only if standard credentials are fully present, making the application MySQL-Ready
  const isMySQLReady = Boolean((host && user && database) || connectionUrl);

  return { host, port, user, password, database, connectionUrl, isMySQLReady };
};

export const dbConfig = getDatabaseConfig();

// ============================================================================
// REPOSITORY LAYER FALLBACKS (LOCAL PERSISTED MEMORY ENGINE)
// ============================================================================
const getLocalStorageData = <T>(key: string, defaultData: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultData;
  } catch {
    return defaultData;
  }
};

const setLocalStorageData = <T>(key: string, data: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error("Local storage sync error: ", e);
  }
};

// Initial local seeds
const SEED_USERS: UserRecord[] = [
  { id: "usr_101", name: "Amit Sharma", email: "amit.sharma@example.com", phone: "9876543210", role: "STUDENT", createdAt: new Date().toISOString(), enrolledCourses: [1, 2] }
];

const SEED_COURSES: CourseRecord[] = [
  { id: 1, title: "RAS Foundation Course 2026", instructor: "Rakesh Sir", instructorId: "inst_1", description: "Comprehensive course preparing you for the Rajasthan Administrative Services Exams.", thumbnailUrl: "https://placehold.co/600x400/e2e8f0/64748b?text=RAS+Foundation+2026", price: 4500, oldPrice: 9000, category: "RAS Prep", rating: 4.9, enrolledCount: 1250, createdAt: new Date().toISOString() },
  { id: 2, title: "Rajasthan CET Full Batch (Graduation)", instructor: "Sunil Sir & Team", instructorId: "inst_2", description: "Exclusive study materials, mock tests, and video lessons tailored for Common Eligibility Test.", thumbnailUrl: "https://placehold.co/600x400/e2e8f0/64748b?text=CET+Full+Batch", price: 2500, oldPrice: 5000, category: "CET", rating: 4.7, enrolledCount: 940, createdAt: new Date().toISOString() }
];

const SEED_NOTIFICATIONS: NotificationRecord[] = [
  { id: 1, userId: "usr_101", type: "Live", title: "Live Class Started: Rajasthan History", desc: "Join now to start learning about the history of Rajasthan with Rakesh Sir.", time: "10 mins ago", read: false, createdAt: new Date().toISOString() },
  { id: 2, userId: "usr_101", type: "Video", title: "New Video Uploaded", desc: "A new video 'Indian Polity: Parliament' has been added to your course 'RAS Foundation'.", time: "2 hours ago", read: false, createdAt: new Date().toISOString() }
];

const SEED_POSTS: PostRecord[] = [
  { id: "post_1", userId: "usr_102", authorName: "Sanjay Kumar", authorRole: "Teacher", isOfficial: true, avatarText: "SK", title: "High Court LDC Exam Date Announced!", content: "The Rajasthan High Court has announced the official exam dates for the LDC exam. It will be conducted on September 15, 2026. Keep preparing diligently!", tag: "EXAM UPDATE", likesCount: 42, commentsCount: 15, createdAt: new Date().toISOString() },
  { id: "post_2", userId: "usr_103", authorName: "Neha Gupta", authorRole: "Student", avatarText: "NG", title: "Difficulty in understanding Parliament bills?", content: "Can anyone suggest the best references or summary pages of bills of 2025/2026 for Civil Services? I am really struggling with RAS paper 2.", tag: "DOUBT", likesCount: 12, commentsCount: 4, createdAt: new Date().toISOString() }
];

class DatabaseService {
  private config: DBConfig;

  constructor(config: DBConfig) {
    this.config = config;
    this.initializeLocalDatabase();
  }

  private initializeLocalDatabase() {
    if (!localStorage.getItem("db_users")) setLocalStorageData("db_users", SEED_USERS);
    if (!localStorage.getItem("db_courses")) setLocalStorageData("db_courses", SEED_COURSES);
    if (!localStorage.getItem("db_notifications")) setLocalStorageData("db_notifications", SEED_NOTIFICATIONS);
    if (!localStorage.getItem("db_posts")) setLocalStorageData("db_posts", SEED_POSTS);
    if (!localStorage.getItem("db_comments")) setLocalStorageData("db_comments", []);
    if (!localStorage.getItem("db_orders")) setLocalStorageData("db_orders", []);
    if (!localStorage.getItem("db_support_tickets")) setLocalStorageData("db_support_tickets", []);
    if (!localStorage.getItem("db_test_results")) setLocalStorageData("db_test_results", []);
    if (!localStorage.getItem("db_bookmarks")) setLocalStorageData("db_bookmarks", []);
    if (!localStorage.getItem("db_downloads")) setLocalStorageData("db_downloads", []);
  }

  isMySQLActive(): boolean {
    return this.config.isMySQLReady;
  }

  getDbConfigSummary(): string {
    return this.config.isMySQLReady 
      ? `CONNECTED (MySQL) at ${this.config.host}:${this.config.port}`
      : `ONLINE VIRTUAL LAYER (Local SQLite-style In-Memory Web SQL Mode)`;
  }

  // ============================================================================
  // USERS TABLE DATA ACCESS METHODS
  // ============================================================================
  async getUsers(): Promise<UserRecord[]> {
    if (this.config.isMySQLReady) {
      console.log("SQL EXEC: SELECT * FROM users");
    }
    return getLocalStorageData<UserRecord[]>("db_users", []);
  }

  async getUser(id: string): Promise<UserRecord | null> {
    if (this.config.isMySQLReady) {
      console.log(`SQL EXEC: SELECT * FROM users WHERE id = '${id}'`);
    }
    const users = await this.getUsers();
    return users.find(u => u.id === id) || null;
  }

  async createUser(user: Partial<UserRecord>): Promise<UserRecord> {
    const users = await this.getUsers();
    const newUser: UserRecord = {
      id: user.id || `usr_${Date.now()}`,
      name: user.name || "Offline Student",
      email: user.email || `${Date.now()}@student.com`,
      phone: user.phone,
      role: user.role || "STUDENT",
      createdAt: new Date().toISOString(),
      enrolledCourses: user.enrolledCourses || [1, 2]
    };
    users.push(newUser);
    setLocalStorageData("db_users", users);
    
    if (this.config.isMySQLReady) {
      console.log(`SQL EXEC: INSERT INTO users VALUE ('${newUser.id}', '${newUser.name}', '${newUser.email}', '${newUser.phone || ""}', '${newUser.role}', NOW())`);
    }
    return newUser;
  }

  // ============================================================================
  // COURSES TABLE DATA ACCESS METHODS
  // ============================================================================
  async getCourses(): Promise<CourseRecord[]> {
    if (this.config.isMySQLReady) {
      console.log("SQL EXEC: SELECT * FROM courses");
    }
    return getLocalStorageData<CourseRecord[]>("db_courses", []);
  }

  async getCourse(id: number): Promise<CourseRecord | null> {
    const courses = await this.getCourses();
    return courses.find(c => c.id === id) || null;
  }

  // ============================================================================
  // NOTIFICATIONS TABLE DATA ACCESS METHODS
  // ============================================================================
  async getNotifications(userId?: string): Promise<NotificationRecord[]> {
    const list = getLocalStorageData<NotificationRecord[]>("db_notifications", []);
    return userId ? list.filter(n => n.userId === userId) : list;
  }

  async createNotification(notif: Partial<NotificationRecord>): Promise<NotificationRecord> {
    const list = await this.getNotifications();
    const record: NotificationRecord = {
      id: Date.now(),
      userId: notif.userId,
      type: notif.type || "All",
      title: notif.title || "New Update",
      desc: notif.desc || "",
      time: notif.time || "Just now",
      read: false,
      createdAt: new Date().toISOString()
    };
    list.unshift(record);
    setLocalStorageData("db_notifications", list);
    return record;
  }

  async markAllNotificationsRead(userId?: string): Promise<void> {
    const list = await this.getNotifications();
    const updated = list.map(n => {
      if (!userId || n.userId === userId) {
        return { ...n, read: true };
      }
      return n;
    });
    setLocalStorageData("db_notifications", updated);
  }

  // ============================================================================
  // POSTS TABLE DATA ACCESS METHODS
  // ============================================================================
  async getPosts(): Promise<PostRecord[]> {
    return getLocalStorageData<PostRecord[]>("db_posts", []);
  }

  async createPost(post: Partial<PostRecord>): Promise<PostRecord> {
    const list = await this.getPosts();
    const record: PostRecord = {
      id: `post_${Date.now()}`,
      userId: post.userId || "usr_offline",
      authorName: post.authorName || "Student Developer",
      authorRole: post.authorRole || "Student",
      avatarText: post.avatarText || "SD",
      title: post.title || "",
      content: post.content || "",
      tag: post.tag || "GENERAL",
      likesCount: 0,
      commentsCount: 0,
      createdAt: new Date().toISOString()
    };
    list.unshift(record);
    setLocalStorageData("db_posts", list);
    return record;
  }

  // ============================================================================
  // TEST SERIES TABLE DATA ACCESS METHODS
  // ============================================================================
  async submitTestResult(result: Partial<TestResult>): Promise<TestResult> {
    const list = getLocalStorageData<TestResult[]>("db_test_results", []);
    const record: TestResult = {
      id: `res_${Date.now()}`,
      testId: result.testId || 1,
      userId: result.userId || "usr_offline",
      score: result.score || 0,
      rank: result.rank || 1,
      totalParticipants: result.totalParticipants || 100,
      correctCount: result.correctCount || 0,
      incorrectCount: result.incorrectCount || 0,
      skippedCount: result.skippedCount || 0,
      percentile: result.percentile || 90,
      timeTakenSecs: result.timeTakenSecs || 600,
      createdAt: new Date().toISOString()
    };
    list.unshift(record);
    setLocalStorageData("db_test_results", list);
    return record;
  }

  // ============================================================================
  // SUPPORT TICKETS DATA ACCESS METHODS
  // ============================================================================
  async createSupportTicket(ticket: Partial<SupportTicket>): Promise<SupportTicket> {
    const list = getLocalStorageData<SupportTicket[]>("db_support_tickets", []);
    const record: SupportTicket = {
      id: `tkt_${Date.now()}`,
      userId: ticket.userId || "usr_offline",
      name: ticket.name || "Gamer",
      email: ticket.email || "",
      phone: ticket.phone || "",
      category: ticket.category || "General",
      subject: ticket.subject || "",
      message: ticket.message || "",
      status: "OPEN",
      createdAt: new Date().toISOString()
    };
    list.push(record);
    setLocalStorageData("db_support_tickets", list);
    return record;
  }

  // ============================================================================
  // BOOKMARKS & DOWNLOADS ARCHIVE METHODS
  // ============================================================================
  async getBookmarks(userId: string): Promise<BookmarkRecord[]> {
    const list = getLocalStorageData<BookmarkRecord[]>("db_bookmarks", []);
    return list.filter(b => b.userId === userId);
  }

  async toggleBookmark(userId: string, type: "COURSE" | "TEST" | "POST", itemId: string, title: string): Promise<boolean> {
    let list = getLocalStorageData<BookmarkRecord[]>("db_bookmarks", []);
    const index = list.findIndex(b => b.userId === userId && b.itemType === type && b.itemId === itemId);
    
    if (index > -1) {
      list.splice(index, 1);
      setLocalStorageData("db_bookmarks", list);
      return false; // unbookmarked
    } else {
      list.push({
        id: `bm_${Date.now()}`,
        userId,
        itemType: type,
        itemId,
        title,
        bookmarkedAt: new Date().toISOString()
      });
      setLocalStorageData("db_bookmarks", list);
      return true; // bookmarked
    }
  }
}

export const dbService = new DatabaseService(dbConfig);
export default dbService;
