import { useState, useEffect, useRef } from "react";
import { Outlet, Navigate, useLocation, Link, useNavigate } from "react-router-dom";
import { Header } from "./Header";
import { MobileNav } from "./MobileNav";
import { useAuth } from "../../lib/AuthContext";
import { motion, AnimatePresence } from "motion/react";
import { DatabaseStatus } from "../DatabaseStatus";
import { 
  Home, 
  LayoutDashboard, 
  Library, 
  BookOpen, 
  Trophy, 
  Newspaper, 
  ShoppingBag, 
  Settings, 
  HelpCircle, 
  LogOut, 
  X,
  User as UserIcon,
  ChevronRight
} from "lucide-react";

const sidebarItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/library", label: "My Library", icon: Library },
  { href: "/courses", label: "Courses", icon: BookOpen },
  { href: "/test-series", label: "Test Series", icon: Trophy },
  { href: "/community", label: "Community Feed", icon: Newspaper },
  { href: "/store", label: "Product Store", icon: ShoppingBag },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/support", label: "Help & Support", icon: HelpCircle },
];

export function GlobalLayout() {
  const { user, loading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Every page opens from scroll position 0
  useEffect(() => {
    window.scrollTo(0, 0);
    // Also scroll parent/child element wrappers to top if any
    const mainEl = document.querySelector("main");
    if (mainEl) mainEl.scrollTop = 0;
  }, [location.pathname]);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  // Not logged in? Redirect to auth/login
  if (!user && !location.pathname.startsWith("/auth/")) {
    return <Navigate to="/auth/login" replace />;
  }

  const showMobileNav = ["/", "/library", "/store", "/community", "/profile"].includes(location.pathname);

  const handleSidebarNavigate = (href: string) => {
    setIsSidebarOpen(false);
    navigate(href);
  };

  const handleLogoutClick = async () => {
    setIsSidebarOpen(false);
    await logout();
    navigate("/auth/login");
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-background)]">
      <Header onOpenMenu={() => setIsSidebarOpen(true)} />
      
      <main className={`flex-1 ${showMobileNav ? "pb-16" : ""} md:pb-0 overflow-x-hidden`}>
        {/* pb-16 to accommodate mobile nav, md:pb-0 since desktop doesn't have bottom nav */}
        <div className="container mx-auto px-4 py-6 md:py-8">
          <Outlet />
        </div>
      </main>
      
      {showMobileNav && <MobileNav />}

      {/* Hamburger Menu Sidebar Slider Drawer */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
              id="sidebar-backdrop"
            />

            {/* Sidebar Drawer Container */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3, ease: "easeOut" }}
              className="fixed inset-y-0 left-0 w-[280px] sm:w-[320px] bg-white text-gray-900 shadow-2xl z-50 flex flex-col h-full border-r border-gray-100"
              id="sidebar-drawer"
            >
              {/* Sidebar Header with User profile details */}
              <div className="p-5 border-b border-gray-50 bg-gradient-to-br from-blue-50/65 to-indigo-50/20 relative">
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-gray-200/60 text-gray-500 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
                
                <div className="flex items-center gap-3.5 mt-2">
                  <div className="h-12 w-12 rounded-2xl bg-[var(--color-primary)] text-white flex items-center justify-center font-bold tracking-wider shadow-md shadow-blue-500/20">
                    <UserIcon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-gray-900 leading-tight">
                      {user?.name || "Premium Student"}
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">{user?.phone ? `+91 ${user.phone}` : "STUDY 24/7"}</p>
                  </div>
                </div>
                
                <div className="mt-4 flex items-center justify-between bg-white border border-blue-50 p-2.5 rounded-xl shadow-xs">
                  <span className="text-[11px] font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded-md">PRO Member</span>
                  <span className="text-[10px] font-medium text-gray-400">UID: {user?.id?.substring(0, 10)}</span>
                </div>
              </div>

              {/* Sidebar Menu Items List */}
              <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
                {sidebarItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.href || 
                                   (item.href !== "/" && location.pathname.startsWith(item.href));

                  return (
                    <button
                      key={item.href}
                      onClick={() => handleSidebarNavigate(item.href)}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-left text-sm font-semibold transition-all duration-200 ${
                        isActive 
                          ? "bg-blue-50/60 text-[var(--color-primary)] border-l-4 border-[var(--color-primary)] shadow-xs" 
                          : "text-gray-700 hover:bg-gray-50 hover:text-gray-900 border-l-4 border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`h-5 w-5 ${isActive ? "text-[var(--color-primary)]" : "text-gray-400"}`} />
                        <span>{item.label}</span>
                      </div>
                      <ChevronRight className={`h-3.5 w-3.5 transition-transform ${isActive ? "text-[var(--color-primary)] translate-x-0.5" : "text-gray-300"}`} />
                    </button>
                  );
                })}
              </div>

              {/* Sidebar Footer Log out button */}
              <div className="p-4 border-t border-gray-50">
                <button
                  onClick={handleLogoutClick}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-left text-sm font-bold text-red-600 hover:bg-red-50 hover:text-red-700 transition-all cursor-pointer"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Log Out of Account</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Floating real-time Database connection and architecture status indicator */}
      <DatabaseStatus />
    </div>
  );
}
