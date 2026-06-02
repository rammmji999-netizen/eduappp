import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { BookOpen, ArrowLeft, Key, Smartphone, UserPlus, Sparkles, Gift } from "lucide-react";
import { useAuth } from "../../lib/AuthContext";

export default function Login() {
  const [activeTab, setActiveTab] = useState<"otp" | "password" | "register">("otp");
  
  // Form input states
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [referralCode, setReferralCode] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const navigate = useNavigate();
  const { user, loading: authLoading, setUser } = useAuth();

  useEffect(() => {
    if (!authLoading && user) {
      console.log("CLIENT - Session active, redirecting to Home directly");
      navigate("/", { replace: true });
    }
  }, [user, authLoading, navigate]);

  // Keep a reference of referral code if it was entered
  useEffect(() => {
    if (referralCode) {
      sessionStorage.setItem("referralCode", referralCode);
    }
  }, [referralCode]);

  // Handler for sending OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    
    if (phoneNumber.length === 10) {
      setLoading(true);
      try {
        console.log("--- CLIENT OTP SEND ATTEMPT ---");
        const res = await fetch("/api/auth/send-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: phoneNumber })
        });
        
        const data = await res.json();
        
        if (!res.ok) {
          throw new Error(data.error || "Problem with OTP Provider");
        }
        
        // Save to browser's sessionStorage
        sessionStorage.setItem("otp", data.otp || "");
        sessionStorage.setItem("mobile", data.mobile || phoneNumber);
        sessionStorage.setItem("otpCreatedAt", String(data.otpCreatedAt || Date.now()));
        sessionStorage.setItem("referralCode", referralCode); // Pass into verify session
        
        console.log("CLIENT - Saved OTP and referral configuration:");
        navigate("/auth/verify", { state: { phone: phoneNumber } });
      } catch (err: any) {
        console.error("CLIENT - Error occurred during OTP send:", err);
        setError("Problem with API Provider. Please try again.");
      } finally {
        setLoading(false);
      }
    }
  };

  // Handler for Password Login
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!phoneNumber || !password) {
      setError("Please fill in both fields");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneNumber, password })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to log in with password");
      }

      setUser(data.user);
      navigate("/", { replace: true });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handler for Student Registration
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!phoneNumber || !password || !name) {
      setError("Name, Phone, and Password are required fields");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phoneNumber,
          password,
          name,
          referralCode: referralCode || null
        })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to register account");
      }

      setSuccess("Account registered successfully!");
      setTimeout(() => {
        setUser(data.user);
        navigate("/", { replace: true });
      }, 1000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[var(--color-background)] pb-safe">
      <header className="flex h-14 items-center px-4">
        <Link to="/" className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-200">
          <ArrowLeft className="h-6 w-6 text-gray-700" />
        </Link>
      </header>
      
      <main className="flex flex-1 flex-col justify-center px-6 md:mx-auto md:w-full md:max-w-md md:justify-start md:pt-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 bg-gradient-to-tr from-indigo-600 to-indigo-400 p-3 rounded-2xl shadow-md text-white">
            <BookOpen className="h-8 w-8 text-white" />
          </div>
          <h1 className="mb-1 text-2xl font-bold tracking-tight text-[var(--color-foreground)]">
            STUDY 24/7 Portal
          </h1>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            Your single destination for RAS & Government Exam Preparation
          </p>
        </div>

        {/* Custom Tab Navigation */}
        <div className="grid w-full grid-cols-3 mb-6 p-1 rounded-xl bg-gray-100 border border-gray-200">
          <button
            onClick={() => { setActiveTab("otp"); setError(""); }}
            className={`flex flex-col items-center justify-center py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "otp"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            <Smartphone className="h-4 w-4 mb-0.5" />
            OTP Login
          </button>
          <button
            onClick={() => { setActiveTab("password"); setError(""); }}
            className={`flex flex-col items-center justify-center py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "password"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            <Key className="h-4 w-4 mb-0.5" />
            Password
          </button>
          <button
            onClick={() => { setActiveTab("register"); setError(""); }}
            className={`flex flex-col items-center justify-center py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "register"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            <UserPlus className="h-4 w-4 mb-0.5" />
            Sign Up
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-xs font-medium text-red-600 border border-red-200">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 rounded-lg bg-green-50 text-xs font-medium text-green-600 border border-green-200">
            {success}
          </div>
        )}

        {/* 1. OTP FORM */}
        {activeTab === "otp" && (
          <form onSubmit={handleSendOtp} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700" htmlFor="phone">
                Mobile Number
              </label>
              <div className="flex">
                <div className="flex h-12 items-center justify-center rounded-l-xl border border-r-0 border-gray-300 bg-gray-50 px-4 text-base font-medium text-gray-600">
                  +91
                </div>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Enter 10-digit number"
                  className="rounded-l-none h-12 text-base font-medium"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  maxLength={10}
                  required
                />
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-gray-500 flex items-center gap-1" htmlFor="otpRef">
                  <Gift className="h-3 w-3 text-emerald-500" />
                  Have Referral Code? (Optional)
                </label>
              </div>
              <Input
                id="otpRef"
                type="text"
                placeholder="Example: ST2471234"
                className="h-11 uppercase font-mono tracking-widest text-sm"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.trim().slice(0, 20))}
              />
              <p className="text-[10px] text-gray-400">
                You will unlock ₹100 registration bonus instantly on your first login!
              </p>
            </div>
            
            <Button type="submit" size="lg" className="w-full text-base font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md" disabled={phoneNumber.length < 10 || loading}>
              {loading ? "Sending OTP..." : "Get Verification OTP"}
            </Button>
          </form>
        )}

        {/* 2. PASSWORD LOGIN FORM */}
        {activeTab === "password" && (
          <form onSubmit={handlePasswordLogin} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700" htmlFor="phone-pwd">
                Mobile Number
              </label>
              <div className="flex">
                <div className="flex h-12 items-center justify-center rounded-l-xl border border-r-0 border-gray-300 bg-gray-50 px-4 text-base font-medium text-gray-600">
                  +91
                </div>
                <Input
                  id="phone-pwd"
                  type="tel"
                  placeholder="Enter 10-digit number"
                  className="rounded-l-none h-12 text-base font-medium"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  maxLength={10}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700" htmlFor="pwd">
                Security Password
              </label>
              <Input
                id="pwd"
                type="password"
                placeholder="Enter password"
                className="h-12"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            <Button type="submit" size="lg" className="w-full text-base font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md" disabled={phoneNumber.length < 10 || password.length < 1 || loading}>
              {loading ? "Authenticating..." : "Login With Password"}
            </Button>
            
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setActiveTab("otp")}
                className="text-xs text-indigo-600 font-semibold hover:underline"
              >
                Forgot your password? Login with OTP instead
              </button>
            </div>
          </form>
        )}

        {/* 3. STUDENT REGISTRATION FORM */}
        {activeTab === "register" && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-600" htmlFor="reg-name">
                Full Name
              </label>
              <Input
                id="reg-name"
                type="text"
                placeholder="Enter your name"
                className="h-11 text-sm"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-600" htmlFor="reg-phone">
                Mobile Number
              </label>
              <div className="flex">
                <div className="flex h-11 items-center justify-center rounded-l-xl border border-r-0 border-gray-300 bg-gray-50 px-3 text-sm font-medium text-gray-600">
                  +91
                </div>
                <Input
                  id="reg-phone"
                  type="tel"
                  placeholder="10-digit phone number"
                  className="rounded-l-none h-11 text-sm font-medium"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  maxLength={10}
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-600" htmlFor="reg-pwd">
                Set Account Password
              </label>
              <Input
                id="reg-pwd"
                type="password"
                placeholder="Choose safe secure password"
                className="h-11 text-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 flex items-center gap-1" htmlFor="reg-ref">
                <Gift className="h-3 w-3 text-emerald-500" />
                Referral Code (Optional)
              </label>
              <Input
                id="reg-ref"
                type="text"
                placeholder="e.g. ST2471234"
                className="h-11 uppercase font-mono tracking-widest text-sm"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.trim().slice(0, 20))}
              />
              <p className="text-[10px] text-gray-400">
                Registering with a code gives both you and your friend ₹100 instantly!
              </p>
            </div>
            
            <Button type="submit" size="lg" className="w-full text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white mt-2 shadow-sm" disabled={phoneNumber.length < 10 || password.length < 4 || !name || loading}>
              {loading ? "Registering student program..." : "Sign Up & Start Learning"}
            </Button>
          </form>
        )}
        
        <div className="mt-8 text-center text-xs text-gray-500">
          By continuing, you agree to our{" "}
          <Link to="#" className="font-semibold text-gray-700 hover:underline">Terms of Service</Link>{" "}
          and{" "}
          <Link to="#" className="font-semibold text-gray-700 hover:underline">Privacy Policy</Link>.
        </div>
      </main>
    </div>
  );
}
