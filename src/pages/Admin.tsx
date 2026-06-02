import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { cn } from "../lib/utils";
import { 
  ShieldAlert, LayoutDashboard, Users, BookOpen, FileText, 
  Settings as SettingsIcon, LogOut, CheckCircle2, Search, Receipt, Video, File, Image as ImageIcon,
  Lock, Trash2, Edit2, Play, Plus, Check, Reply, X, 
  AlertCircle, HelpCircle, Sparkles, RefreshCw, Eye
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { useAuth } from "../lib/AuthContext";
import { motion, AnimatePresence } from "motion/react";

type Tab = "dashboard" | "users" | "courses" | "books" | "tests" | "notifications" | "support" | "settings" | "orders";

export default function Admin() {
  const { user, login, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  // Login Form states
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [loginPhone, setLoginPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  
  // Force Change Password State
  const [isProvisional, setIsProvisional] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  // Control tabs and telemetry stats
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [stats, setStats] = useState({
    users: 0,
    courses: 0,
    tests: 0,
    orders: 0,
    revenue: 0,
    tickets: 0,
    pending_orders: 0,
    enrollments: 0,
    recentEnrolls: [] as any[],
    recentOrders: [] as any[],
    recentTickets: [] as any[],
    recentNotifications: [] as any[]
  });

  const [ordersList, setOrdersList] = useState<any[]>([]);
  const [activeOrderType, setActiveOrderType] = useState<"pending" | "completed">("pending");
  const [usersList, setUsersList] = useState<any[]>([]);
  const [coursesList, setCoursesList] = useState<any[]>([]);
  const [testsList, setTestsList] = useState<any[]>([]);
  const [supportList, setSupportList] = useState<any[]>([]);
  const [settingList, setSettingList] = useState<any[]>([]);
  
  const [booksList, setBooksList] = useState<any[]>([]);
  const [showBookModal, setShowBookModal] = useState(false);
  const [bookForm, setBookForm] = useState({
    id: null as number | null,
    title: "",
    description: "",
    price: "",
    old_price: "",
    thumbnail_url: "",
    category: "Materials"
  });

  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [selectedOrderForVerification, setSelectedOrderForVerification] = useState<any | null>(null);
  const [verificationRemarks, setVerificationRemarks] = useState("");

  // Refresh toggles
  const [triggerRefresh, setTriggerRefresh] = useState(0);

  // Forms Search
  const [userSearch, setUserSearch] = useState("");
  const [showReceiptImage, setShowReceiptImage] = useState<string | null>(null);
  const [selectedStudentProfile, setSelectedStudentProfile] = useState<any | null>(null);
  const [selectedStudentEnrollments, setSelectedStudentEnrollments] = useState<any[]>([]);
  const filteredUsers = usersList.filter(u => 
    (u.name?.toLowerCase().includes(userSearch.toLowerCase())) ||
    (u.phone?.toLowerCase().includes(userSearch.toLowerCase())) ||
    (u.email?.toLowerCase().includes(userSearch.toLowerCase()))
  );

  const handleFetchStudentEnrollments = (userId: string) => {
    fetch(`/api/admin/users/${userId}/enrollments`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setSelectedStudentEnrollments(data);
      })
      .catch(console.error);
  };

  // Modal control states & payloads
  const [courseForm, setCourseForm] = useState({
    id: null as number | null,
    title: "",
    instructor: "Utkarsh Team",
    description: "",
    thumbnail_url: "",
    price: "",
    old_price: "",
    category: "RAS Prep",
    benefits: "",
    requirements: "",
    faculty: "",
    features: "[]"
  });
  const [showCourseModal, setShowCourseModal] = useState(false);

  // Curriculum Editor Active state
  const [selectedCourseForSyllabus, setSelectedCourseForSyllabus] = useState<any | null>(null);
  const [newSubjectTitle, setNewSubjectTitle] = useState("");
  const [newChapterTitle, setNewChapterTitle] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [lessonForm, setLessonForm] = useState({
    chapterId: "",
    title: "",
    duration: "45 mins",
    video_url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    is_free: false
  });
  const [pdfForm, setPdfForm] = useState({
    title: "",
    pdf_url: "https://pdfobject.com/pdf/sample.pdf",
    file_size: "15 Pages"
  });

  // Tests manager payload
  const [testForm, setTestForm] = useState({
    id: null as number | null,
    title: "",
    duration_minutes: "120",
    total_questions: "150",
    max_marks: "300",
    syllabus: ""
  });
  const [showTestModal, setShowTestModal] = useState(false);
  const [selectedTestOfQuestions, setSelectedTestOfQuestions] = useState<any | null>(null);
  const [testQuestions, setTestQuestions] = useState<any[]>([]);
  const [questionForm, setQuestionForm] = useState({
    question_text: "",
    option_a: "",
    option_b: "",
    option_c: "",
    option_d: "",
    correct_option: "A",
    marks: "2",
    order_index: "0"
  });

  // Ticket reply states
  const [activeTicket, setActiveTicket] = useState<any | null>(null);
  const [ticketReply, setTicketReply] = useState("");

  // Setting States
  const [appName, setAppName] = useState("Study 247");
  const [appLogo, setAppLogo] = useState("🎓");
  const [appTheme, setAppTheme] = useState("Light");
  const [referralBonus, setReferralBonus] = useState("100");

  // Notifications State
  const [notifHeader, setNotifHeader] = useState("");
  const [notifBody, setNotifBody] = useState("");
  const [notifSuccess, setNotifSuccess] = useState("");

  // Verify Role and session eligibility on mounted state
  useEffect(() => {
    if (user) {
      if (user.role === "ADMIN" || user.role === "ADMIN_PROVISIONAL") {
        setIsAdminLoggedIn(true);
        setIsProvisional(user.role === "ADMIN_PROVISIONAL");
      }
    }
  }, [user]);

  // Fetch telemetry and list statistics based on active tab or refresh trigger
  useEffect(() => {
    if (isAdminLoggedIn && !isProvisional) {
      const fetchData = () => {
        // Stats telemetry
        fetch("/api/admin/dashboard-stats")
          .then((res) => res.json())
          .then((data) => {
            setStats(p => ({ ...p, ...data }));
          })
          .catch(console.error);

        // Fetch Users
        fetch(`/api/admin/users/search?q=${encodeURIComponent(userSearch)}`)
          .then((res) => res.json())
          .then((data) => { if (Array.isArray(data)) setUsersList(data); })
          .catch(console.error);

        // Fetch Orders
        fetch(`/api/admin/orders`)
          .then((res) => res.json())
          .then((data) => { if (Array.isArray(data)) setOrdersList(data); })
          .catch(console.error);

        // Fetch courses list
        fetch("/api/courses")
          .then((res) => res.json())
          .then((data) => { if (Array.isArray(data)) setCoursesList(data); })
          .catch(console.error);

        // Fetch books list
        fetch("/api/books")
          .then((res) => res.json())
          .then((data) => { if (Array.isArray(data)) setBooksList(data); })
          .catch(console.error);

        // Test series fetch
        fetch("/api/tests")
          .then((res) => res.json())
          .then((data) => { if (Array.isArray(data)) setTestsList(data); })
          .catch(console.error);

        // Customer tickets fetch
        fetch("/api/support/tickets")
          .then((res) => res.json())
          .then((data) => { if (Array.isArray(data)) setSupportList(data); })
          .catch(console.error);

        // Settings fetch
        fetch("/api/settings")
          .then((res) => res.json())
          .then((data) => {
            if (Array.isArray(data)) {
              setSettingList(data);
              const appN = data.find(s => s.key_name === "app_name")?.key_value;
              const appL = data.find(s => s.key_name === "app_logo")?.key_value;
              const appT = data.find(s => s.key_name === "app_theme")?.key_value;
              const refB = data.find(s => s.key_name === "referral_bonus")?.key_value;
              if (appN) setAppName(appN);
              if (appL) setAppLogo(appL);
              if (appT) setAppTheme(appT);
              if (refB) setReferralBonus(refB);
            }
          })
          .catch(console.error);
      };

      fetchData();
      const interval = setInterval(fetchData, 5000);
      return () => clearInterval(interval);
    }
  }, [isAdminLoggedIn, isProvisional, triggerRefresh, userSearch]);

  // Handle Admin Authorization Login form submission
  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    try {
      // Endpoint handles admin verification seamlessly
      const loggedInUser = await login(loginPhone, loginPassword);
      if (loggedInUser && (loggedInUser.role === "ADMIN" || loggedInUser.role === "ADMIN_PROVISIONAL")) {
        setIsAdminLoggedIn(true);
        setIsProvisional(loggedInUser.role === "ADMIN_PROVISIONAL");
      } else {
        setLoginError("Access Denied: Only platform administrators are permitted.");
        logout();
      }
    } catch (err: any) {
      setLoginError(err.message || "Invalid administrative credentials.");
    }
  };

  // Enforce secure password reset
  const handlePasswordUpgrade = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword.length < 5) {
      setPasswordError("Password must contain at least 5 character symbols.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Verification passwords do not match.");
      return;
    }

    try {
      const res = await fetch("/api/auth/update-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: "admin",
          newPassword
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Password change failure.");

      setPasswordSuccess("Administrative password initialized! Security onboarded.");
      
      // Update role state
      if (user) {
        user.role = "ADMIN";
      }
      setTimeout(() => {
        setIsProvisional(false);
        refreshUser();
      }, 1500);

    } catch (err: any) {
      setPasswordError(err.message);
    }
  };

  // Perform Log Out on current admin user
  const handleSignOut = () => {
    logout();
    setIsAdminLoggedIn(false);
    navigate("/");
  };

  // User Actions (Banning / Resetting Roles)
  const handleToggleBanUser = async (userObj: any) => {
    const nextRole = userObj.role === "BANNED" ? "STUDENT" : "BANNED";
    try {
      const res = await fetch(`/api/admin/users/${userObj.id}/role`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole })
      });
      if (res.ok) {
        setTriggerRefresh(p => p + 1);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleCourse = async (courseId: number, currentStatus: boolean) => {
    try {
      await fetch(`/api/admin/courses/${courseId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_enabled: !currentStatus })
      });
      setTriggerRefresh(p => p + 1);
    } catch (e) {
      console.error(e);
    }
  };

  // Dynamic Courses Operations
  const handleCourseSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isEdit = courseForm.id !== null;
      const url = isEdit ? `/api/admin/courses/${courseForm.id}` : "/api/admin/courses";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(courseForm)
      });

      if (res.ok) {
        setShowCourseModal(false);
        setCourseForm({ 
          id: null, title: "", instructor: "Utkarsh Team", description: "", 
          thumbnail_url: "", price: "", old_price: "", category: "RAS Prep",
          benefits: "", requirements: "", faculty: "", features: "[]"
        });
        setTriggerRefresh(p => p + 1);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteCourse = async (id: number) => {
    if (!window.confirm("Verify deleting this course portfolio permanently? This erases all nested subjects!")) return;
    try {
      const res = await fetch(`/api/admin/courses/${id}`, { method: "DELETE" });
      if (res.ok) {
        if (selectedCourseForSyllabus?.id === id) {
          setSelectedCourseForSyllabus(null);
        }
        setTriggerRefresh(p => p + 1);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Syllabus and Lectures Course additions
  const handleAddSyllabusSubject = async () => {
    if (!newSubjectTitle.trim() || !selectedCourseForSyllabus) return;
    try {
      const res = await fetch(`/api/admin/courses/${selectedCourseForSyllabus.id}/subjects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newSubjectTitle })
      });
      if (res.ok) {
        setNewSubjectTitle("");
        handleInspectSyllabus(selectedCourseForSyllabus.id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddSyllabusChapter = async () => {
    if (!newChapterTitle.trim() || !selectedSubjectId || !selectedCourseForSyllabus) return;
    try {
      const res = await fetch(`/api/admin/courses/${selectedCourseForSyllabus.id}/chapters`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectId: selectedSubjectId, title: newChapterTitle })
      });
      if (res.ok) {
        setNewChapterTitle("");
        handleInspectSyllabus(selectedCourseForSyllabus.id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const getEmbedUrl = (url: string) => {
    if (!url) return "";
    if (url.includes("embed/")) return url;
    if (url.includes("youtu.be/")) {
      const id = url.split("youtu.be/")[1]?.split("?")[0];
      return `https://www.youtube.com/embed/${id}`;
    }
    if (url.includes("watch?v=")) {
      const id = url.split("watch?v=")[1]?.split("&")[0];
      return `https://www.youtube.com/embed/${id}`;
    }
    return url;
  };

  const handleAddSyllabusLesson = async () => {
    if (!lessonForm.title.trim() || !lessonForm.chapterId || !selectedCourseForSyllabus) return;
    const finalForm = { ...lessonForm, video_url: getEmbedUrl(lessonForm.video_url) };
    try {
      const res = await fetch(`/api/admin/courses/${selectedCourseForSyllabus.id}/lessons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalForm)
      });
      if (res.ok) {
        setLessonForm(p => ({ ...p, title: "", video_url: "" }));
        handleInspectSyllabus(selectedCourseForSyllabus.id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddSyllabusNote = async () => {
    if (!pdfForm.title.trim() || !selectedCourseForSyllabus) return;
    try {
      const res = await fetch(`/api/admin/courses/${selectedCourseForSyllabus.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pdfForm)
      });
      if (res.ok) {
        setPdfForm(p => ({ ...p, title: "" }));
        handleInspectSyllabus(selectedCourseForSyllabus.id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleInspectSyllabus = (courseId: number) => {
    fetch(`/api/courses/${courseId}`)
      .then((res) => res.json())
      .then((data) => {
        setSelectedCourseForSyllabus(data);
        if (data.subjects && data.subjects.length > 0) {
          setSelectedSubjectId(String(data.subjects[0].id));
        }
      })
      .catch(console.error);
  };

  const handleDeleteSyllabusItem = async (type: 'subjects' | 'chapters' | 'lessons' | 'notes' | 'tests', id: number) => {
    if (!window.confirm(`Delete this ${type.slice(0, -1)} permanently?`)) return;
    try {
      const res = await fetch(`/api/admin/courses/${type}/${id}`, { method: 'DELETE' });
      if (res.ok) {
        handleInspectSyllabus(selectedCourseForSyllabus.id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleEditSyllabusItem = async (type: 'subjects' | 'chapters', id: number, currentTitle: string) => {
    const newTitle = window.prompt(`Update ${type.slice(0, -1)} title:`, currentTitle);
    if (!newTitle || newTitle === currentTitle) return;
    try {
      const res = await fetch(`/api/admin/courses/${type}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle })
      });
      if (res.ok) {
        handleInspectSyllabus(selectedCourseForSyllabus.id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Book management handlers
  const handleSaveBook = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = bookForm.id ? "PUT" : "POST";
    const url = bookForm.id ? `/api/admin/books/${bookForm.id}` : "/api/admin/books";
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookForm),
      });
      if (res.ok) {
        setShowBookModal(false);
        setBookForm({ id: null, title: "", description: "", price: "", old_price: "", thumbnail_url: "", category: "Materials" });
        setTriggerRefresh(p => p + 1);
      }
    } catch (e) { console.error(e); }
  };

  const handleDeleteBook = async (id: number) => {
    if (!confirm("Delete this book?")) return;
    try {
      const res = await fetch(`/api/admin/books/${id}`, { method: "DELETE" });
      if (res.ok) setTriggerRefresh(p => p + 1);
    } catch (e) { console.error(e); }
  };

  const handleVerifyOrder = async () => {
    if (!selectedOrderForVerification) return;
    try {
      const res = await fetch(`/api/admin/orders/${selectedOrderForVerification.id}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: selectedOrderForVerification.actionStatus, remarks: verificationRemarks })
      });
      if (res.ok) {
        setShowApprovalModal(false);
        setVerificationRemarks("");
        setSelectedOrderForVerification(null);
        setTriggerRefresh(p => p + 1);
      }
    } catch (e) { console.error(e); }
  };

  // Test Series operations
  const handleTestSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isEdit = testForm.id !== null;
      const url = isEdit ? `/api/admin/tests/${testForm.id}` : "/api/admin/tests";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(testForm)
      });

      if (res.ok) {
        setShowTestModal(false);
        setTestForm({ id: null, title: "", duration_minutes: "120", total_questions: "150", max_marks: "300", syllabus: "" });
        setTriggerRefresh(p => p + 1);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteTest = async (id: number) => {
    if (!window.confirm("Delete this entire examination paper sheet permanently?")) return;
    try {
      const res = await fetch(`/api/admin/tests/${id}`, { method: "DELETE" });
      if (res.ok) {
        if (selectedTestOfQuestions?.id === id) {
          setSelectedTestOfQuestions(null);
        }
        setTriggerRefresh(p => p + 1);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleLoadTestQuestions = (testObj: any) => {
    setSelectedTestOfQuestions(testObj);
    fetch(`/api/admin/tests/${testObj.id}/questions`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setTestQuestions(data);
      })
      .catch(console.error);
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionForm.question_text.trim() || !selectedTestOfQuestions) return;
    try {
      const res = await fetch(`/api/admin/tests/${selectedTestOfQuestions.id}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(questionForm)
      });
      if (res.ok) {
        setQuestionForm({ question_text: "", option_a: "", option_b: "", option_c: "", option_d: "", correct_option: "A", marks: "2", order_index: "0" });
        handleLoadTestQuestions(selectedTestOfQuestions);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteQuestion = async (qId: string) => {
    if (!selectedTestOfQuestions) return;
    try {
      const res = await fetch(`/api/admin/tests/${selectedTestOfQuestions.id}/questions/${qId}`, { method: "DELETE" });
      if (res.ok) {
        handleLoadTestQuestions(selectedTestOfQuestions);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Support Tickets updates
  const handleReplyTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketReply.trim() || !activeTicket) return;
    try {
      const res = await fetch(`/api/admin/tickets/${activeTicket.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reply: ticketReply })
      });
      if (res.ok) {
        setTicketReply("");
        setActiveTicket(null);
        setTriggerRefresh(p => p + 1);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCloseTicket = async (tickId: string) => {
    try {
      const res = await fetch(`/api/admin/tickets/${tickId}/close`, { method: "POST" });
      if (res.ok) {
        setActiveTicket(null);
        setTriggerRefresh(p => p + 1);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Global branding settings
  const handleSaveSetting = async (key: string, value: string) => {
    try {
      await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value })
      });
      setTriggerRefresh(p => p + 1);
    } catch (e) {
      console.error(e);
    }
  };

  // Broadcast Notification Form
  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotifSuccess("");
    if (!notifHeader.trim() || !notifBody.trim()) return;

    try {
      const res = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: notifHeader, description: notifBody })
      });
      if (res.ok) {
        setNotifHeader("");
        setNotifBody("");
        setNotifSuccess("Instant notification broadcasted successfully to all devices!");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Form login view
  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-gray-900 border border-gray-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 opacity-10">
            <ShieldAlert className="h-28 w-28 text-amber-500" />
          </div>

          <div className="text-center mb-6 relative">
            <span className="inline-block bg-amber-500/10 text-amber-500 font-extrabold text-xs tracking-widest px-3 py-1 rounded-full border border-amber-500/20 mb-3">
              ADMIN CONTROLLERS
            </span>
            <h1 className="text-2xl font-black text-white leading-tight">Authorize Workspace Access</h1>
            <p className="text-xs text-gray-400 mt-1.5 font-medium">Please verify credentials to synchronize local variables.</p>
          </div>

          {loginError && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-xs font-semibold mb-4 leading-relaxed flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-gray-400 mb-1.5">Username Port</label>
              <input 
                type="text" 
                required
                placeholder="Enter admin identifier"
                value={loginPhone}
                onChange={(e) => setLoginPhone(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
              />
            </div>
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-gray-400 mb-1.5">Platform Password</label>
              <input 
                type="password" 
                required
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium font-mono"
              />
            </div>
            <Button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 border-amber-600 text-gray-950 font-black h-11 text-xs uppercase tracking-wider mt-2 shadow-sm rounded-xl">
              Launch Session
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-gray-800/60 text-center">
            <Link to="/" className="text-xs text-gray-500 hover:text-amber-500 font-semibold transition-colors flex items-center justify-center gap-1">
              ← Return Back to Student Mobile Canvas
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Provisional login password upgrade constraint check
  if (isProvisional) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-gray-900 border border-gray-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
          <div className="text-center mb-5">
            <span className="inline-block bg-amber-500/10 text-amber-500 font-bold text-[10px] tracking-widest px-3 py-1 rounded-full border border-amber-500/20 mb-3 uppercase">
              First Time Sign-On Alert
            </span>
            <h1 className="text-xl font-black text-white leading-tight">Upgrade Administrative Password</h1>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed font-medium">To protect student accounts and system schemas, you must change the temporary credentials before accessing variables.</p>
          </div>

          {passwordError && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-lg text-xs font-semibold mb-4 flex gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}

          {passwordSuccess && (
            <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-4 rounded-lg text-xs font-bold mb-4 flex gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{passwordSuccess}</span>
            </div>
          )}

          <form onSubmit={handlePasswordUpgrade} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Temporary password check</label>
              <input 
                type="text" 
                readOnly
                value="admin"
                className="w-full bg-gray-950/60 border border-gray-800/40 rounded-xl px-4 py-3 text-sm text-gray-500 focus:outline-none cursor-not-allowed font-medium font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">New Password</label>
              <input 
                type="password" 
                required
                placeholder="Enter secure password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Verify Pass Phrase</label>
              <input 
                type="password" 
                required
                placeholder="Confirm secure password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium font-mono"
              />
            </div>
            <Button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-gray-950 font-black h-11 text-xs uppercase tracking-widest mt-2 rounded-xl">
              Initialize Security Safe
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col font-sans">
      
      {/* Admin header */}
      <header className="bg-gray-900 border-b border-gray-800/80 px-4 py-3.5 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 bg-amber-500 rounded-xl flex items-center justify-center text-gray-950 font-black text-lg shadow-md select-none">
            {appLogo}
          </div>
          <div>
            <div className="font-heading font-black text-sm tracking-tight text-white flex items-center gap-2">
              {appName} Administrative Command Suite
            </div>
            <p className="text-[10px] text-gray-500 font-mono tracking-wide">ROLE: ROOT_ADMIN / PLATFORM: CLOUD_RUN</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            type="button"
            onClick={() => setTriggerRefresh(p => p + 1)}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
            title="Refresh database catalog"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <Link to="/" className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold px-3 py-1.5 rounded-lg border border-gray-700 transition-colors flex items-center gap-1.5">
            <Eye className="h-3.5 w-3.5" /> Mobile App
          </Link>
          <button 
            onClick={handleSignOut}
            className="text-xs bg-red-950/40 hover:bg-red-950 text-red-400 font-bold px-3 py-1.5 rounded-lg border border-red-900/60 transition-colors flex items-center gap-1.5"
          >
            <LogOut className="h-3.5 w-3.5" /> Log Out
          </button>
        </div>
      </header>

      {/* Main Admin layout panel */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Command tabs rails */}
        <aside className="w-56 bg-gray-900/70 border-r border-gray-800/40 p-3 flex flex-col gap-1 shrink-0 overflow-y-auto">
          <div className="mb-3 px-3">
            <p className="text-[9px] font-black uppercase tracking-widest text-gray-500">Workspace rails</p>
          </div>
          {[
            { id: "dashboard", label: "Overview Panel", icon: LayoutDashboard },
            { id: "orders", label: "Order Approvals", icon: Receipt },
            { id: "users", label: "Student Registry", icon: Users },
            { id: "courses", label: "LMS Syllabus", icon: BookOpen },
            { id: "books", label: "LMS Books", icon: File },
            { id: "tests", label: "Test Sheets", icon: FileText },
            { id: "support", label: "Support Tickets", icon: HelpCircle },
            { id: "notifications", label: "Broadcaster Alerts", icon: Sparkles },
            { id: "settings", label: "App Settings", icon: SettingsIcon },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as Tab);
                  setSelectedCourseForSyllabus(null);
                  setSelectedTestOfQuestions(null);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2.5 transition-all ${
                  isActive 
                    ? "bg-amber-500 text-gray-950 font-black shadow-md shadow-amber-500/10 scale-[1.02]" 
                    : "text-gray-400 hover:text-white hover:bg-gray-800/40"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Console Workspace frame */}
        <main className="flex-1 p-5 overflow-y-auto bg-gray-950 bg-radial from-gray-900/40 to-gray-950">
          
          {/* TAB 1: OVERVIEW PANEL WITH METRICS */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { title: "Active Students", val: stats.users, desc: "Total registered accounts", icon: Users, color: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
                  { title: "Enrollments", val: stats.orders, desc: "Verified transactions", icon: BookOpen, color: "bg-green-500/10 text-green-400 border-green-500/20" },
                  { title: "Gross Revenue", val: `₹${stats.revenue?.toLocaleString()}`, desc: "Total earnings", icon: Receipt, color: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
                  { title: "Support Tickets", val: stats.tickets, desc: "Awaiting response", icon: HelpCircle, color: "bg-amber-500/10 text-amber-500 border-amber-500/20" }
                ].map((m, i) => {
                  const Icon = m.icon;
                  return (
                    <Card key={i} className="bg-gray-900 border-gray-800/70 p-4 relative overflow-hidden transition-all hover:border-gray-700">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[10px] font-black uppercase text-gray-500 tracking-wider mb-1">{m.title}</p>
                          <h3 className="text-2xl font-black text-white">{m.val}</h3>
                          <p className="text-[10px] text-gray-400 mt-1 font-medium">{m.desc}</p>
                        </div>
                        <div className={`p-2.5 rounded-xl border ${m.color}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* RECENT ACTIVITY */}
                <Card className="xl:col-span-2 bg-gray-900 border-gray-800/70">
                   <CardHeader className="border-b border-gray-800/50 pb-4">
                      <div className="flex justify-between items-center">
                         <div>
                            <CardTitle className="text-sm font-black text-white uppercase tracking-wider">Recent Workspace Activity</CardTitle>
                            <CardDescription className="text-xs text-gray-400">Real-time trace of student enrollments and order requests.</CardDescription>
                         </div>
                         <Button variant="outline" size="sm" onClick={() => setTriggerRefresh(p => p+1)} className="h-7 px-2 border-gray-800 text-gray-400 text-[10px] font-black uppercase">
                            <RefreshCw className="h-3 w-3 mr-1" /> Refresh
                         </Button>
                      </div>
                   </CardHeader>
                   <CardContent className="p-0">
                      <div className="divide-y divide-gray-800/50 max-h-[500px] overflow-y-auto">
                         {stats.recentOrders && stats.recentOrders.length > 0 ? (
                            stats.recentOrders.map((o: any) => (
                               <div key={o.id} className="flex items-center justify-between p-4 hover:bg-gray-950/40 transition-colors">
                                  <div className="flex items-center gap-3">
                                     <div className={cn(
                                        "h-9 w-9 rounded-full flex items-center justify-center shrink-0 border",
                                        o.status === 'pending' ? "bg-amber-500/10 text-amber-500 border-amber-500/20" : "bg-green-500/10 text-green-400 border-green-500/20"
                                     )}>
                                        {o.status === 'pending' ? <ShieldAlert className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                                     </div>
                                     <div>
                                        <p className="text-xs font-black text-white">{o.user_name || 'Student'}</p>
                                        <p className="text-[10px] text-gray-500 font-medium line-clamp-1">{o.course_title}</p>
                                     </div>
                                  </div>
                                  <div className="text-right">
                                     <p className="text-xs font-black text-white">₹{o.total_amount}</p>
                                     <p className="text-[10px] text-gray-600 font-mono mt-0.5">{new Date(o.created_at).toLocaleTimeString()}</p>
                                  </div>
                               </div>
                            ))
                         ) : (
                            <div className="p-12 text-center">
                               <p className="text-xs text-gray-600 font-bold italic">No recent order activity harvested from logs.</p>
                            </div>
                         )}
                      </div>
                      <div className="p-4 bg-gray-950/40 border-t border-gray-800/50 rounded-b-xl flex justify-center">
                         <button 
                           onClick={() => setActiveTab('orders')}
                           className="text-[10px] font-black uppercase text-amber-500 hover:text-amber-400 flex items-center gap-1.5 transition-colors"
                         >
                            Check All Pending Approvals <Play className="h-2 w-2 fill-current" />
                         </button>
                      </div>
                   </CardContent>
                </Card>

                <div className="space-y-6">
                   {/* QUICK ACTIONS */}
                   <Card className="bg-gray-900 border-gray-800/70">
                      <CardHeader className="pb-3 border-b border-gray-800/50">
                         <CardTitle className="text-xs font-black text-white uppercase tracking-wider">LMS Quick Actions</CardTitle>
                      </CardHeader>
                      <CardContent className="p-4 grid grid-cols-2 gap-3">
                         <button onClick={() => setActiveTab('courses')} className="flex flex-col items-center justify-center p-4 bg-gray-950 border border-gray-800 rounded-xl hover:border-amber-500/50 hover:bg-gray-900 transition-all group active:scale-95">
                            <BookOpen className="h-5 w-5 text-amber-500 mb-2 group-hover:scale-110 transition-transform" />
                            <span className="text-[10px] font-black text-gray-400 uppercase">Courses</span>
                         </button>
                         <button onClick={() => setActiveTab('tests')} className="flex flex-col items-center justify-center p-4 bg-gray-950 border border-gray-800 rounded-xl hover:border-blue-500/50 hover:bg-gray-900 transition-all group active:scale-95">
                            <FileText className="h-5 w-5 text-blue-500 mb-2 group-hover:scale-110 transition-transform" />
                            <span className="text-[10px] font-black text-gray-400 uppercase">Tests</span>
                         </button>
                         <button onClick={() => setActiveTab('notifications')} className="flex flex-col items-center justify-center p-4 bg-gray-950 border border-gray-800 rounded-xl hover:border-purple-500/50 hover:bg-gray-900 transition-all group active:scale-95">
                            <Sparkles className="h-5 w-5 text-purple-500 mb-2 group-hover:scale-110 transition-transform" />
                            <span className="text-[10px] font-black text-gray-400 uppercase">Alerts</span>
                         </button>
                         <button onClick={() => setActiveTab('support')} className="flex flex-col items-center justify-center p-4 bg-gray-950 border border-gray-800 rounded-xl hover:border-red-500/50 hover:bg-gray-900 transition-all group active:scale-95">
                            <HelpCircle className="h-5 w-5 text-red-500 mb-2 group-hover:scale-110 transition-transform" />
                            <span className="text-[10px] font-black text-gray-400 uppercase">Tickets</span>
                         </button>
                      </CardContent>
                   </Card>

                   {/* PENDING TICKETS PREVIEW */}
                   <Card className="bg-gray-900 border-gray-800/70 overflow-hidden">
                      <CardHeader className="pb-3 border-b border-gray-800/50">
                         <div className="flex justify-between items-center">
                            <CardTitle className="text-[10px] font-black text-white uppercase tracking-wider">Unresolved Tickets</CardTitle>
                            <span className="bg-red-500/10 text-red-500 text-[9px] font-black px-1.5 py-0.5 rounded border border-red-500/20 uppercase">
                               {stats.tickets} Open
                            </span>
                         </div>
                      </CardHeader>
                      <CardContent className="p-0">
                         <div className="divide-y divide-gray-800/50">
                            {stats.recentTickets && stats.recentTickets.length > 0 ? (
                               stats.recentTickets.map((t: any) => (
                                  <div key={t.id} className="p-3 hover:bg-gray-950/40 transition-colors group cursor-pointer" onClick={() => { setActiveTicket(t); setActiveTab('support'); }}>
                                     <div className="flex justify-between items-start mb-1">
                                        <p className="text-[10px] font-black text-white group-hover:text-amber-500 transition-colors line-clamp-1">{t.subject}</p>
                                        <span className="text-[8px] font-mono text-gray-600 shrink-0 ml-2">{new Date(t.created_at).toLocaleDateString()}</span>
                                     </div>
                                     <p className="text-[9px] text-gray-500 font-medium line-clamp-1 italic">"{t.message.slice(0, 80)}..."</p>
                                  </div>
                               ))
                            ) : (
                               <div className="p-8 text-center">
                                  <p className="text-[10px] text-gray-600 font-bold">No active support tickets.</p>
                               </div>
                            )}
                         </div>
                      </CardContent>
                   </Card>
                </div>
              </div>
            </div>
          )}

          {/* TAB: ORDER APPROVALS */}
          {activeTab === "orders" && (
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <div>
                  <h1 className="text-xl font-black text-white font-heading">LMS Enrollment Orders</h1>
                  <p className="text-xs text-gray-400 mt-1">Review pending manual payments and approve student enrollments into targeted batches or book deliveries.</p>
                </div>
                <div className="flex bg-gray-900 border border-gray-800 rounded-xl p-1">
                  <button 
                    onClick={() => setActiveOrderType('pending')}
                    className={cn(
                      "px-4 py-1.5 text-[10px] font-black uppercase rounded-lg transition-all",
                      activeOrderType === 'pending' ? "bg-amber-500 text-gray-950" : "text-gray-500 hover:text-gray-300"
                    )}
                  >
                    Pending ({ordersList.filter(o => o.status === 'PENDING').length})
                  </button>
                  <button 
                    onClick={() => setActiveOrderType('completed')}
                    className={cn(
                      "px-4 py-1.5 text-[10px] font-black uppercase rounded-lg transition-all",
                      activeOrderType === 'completed' ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"
                    )}
                  >
                    All History
                  </button>
                </div>
              </div>

              <div className="bg-gray-900 border border-gray-800/70 rounded-xl overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-950 text-gray-400 border-b border-gray-800 text-[10px] tracking-wider uppercase font-bold">
                        <th className="p-4">Student & item</th>
                        <th className="p-4">Type</th>
                        <th className="p-4">Reference / Receipt</th>
                        <th className="p-4 text-center">Amount</th>
                        <th className="p-4">Date Init</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800/60 font-medium text-gray-300">
                      {ordersList
                        .filter(o => activeOrderType === 'pending' ? o.status === 'PENDING' : true)
                        .length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-12 text-center text-gray-500 font-bold italic">
                            No orders matching current filter.
                          </td>
                        </tr>
                      ) : (
                        ordersList
                          .filter(o => activeOrderType === 'pending' ? o.status === 'PENDING' : true)
                          .map((order) => (
                          <tr key={order.id} className="hover:bg-gray-800/20 transition-colors">
                            <td className="p-4">
                              <div className="font-black text-white text-sm">{order.user_name}</div>
                              <div className="text-[10px] text-gray-500 font-bold uppercase mt-0.5">{order.item_name}</div>
                            </td>
                            <td className="p-4">
                              <span className={cn(
                                "text-[9px] font-black px-1.5 py-0.5 rounded border uppercase",
                                order.order_type === 'COURSE' ? "bg-blue-500/10 text-blue-400 border-blue-500/20" : "bg-orange-500/10 text-orange-400 border-orange-500/20"
                              )}>
                                {order.order_type}
                              </span>
                            </td>
                            <td className="p-4">
                               <div className="flex flex-col gap-1">
                                  <span className="font-mono text-amber-500 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 w-fit">
                                    {order.transaction_ref || 'NO_REF'}
                                  </span>
                                  {order.receipt_img && (
                                     <button 
                                       onClick={() => setShowReceiptImage(order.receipt_img)}
                                       className="text-[10px] text-blue-400 hover:underline flex items-center gap-1 font-bold"
                                     >
                                        <ImageIcon className="h-3 w-3" /> View Receipt
                                     </button>
                                  )}
                               </div>
                            </td>
                            <td className="p-4 text-center font-black text-white text-sm">
                              ₹{order.total_amount}
                            </td>
                            <td className="p-4 font-mono text-[10px] text-gray-500">
                              {new Date(order.created_at).toLocaleString()}
                            </td>
                            <td className="p-4">
                              <div className="flex flex-col gap-1">
                                <span className={cn(
                                  "w-fit px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider",
                                  order.status === 'PENDING' ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" : 
                                  order.status === 'COMPLETED' ? "bg-green-500/10 text-green-400 border border-green-500/20" :
                                  "bg-red-500/10 text-red-400 border border-red-500/20"
                                )}>
                                  {order.status}
                                </span>
                                {order.admin_remarks && (
                                  <span className="text-[9px] text-gray-500 italic max-w-[120px] truncate">{order.admin_remarks}</span>
                                )}
                              </div>
                            </td>
                            <td className="p-4 text-right">
                              {order.status === 'PENDING' ? (
                                <div className="flex justify-end gap-2">
                                  <button
                                    onClick={() => {
                                      setSelectedOrderForVerification({ ...order, actionStatus: 'COMPLETED' });
                                      setShowApprovalModal(true);
                                    }}
                                    className="p-2 bg-green-500 hover:bg-green-600 text-gray-950 rounded-lg shadow-sm active:scale-95 transition-all"
                                    title="Approve"
                                  >
                                    <Check className="h-4 w-4 stroke-[3]" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      setSelectedOrderForVerification({ ...order, actionStatus: 'REJECTED' });
                                      setShowApprovalModal(true);
                                    }}
                                    className="p-2 bg-red-500/20 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/30 rounded-lg active:scale-95 transition-all"
                                    title="Reject"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[9px] text-gray-600 font-bold italic">Handled</span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: STUDENT REGISTRY */}
          {activeTab === "users" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-xl font-black text-white font-heading">Student Master Registry</h1>
                  <p className="text-xs text-gray-400 mt-1">Review active students database registrations, track referral codes, and manage profiles.</p>
                </div>
                <div className="relative w-80">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Search by name, phone or email..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="bg-gray-900 border border-gray-800/70 rounded-xl overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-950 text-gray-400 border-b border-gray-800 text-[10px] tracking-wider uppercase font-bold">
                        <th className="p-4">Student Name</th>
                        <th className="p-4">Mobile Identity</th>
                        <th className="p-4">Referral Code</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Joined At</th>
                        <th className="p-4 text-right">Operations</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800/60 font-medium text-gray-300">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-12 text-center text-gray-500 font-bold italic">
                            No student master records identified in the central registry.
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((usr) => (
                          <tr key={usr.id} className="hover:bg-gray-800/20 transition-colors">
                            <td className="p-3 font-bold text-white">{usr.name || "Aspirant Name"}</td>
                            <td className="p-3 font-mono">{usr.phone}</td>
                            <td className="p-3 font-mono text-amber-500">{usr.referral_code || "N/A"}</td>
                            <td className="p-3">
                              <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase ${
                                usr.role === "BANNED" 
                                  ? "bg-red-500/10 text-red-400 border border-red-500/15" 
                                  : usr.role === "ADMIN" || usr.role === "ADMIN_PROVISIONAL"
                                  ? "bg-purple-500/10 text-purple-400 border border-purple-500/15"
                                  : "bg-blue-500/10 text-blue-400 border border-blue-500/15"
                              }`}>
                                {usr.role}
                              </span>
                            </td>
                            <td className="p-3 text-gray-500 font-mono text-[10px]">
                              {usr.created_at ? new Date(usr.created_at).toLocaleDateString() : "Just now"}
                            </td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => {
                                  setSelectedStudentProfile(usr);
                                  handleFetchStudentEnrollments(usr.id);
                                }}
                                className="px-3 py-1 bg-gray-800 hover:bg-gray-700 text-white rounded-lg text-[10px] font-bold border border-gray-700 mr-2 transition-colors inline-flex items-center gap-1"
                              >
                                <Eye className="h-3 w-3" /> View profile
                              </button>
                              {usr.id !== "admin" && (
                                <button
                                  onClick={() => handleToggleBanUser(usr)}
                                  className={`px-3 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                                    usr.role === "BANNED"
                                      ? "bg-green-950/40 border-green-900 text-green-400 hover:bg-green-950"
                                      : "bg-red-950/40 border-red-900 text-red-400 hover:bg-red-950"
                                  }`}
                                >
                                  {usr.role === "BANNED" ? "Activate student" : "Ban user"}
                                </button>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LMS SYLLABUS */}
          {activeTab === "courses" && (
            <div className="space-y-6">
              
              {/* If no course is specifically selected for syllabus editor */}
              {!selectedCourseForSyllabus ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h1 className="text-xl font-black text-white font-heading">Course Portfolios registry</h1>
                      <p className="text-xs text-gray-400 mt-1">Configure study batches pricing, update descriptions, or customize syllabus folders tree.</p>
                    </div>
                    <Button 
                      onClick={() => {
                        setCourseForm({ 
                          id: null, title: "", instructor: "Utkarsh Team", description: "", 
                          thumbnail_url: "", price: "1999", old_price: "2999", category: "RAS Prep",
                          benefits: "", requirements: "", faculty: "", features: "[]"
                        });
                        setShowCourseModal(true);
                      }}
                      className="bg-amber-500 hover:bg-amber-600 border-amber-600 text-gray-950 font-black text-xs gap-1 py-1.5 h-auto rounded-xl"
                    >
                      <Plus className="h-4 w-4" /> Create Course Portfolio
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {coursesList.map((course) => (
                      <Card key={course.id} className="bg-gray-900 border-gray-800 overflow-hidden flex flex-col justify-between">
                        <div className="p-4 space-y-3">
                          <div className="h-28 rounded-lg overflow-hidden bg-gray-950 relative border border-gray-800">
                            <img src={course.thumbnail_url || `https://placehold.co/600x200/2563eb/ffffff?text=${encodeURIComponent(course.title)}`} alt={course.title} className="w-full h-full object-cover" />
                            <div className="absolute top-2 left-2 flex gap-1.5">
                              <span className="bg-gray-950/80 text-[9px] font-black uppercase text-amber-500 tracking-wider border border-amber-500/20 px-2 py-0.5 rounded">
                                {course.category}
                              </span>
                              <span className={cn(
                                "text-[9px] font-black uppercase px-2 py-0.5 rounded border transition-colors",
                                course.is_enabled ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"
                              )}>
                                {course.is_enabled ? 'Active' : 'Disabled'}
                              </span>
                            </div>
                            <button 
                              onClick={() => handleToggleCourse(course.id, !!course.is_enabled)}
                              className={cn(
                                "absolute top-2 right-2 p-1.5 rounded-lg border transition-all shadow-sm",
                                course.is_enabled ? "bg-white text-gray-900 border-gray-200" : "bg-amber-500 text-gray-950 border-amber-600"
                              )}
                              title={course.is_enabled ? "Disable Course" : "Enable Course"}
                            >
                              {course.is_enabled ? <Lock className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                            </button>
                          </div>
                          <div>
                            <h3 className="font-bold text-sm text-white line-clamp-1">{course.title}</h3>
                            <p className="text-[10px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">{course.description || "No description cataloged."}</p>
                          </div>
                          <div className="flex gap-3 justify-baseline pt-1">
                            <span className="text-sm font-black text-white">₹{course.price}</span>
                            <span className="text-xs text-gray-500 line-through">₹{course.old_price}</span>
                          </div>
                        </div>

                        <div className="bg-gray-950/80 px-4 py-2.5 border-t border-gray-800 flex justify-between gap-2.5">
                          <button
                            onClick={() => handleInspectSyllabus(course.id)}
                            className="bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold text-[10px] uppercase tracking-wide px-3 py-1.5 rounded-lg border border-gray-700 flex items-center gap-1"
                          >
                            <BookOpen className="h-3 w-3" /> Syllabus Curriculum
                          </button>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => {
                                setCourseForm({
                                  id: course.id,
                                  title: course.title,
                                  instructor: course.instructor || "Utkarsh Team",
                                  description: course.description || "",
                                  thumbnail_url: course.thumbnail_url || "",
                                  price: String(course.price),
                                  old_price: String(course.old_price || ""),
                                  category: course.category || "RAS Prep",
                                  benefits: course.benefits || "",
                                  requirements: course.requirements || "",
                                  faculty: course.faculty || "",
                                  features: course.features || "[]"
                                });
                                setShowCourseModal(true);
                              }}
                              className="p-1 px-1.5 bg-gray-900 border border-gray-800 text-blue-400 hover:text-blue-300 hover:bg-gray-800 rounded-lg"
                              title="Edit"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteCourse(course.id)}
                              className="p-1 px-1.5 bg-gray-900 border border-gray-800 text-red-500 hover:text-red-400 hover:bg-gray-800 rounded-lg"
                              title="Delete"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : (
                /* Syllabus Nested Editor section */
                <div className="space-y-6">
                  <div className="flex justify-between items-start border-b border-gray-800 pb-4">
                    <div>
                      <button 
                        onClick={() => setSelectedCourseForSyllabus(null)}
                        className="text-xs text-gray-400 hover:text-white font-bold mb-2 block"
                      >
                        ← Back to Portfolios Registry
                      </button>
                      <h1 className="text-xl font-black text-white flex items-center gap-2">
                        <span>Curriculum Outline:</span>
                        <span className="text-amber-500 font-extrabold">{selectedCourseForSyllabus.title}</span>
                      </h1>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Add Syllabus node columns */}
                    <div className="space-y-5 lg:col-span-1">
                      {/* Structure Builder panel */}
                      <Card className="bg-gray-900 border-gray-800 p-4 space-y-4">
                        <h3 className="font-black text-xs uppercase text-gray-400 border-b border-gray-800 pb-2 flex gap-1.5 items-center">
                          <Plus className="h-4 w-4 text-amber-500" /> Structure Builder
                        </h3>

                        {/* 1. Add Subject */}
                        <div className="bg-gray-950 border border-gray-800 p-3 rounded-xl space-y-2">
                          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wide">Category 1: Subject folder</label>
                          <input 
                            type="text" 
                            placeholder="e.g., Geography of Rajasthan" 
                            value={newSubjectTitle}
                            onChange={(e) => setNewSubjectTitle(e.target.value)}
                            className="w-full bg-gray-900 border border-gray-800 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                          <Button onClick={handleAddSyllabusSubject} size="sm" className="w-full text-xs font-bold py-1 bg-gray-800 hover:bg-gray-700">Add Subject Node</Button>
                        </div>

                        {/* 2. Add Chapter */}
                        <div className="bg-gray-950 border border-gray-800 p-3 rounded-xl space-y-2">
                          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wide">Category 2: Chapter Folder</label>
                          <select 
                            value={selectedSubjectId}
                            onChange={(e) => setSelectedSubjectId(e.target.value)}
                            className="w-full bg-gray-900 border border-gray-800 rounded-lg px-3 py-1.5 text-xs text-white"
                          >
                            <option value="">Select subject index...</option>
                            {selectedCourseForSyllabus.subjects?.map((sub: any) => (
                              <option key={sub.id} value={sub.id}>{sub.title}</option>
                            ))}
                          </select>
                          <input 
                            type="text" 
                            placeholder="e.g., Chapter 1: Ancient History" 
                            value={newChapterTitle}
                            onChange={(e) => setNewChapterTitle(e.target.value)}
                            className="w-full bg-gray-900 border border-gray-800 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                          <Button onClick={handleAddSyllabusChapter} size="sm" className="w-full text-xs font-bold py-1 bg-gray-800 hover:bg-gray-700">Add Chapter Node</Button>
                        </div>
                      </Card>

                      {/* Video lecture compiler */}
                      <Card className="bg-gray-900 border-gray-800 p-4 space-y-3">
                        <h3 className="font-black text-xs uppercase text-gray-400 border-b border-gray-800 pb-2">
                          📁 Add video lecture lessons
                        </h3>
                        <div className="space-y-3 text-xs">
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-gray-500 mb-1">Target Chapter Folder</label>
                            <select
                              value={lessonForm.chapterId}
                              onChange={(e) => setLessonForm(p => ({ ...p, chapterId: e.target.value }))}
                              className="w-full bg-gray-950 border border-gray-850 rounded-lg p-2 text-white"
                            >
                              <option value="">Select chapter...</option>
                              {selectedCourseForSyllabus.subjects?.flatMap((s: any) => s.chapters || []).map((ch: any) => (
                                <option key={ch.id} value={ch.id}>{ch.title}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-gray-500 mb-1">Lecture Lecture Title</label>
                            <input 
                              type="text" 
                              placeholder="e.g., Lec 1: Ancient Civilizations"
                              value={lessonForm.title}
                              onChange={(e) => setLessonForm(p => ({ ...p, title: e.target.value }))}
                              className="w-full bg-gray-950 border border-gray-850 rounded-lg p-2 text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-gray-500 mb-1">Video YouTube/Embed URL</label>
                            <input 
                              type="text" 
                              value={lessonForm.video_url}
                              onChange={(e) => setLessonForm(p => ({ ...p, video_url: e.target.value }))}
                              className="w-full bg-gray-950 border border-gray-850 rounded-lg p-2 text-white font-mono"
                            />
                          </div>
                          <Button onClick={handleAddSyllabusLesson} size="sm" className="w-full bg-amber-500 hover:bg-amber-600 text-gray-950 font-black text-xs leading-none">Record Video Lesson</Button>
                        </div>
                      </Card>

                      {/* PDF Notes adding */}
                      <Card className="bg-gray-900 border-gray-800 p-4 space-y-3">
                        <h3 className="font-black text-xs uppercase text-gray-400 border-b border-gray-800 pb-2">
                          📚 Add Lecture PDF Notes
                        </h3>
                        <div className="space-y-3 text-xs">
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-gray-500 mb-1">Class Notes Title</label>
                            <input 
                              type="text" 
                              placeholder="e.g., Ancient Civilizations PDF Summary"
                              value={pdfForm.title}
                              onChange={(e) => setPdfForm(p => ({ ...p, title: e.target.value }))}
                              className="w-full bg-gray-950 border border-gray-850 rounded-lg p-2 text-white"
                            />
                          </div>
                          <Button onClick={handleAddSyllabusNote} size="sm" className="w-full bg-green-600 hover:bg-green-700 text-white font-black text-xs">Publish PDF Notes</Button>
                        </div>
                      </Card>

                      {/* Mock Test adding */}
                      <Card className="bg-gray-900 border-gray-800 p-4 space-y-3">
                         <h3 className="font-black text-xs uppercase text-gray-400 border-b border-gray-800 pb-2">
                           📝 Link Examination Sheet
                         </h3>
                         <div className="space-y-3 text-xs">
                            <div>
                               <label className="block text-[9px] font-bold uppercase text-gray-500 mb-1">Target Mock Test</label>
                               <select 
                                 id="batch-test-select"
                                 className="w-full bg-gray-950 border border-gray-850 rounded-lg p-2 text-white"
                               >
                                  <option value="">Select paper...</option>
                                  {testsList.map(t => (
                                     <option key={t.id} value={t.id}>{t.title}</option>
                                  ))}
                               </select>
                            </div>
                            <Button 
                              onClick={async () => {
                                 const testId = (document.getElementById('batch-test-select') as HTMLSelectElement).value;
                                 if (!testId || !lessonForm.chapterId) return alert('Select test and chapter');
                                 
                                 const subId = selectedSubjectId;
                                 await fetch(`/api/admin/courses/${selectedCourseForSyllabus.id}/tests`, {
                                    method: 'POST',
                                    headers: {'Content-Type': 'application/json'},
                                    body: JSON.stringify({ subjectId: subId, chapterId: lessonForm.chapterId, testId })
                                 });
                                 handleInspectSyllabus(selectedCourseForSyllabus.id);
                              }}
                              size="sm" 
                              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black text-xs"
                            >
                               Link Test Paper
                            </Button>
                         </div>
                      </Card>
                    </div>

                    {/* Preview Curriculum structure tree column */}
                    <div className="lg:col-span-2">
                      <Card className="bg-gray-900 border-gray-800 p-4">
                        <h3 className="font-black text-xs uppercase text-gray-400 border-b border-gray-800 pb-3 mb-4">
                          Preview Curriculum Folder Structure
                        </h3>

                        <div className="space-y-4">
                          {selectedCourseForSyllabus.subjects?.length === 0 ? (
                            <p className="text-xs text-gray-500 text-center py-6">No subjects created yet. Create a subject node to start constructing!</p>
                          ) : (
                            selectedCourseForSyllabus.subjects?.map((sub: any) => (
                              <div key={sub.id} className="bg-gray-950 border border-gray-800/80 rounded-xl p-3 space-y-2">
                                <div className="font-bold text-xs text-amber-500 uppercase flex items-center justify-between gap-1 group">
                                  <div className="flex items-center gap-1">
                                    <div className="flex items-center gap-1">
                                      <span>📁 Subject Node:</span>
                                      <span className="text-white font-black">{sub.title}</span>
                                    </div>
                                    <button 
                                      onClick={() => handleEditSyllabusItem('subjects', sub.id, sub.title)}
                                      className="p-1 text-gray-600 hover:text-amber-500 opacity-0 group-hover:opacity-100 transition-all"
                                    >
                                      <Edit2 className="h-2.5 w-2.5" />
                                    </button>
                                  </div>
                                  <button 
                                    onClick={() => handleDeleteSyllabusItem('subjects', sub.id)}
                                    className="p-1 text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                                    title="Delete Subject"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                                
                                <div className="pl-4 divide-y divide-gray-800 border-l border-gray-800 space-y-3 pt-2">
                                  {sub.chapters?.map((ch: any) => (
                                    <div key={ch.id} className="pt-2">
                                      <h4 className="text-xs font-bold text-blue-400 flex items-center justify-between gap-1 uppercase group/ch">
                                        <div className="flex items-center gap-1">
                                          <span>├ Chapter Node:</span>
                                          <span className="text-gray-200">{ch.title}</span>
                                          <button 
                                            onClick={() => handleEditSyllabusItem('chapters', ch.id, ch.title)}
                                            className="p-1 text-gray-600 hover:text-blue-500 opacity-0 group-hover/ch:opacity-100 transition-all"
                                          >
                                            <Edit2 className="h-2.5 w-2.5" />
                                          </button>
                                        </div>
                                        <button 
                                          onClick={() => handleDeleteSyllabusItem('chapters', ch.id)}
                                          className="p-1 text-gray-600 hover:text-red-500 opacity-0 group-hover/ch:opacity-100 transition-all"
                                          title="Delete Chapter"
                                        >
                                          <Trash2 className="h-3 w-3" />
                                        </button>
                                      </h4>
                                      
                                      <div className="pl-6 space-y-1.5 pt-1.5">
                                        {ch.lectures?.map((lec: any) => (
                                          <div key={lec.id} className="text-[10px] font-medium text-gray-400 flex justify-between bg-gray-900 px-3 py-1.5 rounded-lg border border-gray-800/60">
                                            <span className="flex items-center gap-1 text-gray-300">
                                              <span>{lec.type === "video" ? "🎬 [VIDEO]" : lec.type === "pdf" ? "📄 [PDF]" : "📝 [TEST]"}</span>
                                              <span>{lec.title}</span>
                                            </span>
                                            <div className="flex items-center gap-2">
                                              <span className="text-gray-500 font-mono text-[9px]">{lec.duration}</span>
                                              <button 
                                                onClick={() => {
                                                  const typeMap: Record<string, 'lessons' | 'notes' | 'tests'> = {
                                                    'video': 'lessons',
                                                    'pdf': 'notes',
                                                    'test': 'tests'
                                                  };
                                                  handleDeleteSyllabusItem(typeMap[lec.type], lec.id);
                                                }}
                                                className="p-0.5 text-gray-700 hover:text-red-500 transition-colors"
                                              >
                                                <X className="h-2.5 w-2.5" />
                                              </button>
                                            </div>
                                          </div>
                                        ))}

                                        {(!ch.lectures || ch.lectures.length === 0) && (
                                          <p className="text-[9px] text-gray-600 pl-4">Empty chapter lectures list.</p>
                                        )}
                                      </div>
                                    </div>
                                  ))}

                                  {(!sub.chapters || sub.chapters.length === 0) && (
                                    <p className="text-[10px] text-gray-600 pl-4 py-1">No chapter nested folder.</p>
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </Card>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "books" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-xl font-black text-white font-heading">Book Store Inventory</h1>
                  <p className="text-xs text-gray-400 mt-1">Manage physical and digital study materials, set prices, and track inventory.</p>
                </div>
                <Button 
                  onClick={() => {
                    setBookForm({ id: null, title: "", description: "", price: "", old_price: "", thumbnail_url: "", category: "Materials" });
                    setShowBookModal(true);
                  }}
                  className="bg-amber-500 hover:bg-amber-600 border-amber-600 text-gray-950 font-black text-xs gap-1 py-1.5 h-auto rounded-xl"
                >
                  <Plus className="h-4 w-4" /> Publish New Book
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {booksList.length === 0 ? (
                  <div className="col-span-full p-12 text-center text-gray-500 font-bold border-2 border-dashed border-gray-800 rounded-2xl">
                    No books in the inventory.
                  </div>
                ) : (
                  booksList.map((book) => (
                    <Card key={book.id} className="bg-gray-900 border-gray-800 overflow-hidden hover:border-gray-700 transition-all group">
                      <div className="aspect-[3/4] bg-gray-950 relative overflow-hidden">
                        <img 
                          src={book.thumbnail_url || "https://placehold.co/300x400/png?text=No+Cover"} 
                          alt={book.title}
                          className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-transparent opacity-60" />
                        <div className="absolute top-2 right-2 flex gap-1">
                          <button 
                            onClick={() => { setBookForm(book); setShowBookModal(true); }}
                            className="p-2 bg-gray-900/80 hover:bg-blue-600 text-white rounded-lg backdrop-blur-sm transition-colors"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDeleteBook(book.id)}
                            className="p-2 bg-gray-900/80 hover:bg-red-600 text-white rounded-lg backdrop-blur-sm transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <CardContent className="p-4 space-y-2">
                        <div className="text-[10px] font-black text-amber-500 uppercase tracking-widest">{book.category}</div>
                        <h3 className="font-bold text-sm text-white line-clamp-1">{book.title}</h3>
                        <p className="text-xs text-gray-400 line-clamp-2 h-8">{book.description}</p>
                        <div className="flex items-center gap-2 pt-2">
                          <span className="text-lg font-black text-white">₹{book.price}</span>
                          {book.old_price && (
                            <span className="text-xs text-gray-600 line-through">₹{book.old_price}</span>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          )}
          {activeTab === "tests" && (
            <div className="space-y-6">

              {/* If no mock examination paper is explicitly selected */}
              {!selectedTestOfQuestions ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h1 className="text-xl font-black text-white font-heading">Mock Examination sheet manager</h1>
                      <p className="text-xs text-gray-400 mt-1">Configure timed exam sheets thresholds, allocate negative markers, and construct question banks.</p>
                    </div>
                    <Button 
                      onClick={() => {
                        setTestForm({ id: null, title: "", duration_minutes: "120", total_questions: "150", max_marks: "300", syllabus: "Complete CET/RAS Course Prep" });
                        setShowTestModal(true);
                      }}
                      className="bg-amber-500 hover:bg-amber-600 border-amber-600 text-gray-950 font-black text-xs gap-1 py-1.5 h-auto rounded-xl"
                    >
                      <Plus className="h-4 w-4" /> Create TIMED Test Portfolio
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {testsList.map((test) => (
                      <Card key={test.id} className="bg-gray-900 border-gray-800 flex flex-col justify-between overflow-hidden">
                        <div className="p-4 space-y-2">
                          <h3 className="font-extrabold text-sm text-white">{test.title}</h3>
                          <div className="text-[10px] space-y-1 text-gray-400 font-medium">
                            <p>⏱️ Duration threshold: <strong className="text-gray-300 font-mono">{test.duration_minutes} Mins</strong></p>
                            <p>📝 Marks allocation: <strong className="text-gray-300 font-mono">{test.max_marks} Points</strong></p>
                            <p>🎯 Question sheets count: <span className="text-gray-300 font-mono font-bold">{test.total_questions} Questions</span></p>
                          </div>
                          {test.syllabus && (
                            <p className="text-[10px] text-gray-500 border-t border-gray-800 pt-2 line-clamp-2 leading-relaxed">Syllabus details: {test.syllabus}</p>
                          )}
                        </div>

                        <div className="bg-gray-950/80 px-4 py-2.5 border-t border-gray-800 flex justify-between items-center">
                          <button
                            onClick={() => handleLoadTestQuestions(test)}
                            className="bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold text-[10px] uppercase px-3 py-1.5 rounded-lg border border-gray-700 flex items-center gap-1"
                          >
                            <Plus className="h-3 w-3" /> Insert Question Pool
                          </button>
                          
                          <div className="flex gap-1">
                            <button
                              onClick={() => {
                                setTestForm({
                                  id: test.id,
                                  title: test.title,
                                  duration_minutes: String(test.duration_minutes),
                                  total_questions: String(test.total_questions),
                                  max_marks: String(test.max_marks),
                                  syllabus: test.syllabus || ""
                                });
                                setShowTestModal(true);
                              }}
                              className="p-1 px-1.5 bg-gray-900 border border-gray-800 text-blue-400 hover:text-blue-300 hover:bg-gray-800 rounded-lg"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteTest(test.id)}
                              className="p-1 px-1.5 bg-gray-900 border border-gray-800 text-red-500 hover:text-red-400 hover:bg-gray-800 rounded-lg"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : (
                /* Question Pool additions interface */
                <div className="space-y-6">
                  <div className="flex justify-between items-start border-b border-gray-800 pb-4">
                    <div>
                      <button 
                        onClick={() => setSelectedTestOfQuestions(null)}
                        className="text-xs text-gray-400 hover:text-white font-bold mb-2 block"
                      >
                        ← Back to Test Sheets list
                      </button>
                      <h1 className="text-xl font-black text-white flex items-center gap-1.5">
                        <span>Setup Test Question Panel:</span>
                        <span className="text-amber-500 font-extrabold">{selectedTestOfQuestions.title}</span>
                      </h1>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Add question form block col-1 */}
                    <div className="lg:col-span-1 space-y-4">
                      <Card className="bg-gray-900 border-gray-800 p-4">
                        <h3 className="font-extrabold text-xs uppercase text-gray-400 border-b border-gray-800 pb-2 mb-4">
                          🖋️ Allocate MCQ Details
                        </h3>

                        <form onSubmit={handleAddQuestion} className="space-y-3 text-xs font-semibold">
                          <div>
                            <label className="block text-[10px] text-gray-400 uppercase tracking-wider mb-1">Question description label</label>
                            <textarea 
                              required
                              rows={3}
                              placeholder="e.g., Which of the districts of Rajasthan does not touch International Border with Lahore?"
                              value={questionForm.question_text}
                              onChange={(e) => setQuestionForm(p => ({ ...p, question_text: e.target.value }))}
                              className="w-full bg-gray-950 border border-gray-850 rounded-xl p-2 text-white"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[9px] text-gray-500 uppercase mb-1">Option A</label>
                              <input 
                                type="text"
                                required 
                                value={questionForm.option_a}
                                onChange={(e) => setQuestionForm(p => ({ ...p, option_a: e.target.value }))}
                                className="w-full bg-gray-950 border border-gray-850 p-2 rounded-lg text-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] text-gray-500 uppercase mb-1">Option B</label>
                              <input 
                                type="text"
                                required 
                                value={questionForm.option_b}
                                onChange={(e) => setQuestionForm(p => ({ ...p, option_b: e.target.value }))}
                                className="w-full bg-gray-950 border border-gray-850 p-2 rounded-lg text-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] text-gray-500 uppercase mb-1">Option C</label>
                              <input 
                                type="text"
                                required 
                                value={questionForm.option_c}
                                onChange={(e) => setQuestionForm(p => ({ ...p, option_c: e.target.value }))}
                                className="w-full bg-gray-950 border border-gray-850 p-2 rounded-lg text-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] text-gray-500 uppercase mb-1">Option D</label>
                              <input 
                                type="text"
                                required 
                                value={questionForm.option_d}
                                onChange={(e) => setQuestionForm(p => ({ ...p, option_d: e.target.value }))}
                                className="w-full bg-gray-950 border border-gray-850 p-2 rounded-lg text-white"
                              />
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2 pt-1">
                            <div>
                              <label className="block text-[9px] text-gray-500 uppercase mb-1">Correct Choice</label>
                              <select
                                value={questionForm.correct_option}
                                onChange={(e) => setQuestionForm(p => ({ ...p, correct_option: e.target.value }))}
                                className="w-full bg-gray-950 border border-gray-850 p-2 rounded-lg text-white font-bold"
                              >
                                <option value="A">Choice A</option>
                                <option value="B">Choice B</option>
                                <option value="C">Choice C</option>
                                <option value="D">Choice D</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[9px] text-gray-500 uppercase mb-1">Marks allocation</label>
                              <input 
                                type="number" 
                                value={questionForm.marks}
                                onChange={(e) => setQuestionForm(p => ({ ...p, marks: e.target.value }))}
                                className="w-full bg-gray-950 border border-gray-850 p-2 rounded-lg text-white font-mono"
                              />
                            </div>
                          </div>

                          <Button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-gray-950 font-black tracking-wider text-xs leading-none py-2 mt-3 rounded-xl uppercase">
                            Record question sheet
                          </Button>
                        </form>
                      </Card>
                    </div>

                    {/* Active Question sheet preview list column-2 */}
                    <div className="lg:col-span-2">
                      <Card className="bg-gray-900 border-gray-800 p-4">
                        <h3 className="font-extrabold text-xs uppercase text-gray-400 border-b border-gray-800 pb-3 mb-4">
                          Constructed Examination Question sheet preview ({testQuestions.length} Items)
                        </h3>

                        <div className="space-y-4">
                          {testQuestions.map((q, idx) => (
                            <div key={q.id} className="bg-gray-950 border border-gray-850/80 rounded-xl p-3.5 space-y-2 relative">
                              <button
                                onClick={() => handleDeleteQuestion(q.id)}
                                className="absolute top-3 right-3 text-red-500 hover:text-red-400 p-1 bg-gray-900 hover:bg-gray-850 rounded-lg border border-gray-800"
                                title="Remove question"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>

                              <div className="font-bold text-xs text-white max-w-[90%] leading-relaxed">
                                <span className="text-amber-500 mr-1.5 font-bold">Q{idx + 1}.</span> {q.question_text}
                              </div>

                              <div className="grid grid-cols-2 gap-2 text-[10px] pl-3 text-gray-400 font-medium">
                                <p className={q.correct_option === "A" ? "text-green-400 font-bold" : ""}>A. {q.option_a}</p>
                                <p className={q.correct_option === "B" ? "text-green-400 font-bold" : ""}>B. {q.option_b}</p>
                                <p className={q.correct_option === "C" ? "text-green-400 font-bold" : ""}>C. {q.option_c}</p>
                                <p className={q.correct_option === "D" ? "text-green-400 font-bold" : ""}>D. {q.option_d}</p>
                              </div>

                              <div className="text-[9px] pt-1.5 border-t border-gray-900 text-gray-500 font-mono flex gap-4">
                                <span>Correct selection: <strong className="text-green-500 font-bold">{q.correct_option}</strong></span>
                                <span>Marks: <strong className="text-gray-300 font-bold">{q.marks} Pts</strong></span>
                              </div>
                            </div>
                          ))}

                          {testQuestions.length === 0 && (
                            <p className="text-xs text-gray-500 text-center py-8">Mock question sheets empty. Use the MCQs allocator on left to append tests!</p>
                          )}
                        </div>
                      </Card>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: SUPPORT TICKETS REPLY PROCESSOR */}
          {activeTab === "support" && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-black text-white font-heading">Student helpdesk tickets</h1>
                <p className="text-xs text-gray-400 mt-1">Review query tickets reported by platform students, deploy administrative solutions, and close completed cards.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Tickets grid on left */}
                <div className="lg:col-span-1 border border-gray-850/80 rounded-xl overflow-hidden divide-y divide-gray-800 bg-gray-900/60 shrink-0">
                  <div className="bg-gray-950 p-3 font-black text-[10px] uppercase tracking-wider text-gray-400 border-b border-gray-800/80">
                    Query list inbox ({supportList.length} Tickets)
                  </div>
                  {supportList.length === 0 ? (
                    <div className="p-8 text-center text-xs text-gray-500 font-bold">No active query tickets found.</div>
                  ) : (
                    supportList.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => {
                          setActiveTicket(t);
                          setTicketReply("");
                        }}
                        className={`w-full text-left p-3.5 transition-colors block text-xs space-y-1.5 focus:outline-none ${
                          activeTicket?.id === t.id ? "bg-gray-800/60" : "hover:bg-gray-800/10"
                        }`}
                      >
                        <div className="flex justify-between items-baseline gap-2">
                          <span className="font-extrabold text-white font-mono">{t.id}</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                            t.status === "RESOLVED"
                              ? "bg-green-500/10 text-green-400"
                              : "bg-amber-500/10 text-amber-500"
                          }`}>
                            {t.status}
                          </span>
                        </div>
                        <p className="font-bold text-gray-200 line-clamp-1">{t.subject}</p>
                        <div className="flex justify-between text-[9px] text-gray-500 pt-1 font-mono">
                          <span>By: {t.name}</span>
                          <span>{t.created_at ? new Date(t.created_at).toLocaleDateString() : ""}</span>
                        </div>
                      </button>
                    ))
                  )}
                </div>

                {/* Ticket reply detail view */}
                <div className="lg:col-span-2">
                  <AnimatePresence mode="wait">
                    {activeTicket ? (
                      <motion.div
                        key={activeTicket.id}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-5"
                      >
                        <div className="flex justify-between items-start border-b border-gray-800 pb-3 flex-wrap gap-2">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h2 className="font-black text-sm text-amber-500 font-mono uppercase tracking-tight">{activeTicket.id}</h2>
                              <span className="bg-gray-850 px-2 py-0.5 rounded text-[10px] font-mono text-gray-400">{activeTicket.category}</span>
                            </div>
                            <h3 className="font-extrabold text-sm text-white mt-1">{activeTicket.subject}</h3>
                          </div>
                          
                          {activeTicket.status !== "RESOLVED" && (
                            <button
                              onClick={() => handleCloseTicket(activeTicket.id)}
                              className="bg-green-950/40 hover:bg-green-900/60 text-green-400 border border-green-900 ml-auto text-[10px] font-extrabold px-3 py-1.5 rounded-lg uppercase tracking-wide transition-colors"
                            >
                              Resolve & Close Ticket
                            </button>
                          )}
                        </div>

                        {/* Customer message container */}
                        <div className="space-y-4">
                          <div className="bg-gray-950/80 border border-gray-850/60 p-4 rounded-xl relative">
                            <span className="text-[9px] font-mono font-black text-gray-500 absolute top-2 right-3 uppercase">STUDENT MESSAGE ORIGINAL</span>
                            <div className="text-xs text-gray-200 leading-relaxed font-medium whitespace-pre-wrap mt-2">{activeTicket.message}</div>
                            <div className="flex gap-4 text-[9px] text-gray-500 mt-3 font-mono border-t border-gray-900 pt-2.5">
                              <span>Reporter: <strong className="text-gray-300 font-extrabold">{activeTicket.name}</strong></span>
                              <span>Mobile: <strong className="text-gray-300 font-extrabold">{activeTicket.phone}</strong></span>
                              <span>Mail: <strong className="text-gray-300 font-extrabold">{activeTicket.email || "N/A"}</strong></span>
                            </div>
                          </div>

                          {/* Response replies */}
                          {activeTicket.status !== "RESOLVED" ? (
                            <form onSubmit={handleReplyTicket} className="space-y-3">
                              <label className="block text-[11px] font-black uppercase tracking-wider text-gray-400">Deploy Helpdesk reply response</label>
                              <textarea
                                required
                                rows={4}
                                placeholder="Type support response or solutions text..."
                                value={ticketReply}
                                onChange={(e) => setTicketReply(e.target.value)}
                                className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-amber-500"
                              />
                              <Button type="submit" className="bg-amber-500 hover:bg-amber-600 border-amber-600 text-gray-950 font-black text-xs gap-1 py-2 px-5 h-auto rounded-xl">
                                <Reply className="h-4 w-4" /> Send administrative reply
                              </Button>
                            </form>
                          ) : (
                            <div className="bg-green-500/5 border border-green-500/10 p-3.5 rounded-xl text-xs text-green-400 leading-relaxed font-bold flex items-center gap-2">
                              <CheckCircle2 className="h-5 w-5 shrink-0" />
                              <span>This customer query ticket has been resolved. No further replies can be cataloged.</span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ) : (
                      <div className="bg-gray-900 border border-gray-800/60 p-12 text-center text-xs text-gray-500 font-bold rounded-xl flex items-center justify-center h-full">
                        💡 Please select an inbox ticket from the left panel to inspect details and respond.
                      </div>
                    )}
                  </AnimatePresence>

        {/* MODAL: ORDER VERIFICATION */}
        <AnimatePresence>
          {showApprovalModal && selectedOrderForVerification && (
            <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               className="fixed inset-0 z-[100] bg-gray-950/90 backdrop-blur-sm flex items-center justify-center p-6"
            >
              <motion.div 
                initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-4"
                onClick={e => e.stopPropagation()}
              >
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-lg font-black text-white">
                    {selectedOrderForVerification.actionStatus === 'COMPLETED' ? 'Approve' : 'Reject'} Order
                  </h2>
                  <button onClick={() => setShowApprovalModal(false)} className="text-gray-500 hover:text-white"><X className="h-5 w-5" /></button>
                </div>

                <div className="bg-gray-950 p-4 border border-gray-800 rounded-xl space-y-2">
                   <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-gray-500">
                      <span>Order ID:</span>
                      <span className="text-white">{selectedOrderForVerification.id}</span>
                   </div>
                   <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-gray-500">
                      <span>Student:</span>
                      <span className="text-white">{selectedOrderForVerification.user_name}</span>
                   </div>
                   <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-gray-500">
                      <span>Item:</span>
                      <span className="text-white">{selectedOrderForVerification.item_name}</span>
                   </div>
                   <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-gray-500">
                      <span>Amount:</span>
                      <span className="text-amber-500">₹{selectedOrderForVerification.total_amount}</span>
                   </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-500">Internal Remarks / Reason</label>
                  <textarea 
                    value={verificationRemarks}
                    onChange={(e) => setVerificationRemarks(e.target.value)}
                    placeholder={selectedOrderForVerification.actionStatus === 'COMPLETED' ? "Payment verified, course activated." : "Invalid screenshot or transaction ID."}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-white min-h-[100px] focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                  <p className="text-[9px] text-gray-600 font-bold italic">Student will receive an automated notification.</p>
                </div>

                <div className="flex gap-3 pt-2">
                   <Button 
                    onClick={() => setShowApprovalModal(false)}
                    variant="outline" className="flex-1 border-gray-800 text-gray-400 font-black text-xs uppercase hover:bg-gray-800"
                   >
                     Cancel
                   </Button>
                   <Button 
                    onClick={handleVerifyOrder}
                    className={cn(
                      "flex-1 font-black text-xs uppercase text-gray-900 border-none",
                      selectedOrderForVerification.actionStatus === 'COMPLETED' ? "bg-green-500 hover:bg-green-600" : "bg-red-500 hover:bg-red-600"
                    )}
                   >
                     Confirm {selectedOrderForVerification.actionStatus === 'COMPLETED' ? 'Approval' : 'Rejection'}
                   </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MODAL: BOOK FORM */}
        <AnimatePresence>
           {showBookModal && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] bg-gray-950/90 backdrop-blur-sm flex items-center justify-center p-6"
              >
                 <motion.div 
                   initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                   className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-5"
                   onClick={e => e.stopPropagation()}
                 >
                    <div className="flex justify-between items-center">
                       <h2 className="text-xl font-black text-white font-heading">{bookForm.id ? 'Edit Book' : 'Add New Book'}</h2>
                       <button onClick={() => setShowBookModal(false)} className="text-gray-500 hover:text-white transition-colors"><X className="h-5 w-5" /></button>
                    </div>

                    <form onSubmit={handleSaveBook} className="grid grid-cols-2 gap-4">
                       <div className="col-span-2 space-y-1.5">
                          <label className="text-[10px] font-black uppercase text-gray-500">Book Title</label>
                          <input 
                             type="text" required
                             value={bookForm.title}
                             onChange={e => setBookForm({...bookForm, title: e.target.value})}
                             className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-sm text-white"
                             placeholder="e.g., Rajasthan History & Culture"
                          />
                       </div>
                       <div className="col-span-2 space-y-1.5">
                          <label className="text-[10px] font-black uppercase text-gray-500">Short Description</label>
                          <textarea 
                             required
                             value={bookForm.description}
                             onChange={e => setBookForm({...bookForm, description: e.target.value})}
                             className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-sm text-white min-h-[80px]"
                             placeholder="Summary of the book content..."
                          />
                       </div>
                       <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase text-gray-500">Selling Price (₹)</label>
                          <input 
                             type="number" required
                             value={bookForm.price}
                             onChange={e => setBookForm({...bookForm, price: e.target.value})}
                             className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-sm text-white font-mono"
                             placeholder="999"
                          />
                       </div>
                       <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase text-gray-500">Old Price (₹)</label>
                          <input 
                             type="number"
                             value={bookForm.old_price}
                             onChange={e => setBookForm({...bookForm, old_price: e.target.value})}
                             className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-sm text-white font-mono"
                             placeholder="1999"
                          />
                       </div>
                       <div className="col-span-2 space-y-1.5">
                          <label className="text-[10px] font-black uppercase text-gray-500">Cover Image URL</label>
                          <input 
                             type="text"
                             value={bookForm.thumbnail_url}
                             onChange={e => setBookForm({...bookForm, thumbnail_url: e.target.value})}
                             className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-sm text-white"
                             placeholder="https://..."
                          />
                       </div>
                       <div className="col-span-2 flex gap-3 pt-2">
                          <Button 
                            type="button" onClick={() => setShowBookModal(false)}
                            className="flex-1 bg-gray-800 text-white font-black text-xs h-11 uppercase hover:bg-gray-700"
                          >
                             Cancel
                          </Button>
                          <Button 
                            type="submit"
                            className="flex-1 bg-amber-500 text-gray-950 font-black text-xs h-11 uppercase hover:bg-amber-600 border-none"
                          >
                             {bookForm.id ? 'Update Catalog' : 'Publish Book'}
                          </Button>
                       </div>
                    </form>
                 </motion.div>
              </motion.div>
           )}
        </AnimatePresence>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: BROADCASTER ALERTS */}
          {activeTab === "notifications" && (
            <div className="max-w-xl space-y-5">
              <div>
                <h1 className="text-xl font-black text-white font-heading">Broadcast announcements</h1>
                <p className="text-xs text-gray-400 mt-1">Schedules notification parameters that display instantly in student alerts panel.</p>
              </div>

              {notifSuccess && (
                <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-4 rounded-xl text-xs font-bold leading-relaxed flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{notifSuccess}</span>
                </div>
              )}

              <Card className="bg-gray-900 border-gray-800 p-5">
                <form onSubmit={handleSendNotification} className="space-y-4 text-xs font-semibold">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-gray-400 mb-1.5">Announcement Title Summary</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g., Free RAS Mock Test 1 is now Active"
                      value={notifHeader}
                      onChange={(e) => setNotifHeader(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 placeholder-gray-750 focus:outline-none focus:ring-1 focus:ring-amber-500 text-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-gray-400 mb-1.5">Details and Links description</label>
                    <textarea 
                      required
                      rows={5}
                      placeholder="Type details that will open corresponding views..."
                      value={notifBody}
                      onChange={(e) => setNotifBody(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 placeholder-gray-750 focus:outline-none focus:ring-1 focus:ring-amber-500 text-white leading-relaxed"
                    />
                  </div>
                  <Button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 border-amber-600 text-gray-950 font-black h-11 rounded-xl text-xs uppercase tracking-wide">
                    Broadcasting Alerts Now
                  </Button>
                </form>
              </Card>
            </div>
          )}

          {/* TAB 7: APP SETTINGS */}
          {activeTab === "settings" && (
            <div className="max-w-xl space-y-5">
              <div>
                <h1 className="text-xl font-black text-white font-heading">Application Variables setup</h1>
                <p className="text-xs text-gray-400 mt-1">Define platform settings stored in relational configurations to replace hardcoded values.</p>
              </div>

              <Card className="bg-gray-900 border-gray-800 p-5 divide-y divide-gray-850/60 space-y-4">
                {/* 1. App Name */}
                <div className="space-y-2 pt-2 first:pt-0">
                  <label className="block text-[10px] font-black uppercase text-gray-400 tracking-wider">LMS Platform Name</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={appName}
                      onChange={(e) => setAppName(e.target.value)}
                      className="flex-1 bg-gray-950 border border-gray-800 p-2 text-xs rounded-lg text-white"
                    />
                    <button 
                      onClick={() => handleSaveSetting("app_name", appName)}
                      className="bg-amber-500 hover:bg-amber-600 text-gray-950 text-xs font-bold px-3 py-1.5 rounded-lg"
                    >
                      Save
                    </button>
                  </div>
                </div>

                {/* 2. App Logo */}
                <div className="space-y-2 pt-4">
                  <label className="block text-[10px] font-black uppercase text-gray-400 tracking-wider">Interface Icon Logo Symbol</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={appLogo}
                      onChange={(e) => setAppLogo(e.target.value)}
                      className="flex-1 bg-gray-950 border border-gray-800 p-2 text-xs rounded-lg text-white font-mono"
                    />
                    <button 
                      onClick={() => handleSaveSetting("app_logo", appLogo)}
                      className="bg-amber-500 hover:bg-amber-600 text-gray-950 text-xs font-bold px-3 py-1.5 rounded-lg"
                    >
                      Save
                    </button>
                  </div>
                </div>

                {/* 3. Referral points */}
                <div className="space-y-2 pt-4">
                  <label className="block text-[10px] font-black uppercase text-gray-400 tracking-wider">Referral reward point bonus (INR)</label>
                  <div className="flex gap-2">
                    <input 
                      type="number" 
                      value={referralBonus}
                      onChange={(e) => setReferralBonus(e.target.value)}
                      className="flex-1 bg-gray-950 border border-gray-800 p-2 text-xs rounded-lg text-white font-mono"
                    />
                    <button 
                      onClick={() => handleSaveSetting("referral_bonus", referralBonus)}
                      className="bg-amber-500 hover:bg-amber-600 text-gray-950 text-xs font-bold px-3 py-1.5 rounded-lg"
                    >
                      Save
                    </button>
                  </div>
                </div>

                {/* 4. Display theme default */}
                <div className="space-y-2 pt-4 border-none">
                  <label className="block text-[10px] font-black uppercase text-gray-400 tracking-wider">Default Platform colors UI theme</label>
                  <select 
                    value={appTheme}
                    onChange={(e) => {
                      setAppTheme(e.target.value);
                      handleSaveSetting("app_theme", e.target.value);
                    }}
                    className="w-full bg-gray-950 border border-gray-800 p-2 text-xs rounded-lg text-white font-bold"
                  >
                    <option value="Light">Royal Gold (Standard Light)</option>
                    <option value="Dark">Cosmic Slate (Dark Mode)</option>
                  </select>
                </div>
              </Card>
            </div>
          )}
        </main>
      </div>

      {/* MODALS */}
      
      {/* 1. LMS COURSE METRICS FORM MODAL */}
      {showCourseModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="bg-gray-900 border-gray-800 w-full max-w-md p-5 space-y-4">
            <h3 className="font-black text-sm text-white border-b border-gray-805 pb-2">
              {courseForm.id ? "Edit Course Portfolio Details" : "Create New LMS Course Batch"}
            </h3>

            <form onSubmit={courseForm.id ? handleCourseSave : handleCourseSave} className="space-y-3 text-xs font-semibold">
              <div>
                <label className="block text-[10px] text-gray-400 uppercase tracking-wide mb-1">Batch Course Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., RAS Foundation Course 2026"
                  value={courseForm.title}
                  onChange={(e) => setCourseForm(p => ({ ...p, title: e.target.value }))}
                  className="w-full bg-gray-950 border border-gray-500 rounded-lg p-2 text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-400 uppercase tracking-wide mb-1">Details description</label>
                <textarea 
                  required
                  placeholder="Comprehensive batch description..."
                  value={courseForm.description}
                  onChange={(e) => setCourseForm(p => ({ ...p, description: e.target.value }))}
                  className="w-full bg-gray-950 border border-gray-500 rounded-lg p-2 text-white font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-gray-400 uppercase tracking-wide mb-1">Selling Price (INR)</label>
                  <input 
                    type="number" 
                    required
                    value={courseForm.price}
                    onChange={(e) => setCourseForm(p => ({ ...p, price: e.target.value }))}
                    className="w-full bg-gray-950 border border-gray-500 rounded-lg p-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 uppercase tracking-wide mb-1">Strike price</label>
                  <input 
                    type="number" 
                    required
                    value={courseForm.old_price}
                    onChange={(e) => setCourseForm(p => ({ ...p, old_price: e.target.value }))}
                    className="w-full bg-gray-950 border border-gray-500 rounded-lg p-2 text-white font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] text-gray-400 uppercase tracking-wide mb-1">Category tag</label>
                <input 
                  type="text" 
                  value={courseForm.category}
                  onChange={(e) => setCourseForm(p => ({ ...p, category: e.target.value }))}
                  className="w-full bg-gray-950 border border-gray-500 rounded-lg p-2 text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 uppercase tracking-wide mb-1">Benefits (Learn details)</label>
                <textarea 
                  rows={2}
                  placeholder="What students learn..."
                  value={courseForm.benefits}
                  onChange={(e) => setCourseForm(p => ({ ...p, benefits: e.target.value }))}
                  className="w-full bg-gray-950 border border-gray-500 rounded-lg p-2 text-white font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 uppercase tracking-wide mb-1">Requirements (JSON or Text)</label>
                <textarea 
                  rows={2}
                  placeholder="Eligibility criteria..."
                  value={courseForm.requirements}
                  onChange={(e) => setCourseForm(p => ({ ...p, requirements: e.target.value }))}
                  className="w-full bg-gray-950 border border-gray-500 rounded-lg p-2 text-white font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 uppercase tracking-wide mb-1">Faculty Experts</label>
                <input 
                  type="text" 
                  placeholder="Name of instructors..."
                  value={courseForm.faculty}
                  onChange={(e) => setCourseForm(p => ({ ...p, faculty: e.target.value }))}
                  className="w-full bg-gray-950 border border-gray-500 rounded-lg p-2 text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 uppercase tracking-wide mb-1">Key Features (JSON List)</label>
                <input 
                  type="text" 
                  placeholder='["Free Notes", "Demo Lec"]'
                  value={courseForm.features}
                  onChange={(e) => setCourseForm(p => ({ ...p, features: e.target.value }))}
                  className="w-full bg-gray-950 border border-gray-500 rounded-lg p-2 text-white font-mono"
                />
              </div>

              <div className="flex gap-2 justify-end pt-3">
                <Button type="button" variant="ghost" onClick={() => setShowCourseModal(false)}>Cancel</Button>
                <Button type="submit" className="bg-amber-500 hover:bg-amber-600 text-gray-950 font-black">Save Changes</Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* 2. TIMED TEST DETAILED SHEET FORM MODAL */}
      {showTestModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="bg-gray-900 border-gray-800 w-full max-w-md p-5 space-y-4">
            <h3 className="font-black text-sm text-white border-b border-gray-850 pb-2">
              {testForm.id ? "Edit Mock Test Parameters" : "Create TIMED Practice Mock Test"}
            </h3>

            <form onSubmit={handleTestSave} className="space-y-3 text-xs font-semibold">
              <div>
                <label className="block text-[10px] text-gray-400 uppercase tracking-wide mb-1">Examination Paper Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., CET practice set test paper 1"
                  value={testForm.title}
                  onChange={(e) => setTestForm(p => ({ ...p, title: e.target.value }))}
                  className="w-full bg-gray-950 border border-gray-550 rounded-lg p-2 text-white"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] text-gray-400 uppercase tracking-wide mb-1">Duration (min)</label>
                  <input 
                    type="number" 
                    required
                    value={testForm.duration_minutes}
                    onChange={(e) => setTestForm(p => ({ ...p, duration_minutes: e.target.value }))}
                    className="w-full bg-gray-950 border border-gray-550 rounded-lg p-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 uppercase tracking-wide mb-1">Questions count</label>
                  <input 
                    type="number" 
                    required
                    value={testForm.total_questions}
                    onChange={(e) => setTestForm(p => ({ ...p, total_questions: e.target.value }))}
                    className="w-full bg-gray-950 border border-gray-550 rounded-lg p-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 uppercase tracking-wide mb-1">Max marks</label>
                  <input 
                    type="number" 
                    required
                    value={testForm.max_marks}
                    onChange={(e) => setTestForm(p => ({ ...p, max_marks: e.target.value }))}
                    className="w-full bg-gray-950 border border-gray-550 rounded-lg p-2 text-white font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] text-gray-400 uppercase tracking-wide mb-1">Syllabus overview</label>
                <input 
                  type="text" 
                  value={testForm.syllabus}
                  onChange={(e) => setTestForm(p => ({ ...p, syllabus: e.target.value }))}
                  className="w-full bg-gray-950 border border-gray-550 rounded-lg p-2 text-white"
                />
              </div>

              <div className="flex gap-2 justify-end pt-3">
                <Button type="button" variant="ghost" onClick={() => setShowTestModal(false)}>Cancel</Button>
                <Button type="submit" className="bg-amber-500 hover:bg-amber-600 text-gray-950 font-black">Record Test</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
       {/* MODAL: RECEIPT VIEW */}
       <AnimatePresence>
          {showReceiptImage && (
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="fixed inset-0 z-[100] bg-gray-950/90 backdrop-blur-sm flex items-center justify-center p-6"
               onClick={() => setShowReceiptImage(null)}
             >
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-gray-900 border border-gray-800 rounded-2xl p-2 w-full max-w-2xl relative"
                  onClick={e => e.stopPropagation()}
                >
                   <button 
                     onClick={() => setShowReceiptImage(null)}
                     className="absolute -top-12 right-0 p-2 text-white hover:bg-white/10 rounded-full"
                   >
                     <X className="h-6 w-6" />
                   </button>
                   <img src={showReceiptImage} alt="Payment Receipt" className="w-full h-auto rounded-xl shadow-2xl" />
                   <div className="p-4 text-center">
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Manual Payment Verification Document</p>
                   </div>
                </motion.div>
             </motion.div>
          )}
       </AnimatePresence>

       {/* MODAL: STUDENT PROFILE */}
       <AnimatePresence>
          {selectedStudentProfile && (
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="fixed inset-0 z-[100] bg-gray-950/90 backdrop-blur-sm flex items-center justify-center p-6"
               onClick={() => setSelectedStudentProfile(null)}
             >
                <motion.div 
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl"
                  onClick={e => e.stopPropagation()}
                >
                   <div className="h-24 bg-gradient-to-r from-amber-600 to-amber-900 relative">
                      <button 
                        onClick={() => setSelectedStudentProfile(null)}
                        className="absolute top-4 right-4 p-1.5 bg-black/20 hover:bg-black/40 text-white rounded-lg"
                      >
                        <X className="h-4 w-4" />
                      </button>
                   </div>
                   <div className="px-6 pb-6 relative">
                      <div className="flex justify-between items-end -mt-10 mb-6">
                         <div className="h-20 w-20 rounded-2xl bg-gray-900 border-4 border-gray-900 flex items-center justify-center text-3xl shadow-xl">
                            {selectedStudentProfile.name?.charAt(0) || "U"}
                         </div>
                         <div className="flex gap-2">
                            <span className="px-2 py-1 bg-amber-500/10 text-amber-500 text-[10px] font-black uppercase rounded border border-amber-500/20">
                               {selectedStudentProfile.role}
                            </span>
                         </div>
                      </div>
                      
                      <div className="space-y-4">
                         <div>
                            <h2 className="text-xl font-black text-white">{selectedStudentProfile.name || "Aspirant"}</h2>
                            <p className="text-xs text-gray-500 font-medium">{selectedStudentProfile.phone} • {selectedStudentProfile.email || 'No email'}</p>
                         </div>

                         <div className="grid grid-cols-2 gap-4">
                            <div className="bg-gray-950 border border-gray-800 p-3 rounded-xl">
                               <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">Referral Code</p>
                               <p className="text-sm font-black text-amber-500 font-mono uppercase">{selectedStudentProfile.referral_code || 'N/A'}</p>
                            </div>
                            <div className="bg-gray-950 border border-gray-800 p-3 rounded-xl">
                               <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">Join Date</p>
                               <p className="text-sm font-black text-white font-mono">{new Date(selectedStudentProfile.created_at).toLocaleDateString()}</p>
                            </div>
                         </div>

                         <div>
                            <p className="text-[10px] text-gray-400 uppercase font-black mb-3 tracking-widest border-b border-gray-800 pb-2">Batch Enrollments</p>
                            <div className="space-y-2 max-h-40 overflow-y-auto">
                               {selectedStudentEnrollments.length > 0 ? (
                                  selectedStudentEnrollments.map((en: any) => (
                                     <div key={en.id} className="p-3 bg-gray-800/40 rounded-lg flex justify-between items-center border border-gray-700/50">
                                        <div>
                                           <p className="text-xs font-bold text-white">{en.course_title || 'Enrolled Course'}</p>
                                           <p className="text-[9px] text-gray-500 font-medium uppercase mt-0.5">PURCHASE DATE: {new Date(en.created_at).toLocaleDateString()}</p>
                                        </div>
                                        <span className="h-5 w-5 rounded-full bg-green-500/10 text-green-400 flex items-center justify-center">
                                           <CheckCircle2 className="h-3 w-3" />
                                        </span>
                                     </div>
                                  ))
                               ) : (
                                  <p className="text-xs text-gray-600 italic py-4 text-center">No active batch enrollments found.</p>
                               )}
                            </div>
                         </div>

                         <div className="pt-4 flex gap-3">
                            <Button className="flex-1 bg-white text-gray-950 font-black text-xs h-9 uppercase">Reset Password</Button>
                            <Button variant="outline" className="flex-1 border-red-900/50 text-red-500 font-black text-xs h-9 uppercase hover:bg-red-500 hover:text-white">Restrict Account</Button>
                         </div>
                      </div>
                   </div>
                </motion.div>
             </motion.div>
          )}
       </AnimatePresence>
    </div>
  );
}
