export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "STUDENT" | "ADMIN";
  createdAt: string;
  enrolledCourses?: number[];
}

export interface CourseRecord {
  id: number;
  title: string;
  instructor: string;
  instructorId: string;
  description: string;
  thumbnailUrl: string;
  price: number;
  oldPrice?: number;
  category: string;
  rating?: number;
  enrolledCount?: number;
  createdAt: string;
}

export interface CourseLesson {
  id: string;
  courseId: number;
  title: string;
  duration: string;
  videoUrl: string;
  orderIndex: number;
}

export interface CourseNote {
  id: string;
  courseId: number;
  title: string;
  pdfUrl: string;
  fileSize: string;
}

export interface Order {
  id: string;
  userId: string;
  totalAmount: number;
  status: "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";
  createdAt: string;
}

export interface Payment {
  id: string;
  orderId: string;
  transactionId: string;
  paymentMethod: string;
  amount: number;
  status: "INITIATED" | "SUCCESS" | "FAILED";
  paidAt: string;
}

export interface NotificationRecord {
  id: number;
  userId?: string;
  type: "All" | "Video" | "Test" | "Live" | "News";
  title: string;
  desc: string;
  time: string;
  read: boolean;
  createdAt: string;
}

export interface PostRecord {
  id: string;
  userId: string;
  authorName: string;
  authorRole: "Student" | "Teacher";
  isOfficial?: boolean;
  avatarText: string;
  title: string;
  content: string;
  tag: "GENERAL" | "DOUBT" | "EXAM UPDATE" | "CURRENT AFFAIRS";
  likesCount: number;
  commentsCount: number;
  createdAt: string;
}

export interface CommentRecord {
  id: string;
  postId: string;
  userId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface LikeRecord {
  id: string;
  postId: string;
  userId: string;
  createdAt: string;
}

export interface TestRecord {
  id: number;
  title: string;
  durationMinutes: number;
  totalQuestions: number;
  maxMarks: number;
  syllabus: string;
  createdAt: string;
}

export interface TestQuestion {
  id: string;
  testId: number;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: "A" | "B" | "C" | "D";
  marks: number;
  orderIndex: number;
}

export interface TestResult {
  id: string;
  testId: number;
  userId: string;
  score: number;
  rank: number;
  totalParticipants: number;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  percentile: number;
  timeTakenSecs: number;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  category: string;
  subject: string;
  message: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  createdAt: string;
}

export interface DownloadRecord {
  id: string;
  userId: string;
  resourceId: string;
  resourceType: "PDF" | "VIDEO";
  title: string;
  fileUrl: string;
  fileSize: string;
  downloadedAt: string;
}

export interface BookmarkRecord {
  id: string;
  userId: string;
  itemType: "COURSE" | "TEST" | "POST";
  itemId: string;
  title: string;
  bookmarkedAt: string;
}
