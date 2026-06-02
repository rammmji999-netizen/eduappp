import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  ArrowLeft, Bell, Lock, Moon, Globe, ChevronRight, 
  User, Mail, ShieldCheck, Gift, Share2, Copy, Check, Users, Award
} from "lucide-react";
import { useAuth } from "../lib/AuthContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";

export default function Settings() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  // Navigation track
  const [activeSection, setActiveSection] = useState<"menu" | "profile" | "password" | "language" | "theme" | "notifications" | "referral">("menu");

  // Profile Form States
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");

  // Password Form States
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // User Preference States
  const [language, setLanguage] = useState(user?.language || "English");
  const [theme, setTheme] = useState(user?.theme || "Light");
  const [notifications, setNotifications] = useState(user?.notifications_enabled !== false);

  // Referral System States
  const [referredCount, setReferredCount] = useState(0);
  const [rewardEarned, setRewardEarned] = useState(0);
  const [referralsList, setReferralsList] = useState<any[]>([]);

  // Page interaction helpers
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Load referral stats when needed
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setLanguage(user.language || "English");
      setTheme(user.theme || "Light");
      setNotifications(user.notifications_enabled !== false);
      
      // Fetch stats
      fetch("/api/referrals/stats")
        .then((res) => (res.ok ? res.json() : {}))
        .then((data: any) => {
          if (data && data.referredCount !== undefined) {
            setReferredCount(data.referredCount);
            setRewardEarned(data.rewardEarned);
            setReferralsList(data.referralsList || []);
          }
        })
        .catch(console.error);
    }
  }, [user, activeSection]);

  const copyToClipboard = () => {
    const code = user?.referral_code || "ST247";
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update profile");
      
      setUser(data.user);
      setSuccessMsg("Profile details updated successfully!");
      setTimeout(() => setActiveSection("menu"), 1500);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (newPassword !== confirmPassword) {
      setErrorMsg("New passwords do not match!");
      return;
    }

    if (newPassword.length < 4) {
      setErrorMsg("Password must be at least 4 characters long");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/update-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update password");

      setSuccessMsg("Password configured and saved securely!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setActiveSection("menu"), 1500);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePreferences = async (lang: string, th: string, notif: boolean) => {
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/auth/update-preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: lang,
          theme: th,
          notifications_enabled: notif
        })
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-sm font-semibold text-gray-500 mb-4">Please log in to manage settings</p>
          <Button onClick={() => navigate("/auth/login")}>Login</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[100dvh] bg-gray-50 pb-20 md:max-w-md md:mx-auto md:border-x">
      {/* Settings Header */}
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-white px-4">
        <div className="flex items-center gap-3">
          {activeSection !== "menu" ? (
            <button 
              onClick={() => { setActiveSection("menu"); setErrorMsg(""); setSuccessMsg(""); }}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100"
            >
              <ArrowLeft className="h-5 w-5 text-gray-700" />
            </button>
          ) : (
            <Link to="/profile" className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100">
              <ArrowLeft className="h-5 w-5 text-gray-700" />
            </Link>
          )}
          <h1 className="text-lg font-bold text-gray-900">
            {activeSection === "menu" && "Settings"}
            {activeSection === "profile" && "Edit Profile"}
            {activeSection === "password" && "Security & Passwords"}
            {activeSection === "language" && "Language"}
            {activeSection === "theme" && "Theme Settings"}
            {activeSection === "notifications" && "Notification Choices"}
            {activeSection === "referral" && "Referral Program"}
          </h1>
        </div>
      </header>

      <main className="flex-1 p-4 space-y-4">
        {/* Status Messages */}
        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-50 text-xs font-semibold text-red-600 border border-red-100">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="p-3 rounded-lg bg-green-50 text-xs font-semibold text-green-600 border border-green-100">
            {successMsg}
          </div>
        )}

        {/* 1. MASTER MENU */}
        {activeSection === "menu" && (
          <div className="space-y-4">
            {/* Profile Brief Card */}
            <div 
              onClick={() => setActiveSection("profile")}
              className="bg-white p-4 rounded-xl border shadow-sm hover:shadow transition-shadow cursor-pointer flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
                  <User className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900">{user.name || "Aspirant"}</h3>
                  <p className="text-xs text-gray-500">{user.email || "Click to add email"}</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </div>

            {/* General Settings */}
            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
               <div className="divide-y divide-gray-100">
                  {/* Referral Program */}
                  <button 
                    onClick={() => setActiveSection("referral")}
                    className="w-full flex items-center p-4 hover:bg-gray-50 transition-colors"
                  >
                     <Gift className="h-5 w-5 text-emerald-500 mr-3" />
                     <span className="flex-1 text-left font-bold text-gray-800 text-sm">Refer & Earn (₹100 Bonus)</span>
                     <span className="text-xs font-bold text-white bg-emerald-500 px-2.5 py-1 rounded-full mr-2">
                       ₹{rewardEarned} Earned
                     </span>
                     <ChevronRight className="h-5 w-5 text-gray-400" />
                  </button>

                  <button 
                    onClick={() => setActiveSection("notifications")}
                    className="w-full flex items-center p-4 hover:bg-gray-50 transition-colors"
                  >
                     <Bell className="h-5 w-5 text-indigo-500 mr-3" />
                     <span className="flex-1 text-left font-bold text-gray-800 text-sm">Notifications</span>
                     <span className="text-xs font-bold text-gray-400 mr-2">{notifications ? "On" : "Muted"}</span>
                     <ChevronRight className="h-5 w-5 text-gray-400" />
                  </button>

                  <button 
                    onClick={() => setActiveSection("password")}
                    className="w-full flex items-center p-4 hover:bg-gray-50 transition-colors"
                  >
                     <Lock className="h-5 w-5 text-amber-500 mr-3" />
                     <span className="flex-1 text-left font-bold text-gray-800 text-sm">Privacy & Password</span>
                     <span className="text-xs font-bold text-gray-400 mr-2">
                       {user.password_hash ? "Configured" : "Not Set"}
                     </span>
                     <ChevronRight className="h-5 w-5 text-gray-400" />
                  </button>

                  <button 
                    onClick={() => setActiveSection("language")}
                    className="w-full flex items-center p-4 hover:bg-gray-50 transition-colors"
                  >
                     <Globe className="h-5 w-5 text-blue-500 mr-3" />
                     <span className="flex-1 text-left font-bold text-gray-800 text-sm">Language Preferences</span>
                     <span className="text-xs font-bold text-gray-400 mr-2">{language}</span>
                     <ChevronRight className="h-5 w-5 text-gray-400" />
                  </button>

                  <button 
                    onClick={() => setActiveSection("theme")}
                    className="w-full flex items-center p-4 hover:bg-gray-50 transition-colors"
                  >
                     <Moon className="h-5 w-5 text-purple-500 mr-3" />
                     <span className="flex-1 text-left font-bold text-gray-800 text-sm">Theme Selection</span>
                     <span className="text-xs font-bold text-gray-400 mr-2">{theme}</span>
                     <ChevronRight className="h-5 w-5 text-gray-400" />
                  </button>
               </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden mt-4">
               <div className="divide-y divide-gray-100 p-4">
                  <div className="flex justify-between items-center mb-1">
                     <span className="font-bold text-gray-800 text-sm">App Core Stack</span>
                     <span className="font-bold text-emerald-600 text-xs">Vite + Relational DB</span>
                  </div>
                  <p className="text-[10px] text-gray-400 pb-2">
                     Data source connects directly to live instance with dual fallback options.
                  </p>
                  <div className="flex justify-between items-center pt-2 border-t">
                     <span className="font-bold text-gray-600 text-sm">Build Release</span>
                     <span className="font-bold text-gray-400 text-sm">v4.2.1-prod</span>
                  </div>
               </div>
            </div>
          </div>
        )}

        {/* 2. REFERRAL PROGRAM SUB-VIEW */}
        {activeSection === "referral" && (
          <div className="space-y-4">
            {/* Referral Hero Banner */}
            <div className="bg-gradient-to-tr from-emerald-600 to-teal-500 p-5 rounded-2xl text-white shadow-md relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 opacity-15">
                <Gift className="h-28 w-28 rotate-12" />
              </div>
              <span className="text-[10px] uppercase font-bold text-emerald-100 tracking-wider bg-emerald-700/40 px-2.5 py-1 rounded-full">
                Affiliate Program
              </span>
              <h2 className="text-xl font-extrabold mt-3 mb-1">Refer Friends & Earn Real Money</h2>
              <p className="text-xs text-emerald-100 leading-relaxed max-w-[85%]">
                When your friends register any active student program with your unique code, both you and your friend get ₹100 directly. 
              </p>
            </div>

            {/* Quick Share Code Engine */}
            <div className="bg-white p-4 rounded-xl border shadow-sm space-y-3">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                Your Personal Referral Code
              </span>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-mono font-bold text-lg tracking-widest text-emerald-700 uppercase flex items-center justify-between">
                  {user.referral_code || "ST247_PENDING"}
                  <Gift className="h-4 w-4 text-emerald-500" />
                </div>
                <button
                  onClick={copyToClipboard}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 p-3 rounded-xl border border-emerald-200 transition-colors flex items-center justify-center"
                >
                  {copied ? <Check className="h-5 w-5 text-emerald-600" /> : <Copy className="h-5 w-5" />}
                </button>
              </div>
              <p className="text-[10px] text-gray-400 leading-normal">
                Share this code with your college mates, whatsapp groups, RAS study circles, and get instantly rewarded!
              </p>
            </div>

            {/* Statistics Counters */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-4 rounded-xl border shadow-sm text-center">
                <Users className="h-5 w-5 text-indigo-500 mx-auto mb-1" />
                <span className="text-[10px] text-gray-500 font-bold block uppercase">Success Referrals</span>
                <span className="text-2xl font-extrabold text-indigo-600">{referredCount}</span>
              </div>
              <div className="bg-white p-4 rounded-xl border shadow-sm text-center">
                <Award className="h-5 w-5 text-emerald-500 mx-auto mb-1" />
                <span className="text-[10px] text-gray-500 font-bold block uppercase">Total Earned</span>
                <span className="text-2xl font-extrabold text-emerald-600">₹{rewardEarned}</span>
              </div>
            </div>

            {/* Referred Candidates List */}
            <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
              <div className="bg-gray-50 px-4 py-3 border-b">
                <h4 className="font-bold text-xs text-gray-700 uppercase">Referral Enrollments Track</h4>
              </div>
              {referralsList.length === 0 ? (
                <div className="p-6 text-center text-gray-400">
                  <Gift className="h-8 w-8 text-gray-300 mx-auto mb-1 inline-block" />
                  <p className="text-xs font-semibold">No referrals registered yet</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Share your code above to get started!</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {referralsList.map((ref: any, idx: number) => (
                    <div key={idx} className="p-3.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-gray-800">{ref.name}</p>
                        <p className="text-[10px] text-gray-400 font-medium">Joined {new Date(ref.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <span className="inline-block px-2.5 py-1 text-[9px] font-bold uppercase rounded-full bg-green-50 text-green-700 border border-green-100">
                          + ₹{ref.reward_amount} Credited
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. EDIT PROFILE SUB-VIEW */}
        {activeSection === "profile" && (
          <form onSubmit={handleUpdateProfile} className="bg-white p-4 rounded-xl border shadow-sm space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-600 block" htmlFor="prof-name">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="prof-name"
                  type="text"
                  placeholder="Enter your name"
                  className="pl-9 h-11"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-600 block" htmlFor="prof-email">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="prof-email"
                  type="email"
                  placeholder="name@gmail.com"
                  className="pl-9 h-11"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 block">
                Registered Mobile (Cannot be changed)
              </label>
              <div className="bg-gray-50 border rounded-xl p-3 text-sm font-mono font-semibold text-gray-600">
                +91 {user.phone}
              </div>
            </div>

            <Button type="submit" className="w-full h-11 font-bold mt-2" disabled={loading}>
              {loading ? "Saving profile..." : "Save Changes"}
            </Button>
          </form>
        )}

        {/* 4. SECURITY & CONFIGURE PASSSWORD SUB-VIEW */}
        {activeSection === "password" && (
          <form onSubmit={handleUpdatePassword} className="bg-white p-4 rounded-xl border shadow-sm space-y-4">
            <div className="mb-1 p-3 rounded-lg bg-indigo-50 border border-indigo-100 flex gap-2.5 items-start">
              <ShieldCheck className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
              <div className="text-[11px] text-indigo-800 leading-normal font-medium">
                {user.password_hash ? (
                  <span>You have configured a security password. Fill out the form below to update your password credentials.</span>
                ) : (
                  <span>Configure a security password below to allow single-click login with password without needing OTP SMS delivery!</span>
                )}
              </div>
            </div>

            {user.password_hash && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-600 block" htmlFor="pwd-current">
                  Current Password
                </label>
                <Input
                  id="pwd-current"
                  type="password"
                  placeholder="Enter current password"
                  className="h-11"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-600 block" htmlFor="pwd-new">
                New Password
              </label>
              <Input
                id="pwd-new"
                type="password"
                placeholder="Choose new password"
                className="h-11"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-600 block" htmlFor="pwd-confirm">
                Confirm New Password
              </label>
              <Input
                id="pwd-confirm"
                type="password"
                placeholder="Confirm new password"
                className="h-11"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <Button type="submit" className="w-full h-11 font-bold mt-2" disabled={loading}>
              {loading ? "Writing security..." : user.password_hash ? "Update Password" : "Create Security Password"}
            </Button>
          </form>
        )}

        {/* 5. LANGUAGE SETTINGS SUB-VIEW */}
        {activeSection === "language" && (
          <div className="bg-white rounded-xl border shadow-sm divide-y">
            {["English", "Hindi (हिन्दी)", "Rajasthani"].map((langName) => {
              const baseName = langName.split(" ")[0];
              const isSelected = language.startsWith(baseName);
              return (
                <button
                  key={langName}
                  onClick={() => {
                    setLanguage(baseName);
                    handleSavePreferences(baseName, theme, notifications);
                    setSuccessMsg(`Language preference switched to ${baseName}!`);
                    setTimeout(() => { setSuccessMsg(""); setActiveSection("menu"); }, 1000);
                  }}
                  className="w-full p-4 flex items-center justify-between text-sm text-left hover:bg-gray-50 font-bold text-gray-800"
                >
                  <span>{langName}</span>
                  {isSelected && <Check className="h-5 w-5 text-indigo-600" />}
                </button>
              );
            })}
          </div>
        )}

        {/* 6. THEME SETTINGS SUB-VIEW */}
        {activeSection === "theme" && (
          <div className="bg-white rounded-xl border shadow-sm divide-y">
            {["Light", "Dark", "Cosmic Slate", "High Contrast"].map((thName) => {
              const isSelected = theme === thName;
              return (
                <button
                  key={thName}
                  onClick={() => {
                    setTheme(thName);
                    handleSavePreferences(language, thName, notifications);
                    setSuccessMsg(`App graphic engine converted to ${thName}!`);
                    setTimeout(() => { setSuccessMsg(""); setActiveSection("menu"); }, 1000);
                  }}
                  className="w-full p-4 flex items-center justify-between text-sm text-left hover:bg-gray-50 font-bold text-gray-800"
                >
                  <span>{thName}</span>
                  {isSelected && <Check className="h-5 w-5 text-indigo-600" />}
                </button>
              );
            })}
          </div>
        )}

        {/* 7. NOTIFICATIONS SETTINGS SUB-VIEW */}
        {activeSection === "notifications" && (
          <div className="bg-white p-4 rounded-xl border shadow-sm space-y-4">
            <p className="text-xs text-gray-500 leading-normal">
              Select notification preferences to toggle what system updates, lecture releases, and result publications you receive.
            </p>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border">
              <div className="flex-1">
                <span className="text-sm font-bold text-gray-800 block">Class & Exam Reminders</span>
                <span className="text-[10px] text-gray-400">Receive alerts before important tests start.</span>
              </div>
              <input
                type="checkbox"
                checked={notifications}
                onChange={(e) => {
                  const val = e.target.checked;
                  setNotifications(val);
                  handleSavePreferences(language, theme, val);
                }}
                className="h-5 w-5 accent-indigo-600 rounded text-indigo-600 focus:ring-indigo-500"
              />
            </div>
            <p className="text-[10px] text-gray-400 text-center">
              Your preferences are synced with the backend relational database schema!
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
