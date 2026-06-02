import { Link, useNavigate } from "react-router-dom";
import { 
  User, BookOpen, FileText, Bookmark, Download, 
  Receipt, Headphones, Settings, ChevronRight, LogOut,
  Camera, Shield, Share2, Award
} from "lucide-react";
import { useAuth } from "../lib/AuthContext";
import { PullToRefresh } from "../components/PullToRefresh";

export default function Profile() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/auth/login");
  };

  const handleRefresh = async () => {
    await refreshUser();
    await new Promise(resolve => setTimeout(resolve, 800));
  };

  const menuSections = [
    {
      title: "Learning",
      items: [
        { title: "My Courses", icon: BookOpen, link: "/library", color: "bg-blue-50 text-blue-600" },
        { title: "My Tests", icon: FileText, link: "/test-series", color: "bg-green-50 text-green-600" },
        { title: "Practice Bookmarks", icon: Bookmark, link: "/bookmarks", color: "bg-purple-50 text-purple-600" },
        { title: "Downloaded Media", icon: Download, link: "/downloads", color: "bg-teal-50 text-teal-600" },
      ]
    },
    {
      title: "Accounts & Support",
      items: [
        { title: "Purchase History", icon: Receipt, link: "/transactions", color: "bg-amber-50 text-amber-600" },
        { title: "Help & Support", icon: Headphones, link: "/support", color: "bg-indigo-50 text-indigo-600" },
        { title: "App Settings", icon: Settings, link: "/settings", color: "bg-gray-100 text-gray-600" },
        { title: "Privacy Policy", icon: Shield, link: "/privacy", color: "bg-gray-100 text-gray-600" },
      ]
    }
  ];

  return (
    <PullToRefresh onRefresh={handleRefresh} className="min-h-screen bg-gray-50 pb-24">
      {/* Dynamic Profile Header */}
      <div className="relative pt-6 pb-20 overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-40 bg-[var(--color-primary)] opacity-10"></div>
        <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-[var(--color-primary)] to-transparent opacity-20"></div>
        
        <div className="relative px-6 flex flex-col items-center">
          <div className="relative">
            <div className="h-24 w-24 rounded-3xl bg-white border-4 border-white shadow-xl flex items-center justify-center text-3xl font-black text-[var(--color-primary)]">
              {user?.name ? user.name.charAt(0) : "U"}
            </div>
            <button className="absolute -bottom-1 -right-1 h-8 w-8 bg-black text-white rounded-xl flex items-center justify-center border-2 border-white shadow-sm active:scale-95 transition-transform">
              <Camera size={16} />
            </button>
          </div>
          
          <h1 className="mt-4 text-2xl font-black text-gray-900">{user?.name || "Premium Student"}</h1>
          <p className="text-sm font-bold text-gray-500 tracking-tight">+91 {user?.phone || "XXXXXXXXXX"}</p>
          
          <div className="mt-6 flex gap-3">
             <div className="px-4 py-1.5 bg-white rounded-full shadow-sm border border-gray-100 flex items-center gap-2">
                <Award size={14} className="text-amber-500" />
                <span className="text-[11px] font-bold text-gray-700 uppercase tracking-wider">Level 12</span>
             </div>
             <button className="px-4 py-1.5 bg-white rounded-full shadow-sm border border-gray-100 flex items-center gap-2 active:bg-gray-50 transition-colors">
                <Share2 size={14} className="text-blue-500" />
                <span className="text-[11px] font-bold text-gray-700 uppercase tracking-wider">Share</span>
             </button>
          </div>
        </div>
      </div>

      <div className="px-5 -mt-12 space-y-6">
        {menuSections.map((section, sidx) => (
          <div key={sidx}>
            <h2 className="px-1 mb-3 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">{section.title}</h2>
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100">
              <div className="divide-y divide-gray-50">
                {section.items.map((item, iidx) => (
                  <Link 
                    key={iidx} 
                    to={item.link} 
                    className="flex items-center p-4 hover:bg-gray-50 active:bg-gray-100 transition-colors group"
                  >
                    <div className={`h-10 w-10 rounded-2xl ${item.color} flex items-center justify-center transition-transform group-hover:scale-110`}>
                      <item.icon size={20} />
                    </div>
                    <span className="flex-1 ml-4 text-sm font-bold text-gray-800">{item.title}</span>
                    <ChevronRight size={18} className="text-gray-300 group-hover:text-gray-500 transition-colors" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ))}

        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center p-4 bg-red-50 text-red-600 rounded-3xl font-black text-sm uppercase tracking-wider shadow-sm border border-red-100 hover:bg-red-100 active:scale-[0.98] transition-all"
        >
          <LogOut size={18} className="mr-2" />
          Logout Account
        </button>
        
        <div className="py-6 text-center">
           <p className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.3em]">Study247 LMS v2.1.0</p>
        </div>
      </div>
    </PullToRefresh>
  );
}
