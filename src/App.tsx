/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { GlobalLayout } from "./components/layout/GlobalLayout";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Courses from "./pages/Courses";
import Profile from "./pages/Profile";
import Library from "./pages/Library";
import CourseDetails from "./pages/CourseDetails";
import VideoPlayer from "./pages/VideoPlayer";
import PdfReader from "./pages/PdfReader";
import TestSeries from "./pages/TestSeries";
import TestDetails from "./pages/TestDetails";
import TestAttempt from "./pages/TestAttempt";
import Results from "./pages/Results";
import TestSolutions from "./pages/TestSolutions";
import Community from "./pages/Community";
import Notifications from "./pages/Notifications";
import NotificationDetails from "./pages/NotificationDetails";
import Store from "./pages/Store";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Settings from "./pages/Settings";
import Support from "./pages/Support";
import Admin from "./pages/Admin";

// Auth Pages
import Login from "./pages/auth/Login";
import VerifyOtp from "./pages/auth/VerifyOtp";

import CurrentAffairs from "./pages/CurrentAffairs";
import CreatePost from "./pages/CreatePost";
import PostDetails from "./pages/PostDetails";
import OrderSuccess from "./pages/OrderSuccess";
import Bookmarks from "./pages/Bookmarks";
import Downloads from "./pages/Downloads";
import Transactions from "./pages/Transactions";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    const mainEl = document.querySelector("main");
    if (mainEl) mainEl.scrollTop = 0;
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<GlobalLayout />}>
          <Route index element={<Home />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="library" element={<Library />} />
          <Route path="courses" element={<Courses />} />
          <Route path="courses/:courseId" element={<CourseDetails />} />
          <Route path="test-series" element={<TestSeries />} />
          <Route path="test-series/:testId" element={<TestDetails />} />
          <Route path="test-series/:testId/results" element={<Results />} />
          <Route path="community" element={<Community />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="store" element={<Store />} />
          <Route path="cart" element={<Cart />} />
          <Route path="profile" element={<Profile />} />
          <Route path="settings" element={<Settings />} />
          <Route path="support" element={<Support />} />
        </Route>
        
        {/* Full screen routes */}
        <Route path="/auth/login" element={<Login />} />
        <Route path="/auth/verify" element={<VerifyOtp />} />
        <Route path="/courses/:courseId/video/:videoId" element={<VideoPlayer />} />
        <Route path="/courses/:courseId/pdf/:pdfId" element={<PdfReader />} />
        <Route path="/test-series/:testId/attempt" element={<TestAttempt />} />
        <Route path="/test-series/:testId/solutions" element={<TestSolutions />} />
        <Route path="/current-affairs" element={<CurrentAffairs />} />
        <Route path="/community/create" element={<CreatePost />} />
        <Route path="/community/post/:postId" element={<PostDetails />} />
        <Route path="/store/:productId" element={<ProductDetails />} />
        <Route path="/notifications/:notificationId" element={<NotificationDetails />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/bookmarks" element={<Bookmarks />} />
        <Route path="/downloads" element={<Downloads />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/study24" element={<Admin />} />
      </Routes>
    </BrowserRouter>
  );
}
