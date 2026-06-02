-- ============================================================================
-- STUDY247 RELATION DATABASE SCHEMA (MariaDB / MySQL Compatible)
-- Database Name: study247
-- Generated At: 2026-06-02T03:59:00Z
-- ============================================================================

CREATE DATABASE IF NOT EXISTS study247;
USE study247;

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(20) UNIQUE NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'STUDENT',
  password_hash VARCHAR(255) NULL,
  referral_code VARCHAR(50) UNIQUE DEFAULT NULL,
  referred_by VARCHAR(255) DEFAULT NULL,
  language VARCHAR(50) NOT NULL DEFAULT 'English',
  theme VARCHAR(50) NOT NULL DEFAULT 'Light',
  notifications_enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_phone (phone),
  INDEX idx_user_ref_code (referral_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. OTP VERIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS otp_verifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  phone VARCHAR(20) NOT NULL,
  otp VARCHAR(10) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  is_verified BOOLEAN DEFAULT FALSE,
  INDEX idx_otp_phone (phone),
  INDEX idx_otp_lookup (phone, otp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. SESSIONS TABLE
CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  token TEXT NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_session_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3b. REFERRALS TABLE
CREATE TABLE IF NOT EXISTS referrals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  referrer_id VARCHAR(255) NOT NULL,
  referred_user_id VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (referrer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (referred_user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_referral (referred_user_id),
  INDEX idx_referrer (referrer_id),
  INDEX idx_referred (referred_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3c. REFERRAL REWARDS TABLE
CREATE TABLE IF NOT EXISTS referral_rewards (
  id INT AUTO_INCREMENT PRIMARY KEY,
  referral_id INT NOT NULL,
  reward_amount DECIMAL(10, 2) NOT NULL DEFAULT 100.00,
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING', -- PENDING, COMPLETED, EXPIRED
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (referral_id) REFERENCES referrals(id) ON DELETE CASCADE,
  INDEX idx_reward_referral (referral_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. COURSES TABLE
CREATE TABLE IF NOT EXISTS courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  instructor VARCHAR(255) NOT NULL,
  instructor_id VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  features TEXT,
  requirements TEXT,
  benefits TEXT,
  faculty TEXT,
  duration VARCHAR(100),
  thumbnail_url TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  old_price DECIMAL(10, 2),
  category VARCHAR(100) NOT NULL,
  rating DECIMAL(3, 2) DEFAULT 4.5,
  enrolled_count INT DEFAULT 0,
  is_enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_course_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. COURSE SUBJECTS TABLE
CREATE TABLE IF NOT EXISTS course_subjects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  order_index INT NOT NULL DEFAULT 0,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  INDEX idx_subject_course (course_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. COURSE CHAPTERS TABLE
CREATE TABLE IF NOT EXISTS course_chapters (
  id INT AUTO_INCREMENT PRIMARY KEY,
  subject_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  order_index INT NOT NULL DEFAULT 0,
  FOREIGN KEY (subject_id) REFERENCES course_subjects(id) ON DELETE CASCADE,
  INDEX idx_chapter_subject (subject_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. COURSE LESSONS TABLE
CREATE TABLE IF NOT EXISTS course_lessons (
  id VARCHAR(255) PRIMARY KEY,
  course_id INT NOT NULL,
  subject_id INT,
  chapter_id INT,
  title VARCHAR(255) NOT NULL,
  duration VARCHAR(50) NOT NULL,
  video_url TEXT NOT NULL,
  order_index INT NOT NULL DEFAULT 0,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES course_subjects(id) ON DELETE SET NULL,
  FOREIGN KEY (chapter_id) REFERENCES course_chapters(id) ON DELETE SET NULL,
  INDEX idx_lesson_course (course_id),
  INDEX idx_lesson_chapter (chapter_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. COURSE NOTES TABLE
CREATE TABLE IF NOT EXISTS course_notes (
  id VARCHAR(255) PRIMARY KEY,
  course_id INT NOT NULL,
  subject_id INT,
  chapter_id INT,
  title VARCHAR(255) NOT NULL,
  pdf_url TEXT NOT NULL,
  file_size VARCHAR(50) NOT NULL DEFAULT '0MB',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES course_subjects(id) ON DELETE SET NULL,
  FOREIGN KEY (chapter_id) REFERENCES course_chapters(id) ON DELETE SET NULL,
  INDEX idx_note_course (course_id),
  INDEX idx_note_chapter (chapter_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 9. ENROLLMENTS TABLE (USERS TO COURSES RELATION)
CREATE TABLE IF NOT EXISTS enrollments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  course_id INT NOT NULL,
  enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  UNIQUE KEY unique_enrollment (user_id, course_id),
  INDEX idx_enroll_user (user_id),
  INDEX idx_enroll_course (course_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 10. ORDERS TABLE
CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  order_type VARCHAR(50) NOT NULL DEFAULT 'COURSE', -- COURSE, BOOK
  item_id INT NOT NULL, -- courses.id or books.id
  total_amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'PENDING', -- PENDING, COMPLETED, REJECTED
  transaction_ref VARCHAR(255),
  receipt_img TEXT,
  admin_remarks TEXT,
  handled_by VARCHAR(255), -- admin user id
  payment_method VARCHAR(100) DEFAULT 'MANUAL',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_order_user (user_id),
  INDEX idx_order_status (status),
  INDEX idx_order_type (order_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 11. PAYMENTS TABLE
CREATE TABLE IF NOT EXISTS payments (
  id VARCHAR(255) PRIMARY KEY,
  order_id VARCHAR(255) NOT NULL,
  transaction_id VARCHAR(255) UNIQUE NOT NULL,
  payment_method VARCHAR(100) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'INITIATED', -- INITIATED, SUCCESS, FAILED
  paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  INDEX idx_payment_order (order_id),
  INDEX idx_payment_tx (transaction_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 12. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(255), -- NULL refers to a system-wide global notification
  type VARCHAR(50) NOT NULL DEFAULT 'All', -- All, Video, Test, Live, News
  category VARCHAR(50) NOT NULL DEFAULT 'General', -- New Video, New PDF, New Test, New Course, Community Post, General Notice, Support Reply
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  target_type VARCHAR(50), -- video, pdf, test, course, post, ticket
  target_id VARCHAR(255),
  time_label VARCHAR(100),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notif_user (user_id),
  INDEX idx_notif_type (type),
  INDEX idx_notif_cat (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 13. POSTS TABLE (COMMUNITY CONTENT)
CREATE TABLE IF NOT EXISTS posts (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  author_name VARCHAR(255) NOT NULL,
  author_role VARCHAR(50) NOT NULL DEFAULT 'Student', -- Student, Teacher, Official
  is_official BOOLEAN DEFAULT FALSE,
  avatar_text VARCHAR(10) NOT NULL DEFAULT 'ST',
  title VARCHAR(255),
  content TEXT NOT NULL,
  tag VARCHAR(100) NOT NULL DEFAULT 'GENERAL', -- GENERAL, DOUBT, EXAM UPDATE, CURRENT AFFAIRS
  likes_count INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_post_user (user_id),
  INDEX idx_post_tag (tag)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 14. COMMENTS TABLE
CREATE TABLE IF NOT EXISTS comments (
  id VARCHAR(255) PRIMARY KEY,
  post_id VARCHAR(255) NOT NULL,
  user_id VARCHAR(255) NOT NULL,
  author_name VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_comment_post (post_id),
  INDEX idx_comment_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 15. LIKES TABLE
CREATE TABLE IF NOT EXISTS likes (
  id VARCHAR(255) PRIMARY KEY,
  post_id VARCHAR(255) NOT NULL,
  user_id VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_post_user_like (post_id, user_id),
  INDEX idx_like_post (post_id),
  INDEX idx_like_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 16. TESTS TABLE (TEST SERIES)
CREATE TABLE IF NOT EXISTS tests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  duration_minutes INT NOT NULL DEFAULT 60,
  total_questions INT NOT NULL DEFAULT 100,
  max_marks INT NOT NULL DEFAULT 100,
  syllabus TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 17. TEST QUESTIONS TABLE
CREATE TABLE IF NOT EXISTS test_questions (
  id VARCHAR(255) PRIMARY KEY,
  test_id INT NOT NULL,
  question_text TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_option CHAR(1) NOT NULL, -- A, B, C, D
  marks INT NOT NULL DEFAULT 1,
  order_index INT NOT NULL DEFAULT 0,
  FOREIGN KEY (test_id) REFERENCES tests(id) ON DELETE CASCADE,
  INDEX idx_question_test (test_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 18. TEST ATTEMPTS TABLE (USER TEST SESSION TRACE)
CREATE TABLE IF NOT EXISTS test_attempts (
  id VARCHAR(255) PRIMARY KEY,
  test_id INT NOT NULL,
  user_id VARCHAR(255) NOT NULL,
  answers_json LONGTEXT, -- Stores user selected answers mapped by question ID
  score DECIMAL(5, 2) DEFAULT 0.0,
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ended_at TIMESTAMP NULL DEFAULT NULL,
  FOREIGN KEY (test_id) REFERENCES tests(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_attempt_test (test_id),
  INDEX idx_attempt_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 19. TEST RESULTS TABLE
CREATE TABLE IF NOT EXISTS test_results (
  id VARCHAR(255) PRIMARY KEY,
  test_id INT NOT NULL,
  user_id VARCHAR(255) NOT NULL,
  test_attempt_id VARCHAR(255),
  score DECIMAL(5, 2) NOT NULL DEFAULT 0.0,
  rank_position INT NOT NULL DEFAULT 1,
  total_participants INT NOT NULL DEFAULT 1,
  correct_count INT NOT NULL DEFAULT 0,
  incorrect_count INT NOT NULL DEFAULT 0,
  skipped_count INT NOT NULL DEFAULT 0,
  percentile DECIMAL(5, 2) NOT NULL DEFAULT 100.0,
  time_taken_secs INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (test_id) REFERENCES tests(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (test_attempt_id) REFERENCES test_attempts(id) ON DELETE SET NULL,
  INDEX idx_result_test (test_id),
  INDEX idx_result_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 20. BOOKMARKS TABLE
CREATE TABLE IF NOT EXISTS bookmarks (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  item_type VARCHAR(50) NOT NULL, -- COURSE, TEST, POST
  item_id VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  bookmarked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_bookmark (user_id, item_type, item_id),
  INDEX idx_bookmark_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 21. DOWNLOADS TABLE (OFFLINE RESOURCE LOGS)
CREATE TABLE IF NOT EXISTS downloads (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  resource_id VARCHAR(255) NOT NULL,
  resource_type VARCHAR(50) NOT NULL, -- PDF, VIDEO
  title VARCHAR(255) NOT NULL,
  file_url TEXT NOT NULL,
  file_size VARCHAR(50) NOT NULL DEFAULT '0MB',
  downloaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_download_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 22. SUPPORT TICKETS TABLE
CREATE TABLE IF NOT EXISTS support_tickets (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  category VARCHAR(100) NOT NULL DEFAULT 'General',
  subject VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'OPEN', -- OPEN, IN_PROGRESS, RESOLVED
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_ticket_user (user_id),
  INDEX idx_ticket_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 23. SETTINGS TABLE
CREATE TABLE IF NOT EXISTS settings (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  key_name VARCHAR(100) NOT NULL,
  key_value TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_setting (user_id, key_name),
  INDEX idx_setting_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 24. COURSE TESTS TABLE (RELATIONSHIP BETWEEN COURSES AND TEST SERIES)
CREATE TABLE IF NOT EXISTS course_tests (
  id VARCHAR(255) PRIMARY KEY,
  course_id INT NOT NULL,
  subject_id INT,
  chapter_id INT,
  test_id INT NOT NULL,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES course_subjects(id) ON DELETE SET NULL,
  FOREIGN KEY (chapter_id) REFERENCES course_chapters(id) ON DELETE SET NULL,
  FOREIGN KEY (test_id) REFERENCES tests(id) ON DELETE CASCADE,
  INDEX idx_course_test_course (course_id),
  INDEX idx_course_test_test (test_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 25. BOOKS TABLE
CREATE TABLE IF NOT EXISTS books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  old_price DECIMAL(10, 2),
  thumbnail_url TEXT,
  category VARCHAR(100) DEFAULT 'Materials',
  is_enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_book_cat (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Core system seed courses
INSERT INTO courses (id, title, instructor, instructor_id, description, thumbnail_url, price, old_price, category, rating, enrolled_count)
VALUES 
  (1, 'RAS Foundation Course 2026', 'Rakesh Sir', 'inst_1', 'Comprehensive course preparing you for the Rajasthan Administrative Services Exams with complete live video syllabus classes & PDF lecture notes.', 'https://placehold.co/600x400/10b981/ffffff?text=RAS+Foundation+2026', 4500.00, 9000.00, 'RAS Prep', 4.90, 1250)
  ON DUPLICATE KEY UPDATE title=values(title), instructor=values(instructor), description=values(description), price=values(price), category=values(category);

INSERT INTO courses (id, title, instructor, instructor_id, description, thumbnail_url, price, old_price, category, rating, enrolled_count)
VALUES 
  (2, 'Rajasthan CET Full Batch (Graduation)', 'Sunil Sir & Team', 'inst_2', 'Exclusive study materials, daily mock tests, and systematic audio lectures tailored for clearing Common Eligibility Test (CET) graduation tier exam.', 'https://placehold.co/600x400/2563eb/ffffff?text=CET+Full+Batch', 2500.00, 5000.00, 'CET', 4.70, 940)
  ON DUPLICATE KEY UPDATE title=values(title), instructor=values(instructor), description=values(description), price=values(price), category=values(category);

INSERT INTO courses (id, title, instructor, instructor_id, description, thumbnail_url, price, old_price, category, rating, enrolled_count)
VALUES 
  (3, 'Rajasthan High Court LDC Special 2026', 'Vikram Sir', 'inst_3', 'Complete targeted test collection, video explainers, current affairs modules and live revisions for High Court LDC aspirants.', 'https://placehold.co/600x400/d97706/ffffff?text=LDC+Special+Batch', 1999.00, 4000.00, 'LDC Prep', 4.80, 520)
  ON DUPLICATE KEY UPDATE title=values(title), instructor=values(instructor), description=values(description), price=values(price), category=values(category);

-- Default seeds for Tests
INSERT INTO tests (id, title, duration_minutes, total_questions, max_marks, syllabus)
VALUES
  (1, 'CET Practice Mock Test - 1', 120, 150, 300, 'Complete Graduation level CET syllabus including Rajasthan GK, Geography, History, Economy, General Hindi & English & Computer Science.')
  ON DUPLICATE KEY UPDATE title=values(title), syllabus=values(syllabus);

INSERT INTO tests (id, title, duration_minutes, total_questions, max_marks, syllabus)
VALUES
  (2, 'RAS Preliminary GS Full Mock', 180, 150, 200, 'Full RAS Prelims GS paper syllabus. History, Art and Culture of Rajasthan, Indian History, World and Indian Geography, Indian Polity and Constitution, Economy, Science and Technology, Reasoning & Current affairs.')
  ON DUPLICATE KEY UPDATE title=values(title), syllabus=values(syllabus);

-- Seed defaults for Books
INSERT INTO books (id, title, description, price, old_price, thumbnail_url, category)
VALUES
  (1, 'Rajasthan CET Complete Guide (2025 Edition)', 'A comprehensive guide book for Common Eligibility Test (CET) with subject-wise theory and 5000+ practice questions.', 450.00, 600.00, 'https://placehold.co/400x600/2563eb/ffffff?text=CET+Guide+Book', 'CET'),
  (2, 'History of Rajasthan - Heritage Edition', 'Standard reference book for Rajasthan Administrative Services preparation covering ancient to modern era.', 350.00, 500.00, 'https://placehold.co/400x600/10b981/ffffff?text=Raj+History+Book', 'RAS History')
  ON DUPLICATE KEY UPDATE title=values(title), price=values(price);

-- Default seeds for Test Questions for Test 1
INSERT INTO test_questions (id, test_id, question_text, option_a, option_b, option_c, option_d, correct_option, marks, order_index)
VALUES
  ('q1_1', 1, 'Which of the following districts of Rajasthan does not touch the international border with Pakistan?', 'Bikaner', 'Jaisalmer', 'Jodhpur', 'Barmer', 'C', 2, 1)
  ON DUPLICATE KEY UPDATE question_text=values(question_text), option_a=values(option_a), option_b=values(option_b), option_c=values(option_c), option_d=values(option_d), correct_option=values(correct_option);

INSERT INTO test_questions (id, test_id, question_text, option_a, option_b, option_c, option_d, correct_option, marks, order_index)
VALUES
  ('q1_2', 1, 'The "Keoladeo Ghana National Park" is located in which district of Rajasthan?', 'Bharatpur', 'Sawai Madhopur', 'Alwar', 'Karauli', 'A', 2, 2)
  ON DUPLICATE KEY UPDATE question_text=values(question_text), option_a=values(option_a), option_b=values(option_b), option_c=values(option_c), option_d=values(option_d), correct_option=values(correct_option);

INSERT INTO test_questions (id, test_id, question_text, option_a, option_b, option_c, option_d, correct_option, marks, order_index)
VALUES
  ('q1_3', 1, 'Who built the famous Hawa Mahal in Jaipur in the year 1799?', 'Sawai Jai Singh', 'Sawai Pratap Singh', 'Sawai Madho Singh', 'Raja Man Singh', 'B', 2, 3)
  ON DUPLICATE KEY UPDATE question_text=values(question_text), option_a=values(option_a), option_b=values(option_b), option_c=values(option_c), option_d=values(option_d), correct_option=values(correct_option);
