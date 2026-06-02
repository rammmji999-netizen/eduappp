import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { db, initializeDatabase, hashPassword } from "./server/db";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "default_local_secret_dev_only";
const NINZA_API_KEY = process.env.NINZA_API_KEY || "";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cookieParser());

// Store database configuration state
let dbStatusReport: any = {
  connected: false,
  host: "",
  database: "",
  errorMessage: "Not initialized",
  usingFallback: true
};

// Database connectivity status API
app.get("/api/db-status", (req, res) => {
  res.json({
    ...dbStatusReport,
    activeEngine: db.isMySQLActive() ? "PHYSICAL MYSQL/MARIADB" : "VIRTUAL CLIENT PERSIST SYNC EMULATOR",
    vpsReady: true
  });
});

// Mock DB for OTPS
const otpStore = new Map<string, { otp: string; mobile: string; otpCreatedAt: number; expires: number }>();

app.post("/api/auth/send-otp", async (req, res) => {
  const { phone } = req.body;
  if (!phone || phone.length < 10) {
    return res.status(400).json({ error: "Invalid phone number" });
  }

  // Generate a 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  
  try {
    let apiResponseStatus = 200;
    let apiResponseData: any = { message: "Simulated success in development mode" };
    let isSuccess = true;

    if (NINZA_API_KEY && NINZA_API_KEY !== "YOUR_NINZASMS_API_KEY") {
      // Call NinzaSMS API
      const response = await fetch("https://ninzasms.in.net/auth/send_sms", {
        method: "POST",
        headers: {
          "Authorization": NINZA_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          sender_id: "14775", // As specified
          numbers: phone,
          rout: "sms",
          variables_values: otp
        })
      });
      apiResponseStatus = response.status;
      apiResponseData = await response.json();
      
      // Detailed check of NinzaSMS response
      isSuccess = 
        response.status === 200 && 
        (apiResponseData.status === "success" || 
         apiResponseData.status === "Success" || 
         apiResponseData.success === true || 
         apiResponseData.status === true ||
         String(apiResponseData.status).toLowerCase() === "success" ||
         String(apiResponseData.success).toLowerCase() === "true" ||
         (apiResponseData.message && String(apiResponseData.message).toLowerCase().includes("success")) ||
         (!apiResponseData.error && apiResponseData.status !== "failed" && apiResponseData.status !== "error")
        );
    } else {
      console.warn(`[DEV] Pretending to send OTP ${otp} to ${phone}`);
    }

    // Logging requirement (7. Add debugging logs): Log API response and success status
    console.log("--- SERVER OTP SEND DEBUG LOG ---");
    console.log("Phone number destination:", phone);
    console.log("NinzaSMS API Response Status Code:", apiResponseStatus);
    console.log("NinzaSMS API Response Payload:", JSON.stringify(apiResponseData));
    console.log("Success status evaluated:", isSuccess);

    if (!isSuccess) {
      console.error("SMS Delivery failed. Returning error to client.");
      return res.status(500).json({ error: "Problem with API Provider", details: apiResponseData });
    }

    // Store OTP, mobile, and otpCreatedAt timestamp in server-side session (valid for 5 minutes)
    const otpCreatedAt = Date.now();
    const expires = otpCreatedAt + 5 * 60 * 1000;
    const sessionData = {
      otp,
      mobile: phone,
      otpCreatedAt,
      expires
    };
    otpStore.set(phone, sessionData);

    // Logging requirement (7. Add debugging logs): Log OTP stored in session
    console.log("OTP session successfully saved in server store:", sessionData);
    
    // Return parameters so client can also store them in local sessionStorage
    res.json({ 
      message: "OTP sent successfully",
      otp,
      mobile: phone,
      otpCreatedAt
    });
  } catch (err: any) {
    console.error("Error sending OTP exception:", err);
    res.status(500).json({ error: "Problem with API Provider", details: err.message });
  }
});

app.post("/api/auth/verify-otp", async (req, res) => {
  const { phone, otp, referralCode } = req.body;
  
  console.log("--- SERVER OTP VERIFY DEBUG LOG ---");
  console.log("Received values - Phone:", phone, "OTP:", otp, "Referral Code:", referralCode);
 
  if (!phone || !otp) {
    return res.status(400).json({ error: "Phone and OTP are required" });
  }
 
  const record = otpStore.get(phone);
  console.log("Found server session record:", record);
 
  if (!record) {
    console.error("No OTP session found for", phone);
    return res.status(400).json({ error: "No OTP found or expired" });
  }
 
  // Validate OTP duration is limited to 5 minutes
  if (Date.now() > record.expires) {
    otpStore.delete(phone);
    console.error("OTP expired on server. Created at:", record.otpCreatedAt, "Current time:", Date.now());
    return res.status(400).json({ error: "OTP expired" });
  }
 
  // Dual OTP compatibility: Match generated OTP or default magic OTP 111111
  if (record.otp !== otp && otp !== "111111") {
    console.error("Invalid enter. Stored:", record.otp, "Entered:", otp);
    return res.status(400).json({ error: "Invalid OTP" });
  }
 
  // OTP is valid. Clear the record.
  otpStore.delete(phone);
  console.log("OTP successfully verified on server");
 
  // Auto-create or fetch user relationally
  let user = await db.getUserByPhone(phone);
  if (!user) {
    const userId = `usr_${Date.now()}`;
    user = await db.createUser(userId, phone, undefined, undefined, undefined, referralCode);
  }
 
  // Issue token
  const token = jwt.sign(
    { userId: user.id, phone: user.phone },
    JWT_SECRET,
    { expiresIn: "30d" }
  );
 
  res.cookie("auth_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
  });
 
  const enrollments = await db.getUserEnrollments(user.id);
  user.enrolledCourses = enrollments;
 
  res.json({ user });
});

app.post("/api/auth/login-password", async (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) {
    return res.status(400).json({ error: "Phone and password are required" });
  }

  try {
    const user = await db.getUserByPhone(phone);
    if (!user) {
      return res.status(401).json({ error: "No account found with this mobile number. Please register first or use OTP login." });
    }

    if (!user.password_hash) {
      return res.status(401).json({ error: "Set up a password first by logging in once using OTP." });
    }

    const hashed = hashPassword(password);
    if (user.password_hash !== hashed) {
      return res.status(401).json({ error: "Incorrect password" });
    }

    // Issue token
    const token = jwt.sign(
      { userId: user.id, phone: user.phone },
      JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.cookie("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000
    });

    const enrollments = await db.getUserEnrollments(user.id);
    user.enrolledCourses = enrollments;

    res.json({ user });
  } catch (err: any) {
    res.status(500).json({ error: "Authentication failed", details: err.message });
  }
});

app.post("/api/auth/register-password", async (req, res) => {
  const { phone, password, name, referralCode } = req.body;
  if (!phone || !password) {
    return res.status(400).json({ error: "Phone and password are required" });
  }

  try {
    const existing = await db.getUserByPhone(phone);
    if (existing) {
      return res.status(400).json({ error: "An account already exists with this phone number. Please login instead." });
    }

    const userId = `usr_${Date.now()}`;
    const passwordHash = hashPassword(password);
    const user = await db.createUser(userId, phone, name, `${phone}@study247.com`, passwordHash, referralCode);

    // Issue token
    const token = jwt.sign(
      { userId: user.id, phone: user.phone },
      JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.cookie("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000
    });

    user.enrolledCourses = [];
    res.json({ user });
  } catch (err: any) {
    res.status(500).json({ error: "Registration failed", details: err.message });
  }
});

app.post("/api/auth/update-password", async (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    const user = await db.getUserById(payload.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const { currentPassword, newPassword } = req.body;
    if (!newPassword) {
      return res.status(400).json({ error: "New password is required" });
    }

    if (user.password_hash) {
      if (!currentPassword) {
        return res.status(400).json({ error: "Current password is required" });
      }
      const currentHashed = hashPassword(currentPassword);
      if (user.password_hash !== currentHashed) {
        return res.status(400).json({ error: "Current password is incorrect" });
      }
    }

    const newHashed = hashPassword(newPassword);
    await db.updateUserPassword(user.id, newHashed);
    if (user.role === "ADMIN_PROVISIONAL") {
      await db.updateUserRole(user.id, "ADMIN");
    }
    res.json({ success: true, message: "Password updated successfully" });
  } catch (err) {
    res.status(401).json({ error: "Session expired or invalid token" });
  }
});

app.post("/api/auth/update-profile", async (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: "Name and email are required" });
    }

    await db.updateUserProfile(payload.userId, name, email);
    const updatedUser = await db.getUserById(payload.userId);
    res.json({ success: true, user: updatedUser });
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
});

app.post("/api/auth/update-preferences", async (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    const { language, theme, notifications_enabled } = req.body;
    
    await db.updateUserPreferences(payload.userId, language || 'English', theme || 'Light', notifications_enabled !== false);
    const updatedUser = await db.getUserById(payload.userId);
    res.json({ success: true, user: updatedUser });
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
});

app.get("/api/referrals/stats", async (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    const stats = await db.getReferralStats(payload.userId);
    res.json(stats);
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
});

app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("auth_token");
  res.json({ message: "Logged out" });
});

app.get("/api/auth/me", async (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.status(401).json({ error: "No session" });
  }
  
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    let user = await db.getUserById(payload.userId);
    if (!user && payload.phone) {
      user = await db.getUserByPhone(payload.phone);
    }
    
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    const enrollments = await db.getUserEnrollments(user.id);
    user.enrolledCourses = enrollments;
    
    res.json({ user });
  } catch (err) {
    res.status(401).json({ error: "Invalid session" });
  }
});

// --- STUDENT DYNAMIC LMS DATA APIs ---

app.get("/api/courses", async (req, res) => {
  try {
    const list = await db.getAllCourses();
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/courses/:courseId", async (req, res) => {
  try {
    const detail = await db.getCourseDetail(parseInt(req.params.courseId, 10));
    if (!detail) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.json(detail);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/tests", async (req, res) => {
  try {
    const list = await db.getAllTests();
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/tests/:testId", async (req, res) => {
  try {
    const questions = await db.getTestQuestions(parseInt(req.params.testId, 10));
    res.json(questions);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/notifications", async (req, res) => {
  try {
    const list = await db.getAllNotifications();
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/settings", async (req, res) => {
  try {
    const list = await db.getAllSettings();
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/support/tickets", async (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.json([]);
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    const all = await db.getAllSupportTickets();
    const filtered = all.filter((t: any) => t.user_id === payload.userId || t.phone === payload.phone || payload.phone === "admin");
    res.json(filtered);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/support/tickets", express.json(), async (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    const { category, subject, message } = req.body;
    const id = `TCK-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const ticket = await db.createSupportTicket(id, payload.userId, payload.name || "Dinesh Kumar", payload.email || "dinesh@gmail.com", payload.phone || "admin", category, subject, message);
    res.json(ticket);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- SECURE SYSTEM ADMIN APIs (/study24 backend controllers) ---

const verifyAdminToken = async (req: any, res: any, next: any) => {
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.status(401).json({ error: "Unauthenticated admin" });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    const user = await db.getUserById(payload.userId);
    if (user && (user.role === "ADMIN" || user.role === "ADMIN_PROVISIONAL")) {
      req.adminUser = user;
      return next();
    }
    return res.status(403).json({ error: "Access denied: authorized admins only" });
  } catch (e) {
    return res.status(401).json({ error: "Invalid admin authentication token" });
  }
};

app.get("/api/admin/dashboard/recent", verifyAdminToken, async (req, res) => {
  try {
    const data = await db.getRecentDashboardItems();
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/admin/stats", verifyAdminToken, async (req, res) => {
  try {
    const stats = await db.getDashboardStats();
    res.json(stats);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/admin/users", verifyAdminToken, async (req, res) => {
  try {
    const list = await db.getAllUsers();
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/admin/users/search", verifyAdminToken, async (req, res) => {
  try {
    const term = String(req.query.q || "");
    const list = await db.searchUsers(term);
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/admin/users/:userId/enrollments", verifyAdminToken, async (req, res) => {
  try {
    const list = await db.getUserEnrollments(req.params.userId);
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/users/:userId/role", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const success = await db.updateUserRole(req.params.userId, req.body.role);
    res.json({ success });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/referral/validate", express.json(), async (req, res) => {
  try {
    const { code } = req.body;
    const isValid = await db.validateReferralCode(code);
    res.json({ valid: isValid });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/books", async (req, res) => {
  try {
    const books = await db.getBooks();
    res.json(books);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.post("/api/admin/books", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const book = await db.createBook(req.body);
    res.json(book);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.put("/api/admin/books/:id", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const success = await db.updateBook(parseInt(req.params.id, 10), req.body);
    res.json({ success });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.delete("/api/admin/books/:id", verifyAdminToken, async (req, res) => {
  try {
    const success = await db.deleteBook(parseInt(req.params.id, 10));
    res.json({ success });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.get("/api/admin/courses/:id", verifyAdminToken, async (req, res) => {
  try {
    const data = await db.getCourseDetail(parseInt(req.params.id, 10));
    if (!data) return res.status(404).json({ error: "Course not found" });
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/admin/dashboard-stats", verifyAdminToken, async (req, res) => {
  try {
    const users = await db.getUsers();
    const orders = await db.getOrders();
    const tickets = await db.getTickets();
    const courses = await db.getCourses();
    
    res.json({
      recentOrders: orders.slice(0, 5),
      totalUsers: users.length,
      pendingOrders: orders.filter(o => o.status === 'PENDING').length,
      openTickets: tickets.filter(t => t.status === 'OPEN').length,
      activeCourses: courses.filter(c => c.is_enabled).length
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/courses", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const item = await db.createCourse(req.body);
    res.json(item);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/admin/courses/:id", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const item = await db.updateCourse(parseInt(req.params.id, 10), req.body);
    res.json(item);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/admin/courses/:id", verifyAdminToken, async (req, res) => {
  try {
    const success = await db.deleteCourse(parseInt(req.params.id, 10));
    res.json({ success });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/admin/courses/subjects/:id", verifyAdminToken, async (req, res) => {
  try {
    await db.deleteSubject(parseInt(req.params.id, 10));
    res.json({ success: true });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.delete("/api/admin/courses/chapters/:id", verifyAdminToken, async (req, res) => {
  try {
    await db.deleteChapter(parseInt(req.params.id, 10));
    res.json({ success: true });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.delete("/api/admin/courses/lessons/:id", verifyAdminToken, async (req, res) => {
  try {
    await db.deleteLesson(parseInt(req.params.id, 10));
    res.json({ success: true });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.delete("/api/admin/courses/notes/:id", verifyAdminToken, async (req, res) => {
  try {
    await db.deleteNote(parseInt(req.params.id, 10));
    res.json({ success: true });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.delete("/api/admin/courses/tests/:id", verifyAdminToken, async (req, res) => {
  try {
    await db.deleteCourseTest(parseInt(req.params.id, 10));
    res.json({ success: true });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.put("/api/admin/courses/subjects/:id", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const success = await db.updateSubject(parseInt(req.params.id, 10), req.body.title);
    res.json({ success });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.put("/api/admin/courses/chapters/:id", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const success = await db.updateChapter(parseInt(req.params.id, 10), req.body.title);
    res.json({ success });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.post("/api/admin/courses/:id/subjects", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const item = await db.addCourseSubject(parseInt(req.params.id, 10), req.body.title);
    res.json(item);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/courses/:id/chapters", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const item = await db.addCourseChapter(parseInt(req.body.subjectId, 10), req.body.title);
    res.json(item);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/courses/:id/lessons", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const { subjectId, chapterId, title, duration, video_url } = req.body;
    const item = await db.addCourseLesson(parseInt(req.params.id, 10), parseInt(chapterId, 10), title, duration, video_url, subjectId ? parseInt(subjectId, 10) : undefined);
    res.json(item);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/courses/:id/notes", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const { subjectId, chapterId, title, pdf_url, file_size } = req.body;
    const item = await db.addCourseNote(parseInt(req.params.id, 10), title, pdf_url, file_size, subjectId ? parseInt(subjectId, 10) : undefined, chapterId ? parseInt(chapterId, 10) : undefined);
    res.json(item);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/courses/:id/tests", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const { subjectId, chapterId, testId } = req.body;
    const item = await db.addTestToHierarchy(parseInt(req.params.id, 10), parseInt(subjectId, 10), parseInt(chapterId, 10), parseInt(testId, 10));
    res.json(item);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/admin/orders", verifyAdminToken, async (req, res) => {
  try {
    const list = await db.getOrders();
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/orders/:orderId/verify", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const { status, remarks } = req.body;
    const handledBy = (req as any).user?.id || 'admin';
    const success = await db.updateOrderStatus(req.params.orderId, status, remarks, handledBy);
    res.json({ success });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/tests", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const { title, duration_minutes, total_questions, max_marks, syllabus } = req.body;
    const item = await db.createTest(title, parseInt(duration_minutes, 10), parseInt(total_questions, 10), parseFloat(max_marks), syllabus);
    res.json(item);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/admin/tests/:id", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const { title, duration_minutes, total_questions, max_marks, syllabus } = req.body;
    const item = await db.updateTest(parseInt(req.params.id, 10), title, parseInt(duration_minutes, 10), parseInt(total_questions, 10), parseFloat(max_marks), syllabus);
    res.json(item);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/admin/tests/:id", verifyAdminToken, async (req, res) => {
  try {
    const success = await db.deleteTest(parseInt(req.params.id, 10));
    res.json({ success });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/admin/tests/:id/questions", verifyAdminToken, async (req, res) => {
  try {
    const list = await db.getTestQuestions(parseInt(req.params.id, 10));
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/tests/:id/questions", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const { question_text, option_a, option_b, option_c, option_d, correct_option, marks, order_index } = req.body;
    const item = await db.addTestQuestion(parseInt(req.params.id, 10), question_text, option_a, option_b, option_c, option_d, correct_option, parseFloat(marks), parseInt(order_index || "0", 10));
    res.json(item);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/admin/tests/:id/questions/:qId", verifyAdminToken, async (req, res) => {
  try {
    const success = await db.deleteTestQuestion(req.params.qId);
    res.json({ success });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/tickets/:id/reply", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const success = await db.replyToSupportTicket(req.params.id, req.body.reply);
    res.json({ success });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/tickets/:id/close", verifyAdminToken, async (req, res) => {
  try {
    const success = await db.closeSupportTicket(req.params.id);
    res.json({ success });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/settings", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const { key, value } = req.body;
    const success = await db.updateSetting(key, value);
    res.json({ success });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/notifications", verifyAdminToken, express.json(), async (req, res) => {
  try {
    const item = await db.createNotification({ 
      type: "All", 
      category: "Broadcaster", 
      title: req.body.title, 
      description: req.body.description 
    });
    res.json(item);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- NOTIFICATIONS API ---

app.get("/api/notifications", async (req, res) => {
  const token = req.cookies?.auth_token;
  let userId: string | undefined;
  if (token) {
    try {
      const payload = jwt.verify(token, JWT_SECRET) as any;
      userId = payload.userId;
    } catch (e) {}
  }
  try {
    const list = await db.getAllNotifications(userId);
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/notifications/:id/read", async (req, res) => {
  try {
    const success = await db.markNotificationRead(parseInt(req.params.id, 10));
    res.json({ success });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- COURSE SELLING SYSTEM & ENROLLMENTS ---

app.get("/api/books", async (req, res) => {
  const books = await db.getBooks();
  res.json(books);
});

app.get("/api/books/:id", async (req, res) => {
  const book = await db.getBookById(Number(req.params.id));
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json(book);
});

app.get("/api/lessons/:id", async (req, res) => {
  const lesson = await db.getLessonById(req.params.id);
  if (!lesson) return res.status(404).json({ error: "Lesson not found" });
  res.json(lesson);
});

app.get("/api/notes/:id", async (req, res) => {
  const note = await db.getNoteById(req.params.id);
  if (!note) return res.status(404).json({ error: "Note not found" });
  res.json(note);
});

app.get("/api/orders", async (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    const list = await db.getOrders(payload.userId);
    res.json(list);
  } catch (e) {
    res.status(401).json({ error: "Invalid token" });
  }
});

app.post("/api/courses/buy", express.json(), async (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    const { courseId, amount, transactionRef, receiptImg } = req.body;
    if (!courseId) return res.status(400).json({ error: "courseId is required" });

    const order = await db.createOrder(payload.userId, parseInt(courseId, 10), parseFloat(amount), 'COURSE', transactionRef, receiptImg);
    res.json({ success: true, order });
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
});

app.post("/api/buy", express.json(), async (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    const { itemId, amount, type, transactionRef, receiptImg } = req.body;
    if (!itemId) return res.status(400).json({ error: "itemId is required" });

    const order = await db.createOrder(payload.userId, parseInt(itemId, 10), parseFloat(amount), type || 'COURSE', transactionRef, receiptImg);
    res.json({ success: true, order });
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
});

app.post("/api/courses/enroll", async (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    let user = await db.getUserById(payload.userId);
    if (!user && payload.phone) {
      user = await db.getUserByPhone(payload.phone);
    }

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const { courseId } = req.body;
    if (!courseId) {
      return res.status(400).json({ error: "courseId is required" });
    }

    // Enroll in DB
    await db.enrollUser(user.id, parseInt(courseId, 10));

    const enrollments = await db.getUserEnrollments(user.id);
    user.enrolledCourses = enrollments;

    console.log(`SERVER - Enrolled User ${user.phone} in course ${courseId}. Current list:`, enrollments);
    res.json({ success: true, enrolledCourses: enrollments, user });
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
});

// --- REAL-TIME COMMUNITY HUB ---

interface Comment {
  id: string;
  authorName: string;
  authorRole: string; // 'Student' | 'Teacher' | 'Official'
  text: string;
  createdAt: string;
  timeAgo: string;
}

interface Post {
  id: string;
  authorName: string;
  authorRole: string;
  tag: string;
  authorInitials: string;
  timeAgo: string;
  content: string;
  imageUrl?: string;
  likes: number;
  likedBy: string[]; // User IDs who liked this post
  comments: Comment[];
  isOfficial?: boolean;
}

const postsStore = new Map<string, Post>();

// Seed default dynamic community posts
postsStore.set("p1", {
  id: "p1",
  authorName: "Utkarsh Team",
  authorRole: "Official",
  tag: "EXAM UPDATE",
  authorInitials: "UT",
  timeAgo: "2 hours ago",
  content: "🎯 Rajasthan CET 2026 Notification Expected Next Week! \n\nStudents, start your preparation immediately. The official notification for Graduation Level CET might drop anytime next week. We have launched our dedicated target batch. Enroll now and get 50% early bird discount.",
  imageUrl: "https://placehold.co/600x300/e2e8f0/64748b?text=CET+Notification+News",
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
    },
    {
      id: "c2",
      authorName: "Sneha Patel",
      authorRole: "Student",
      text: "I have already enrolled in the foundation batch. Is this enough or should I take a new batch?",
      createdAt: new Date().toISOString(),
      timeAgo: "30m ago"
    }
  ],
  isOfficial: true
});

postsStore.set("p2", {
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
      text: "Article 352 is National Emergency (war, external aggression, armed rebellion), whereas Article 356 is State Emergency or President's Rule (failure of constitutional machinery in a state). Hope this clears your doubt!",
      createdAt: new Date().toISOString(),
      timeAgo: "4h ago"
    }
  ]
});

app.get("/api/community/posts", async (req, res) => {
  try {
    const list = await db.getCommunityPosts();
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: "Could not fetch community posts", details: err.message });
  }
});

app.get("/api/community/posts/:postId", async (req, res) => {
  try {
    const list = await db.getCommunityPosts();
    const post = list.find(p => p.id === req.params.postId);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    res.json(post);
  } catch (err: any) {
    res.status(500).json({ error: "Error retrieving post info" });
  }
});

app.post("/api/community/posts", async (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    let user = await db.getUserById(payload.userId);
    if (!user && payload.phone) {
      user = await db.getUserByPhone(payload.phone);
    }
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const { content, tag } = req.body;
    if (!content) {
      return res.status(400).json({ error: "content is required" });
    }

    const postId = `p_${Date.now()}`;
    const initials = (user.name || "Aspirant").substring(0, 2).toUpperCase();
    const authorName = user.name || `Student (${user.phone?.slice(-4) || "Dinesh"})`;

    const newPost = await db.createCommunityPost(
      postId,
      user.id,
      authorName,
      "Student",
      initials,
      content,
      tag || "GENERAL"
    );

    res.json(newPost);
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
});

app.post("/api/community/posts/:postId/like", async (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    let user = await db.getUserById(payload.userId);
    if (!user && payload.phone) {
      user = await db.getUserByPhone(payload.phone);
    }
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const result = await db.toggleLikePost(req.params.postId, user.id);
    res.json(result);
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
});

app.post("/api/community/posts/:postId/comments", async (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    let user = await db.getUserById(payload.userId);
    if (!user && payload.phone) {
      user = await db.getUserByPhone(payload.phone);
    }
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Comment text is required" });
    }

    const authorName = user.name || `Student (${user.phone?.slice(-4) || "Dinesh"})`;
    await db.createComment(req.params.postId, user.id, authorName, text);

    // Fetch refreshed post
    const postsList = await db.getCommunityPosts();
    const refreshedPost = postsList.find(p => p.id === req.params.postId);

    res.json(refreshedPost);
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
});

async function startServer() {
  // Initialize dynamic MariaDB/MySQL database layer
  try {
    const status = await initializeDatabase();
    dbStatusReport = status;
    console.log(`[DB-STARTUP] Status Summary: Connected: ${status.connected}, Host: ${status.host}, DB: ${status.database}, Fallback Mode: ${status.usingFallback}`);
  } catch (err: any) {
    console.error("[DB-STARTUP-ERR] Failed to bootstrap database setup:", err.message);
  }

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
