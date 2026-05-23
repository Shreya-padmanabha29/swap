import React, { useState } from "react";
import { User, Lock, Mail, Tag, BookOpen, AlertCircle, ArrowRight, RefreshCw, KeyRound } from "lucide-react";

interface LoginRegisterProps {
  onLoginSuccess: (user: any) => void;
}

export default function LoginRegisterView({ onLoginSuccess }: LoginRegisterProps) {
  const [activeTab, setActiveTab] = useState<"login" | "register" | "forgot">("login");
  
  // Login State
  const [email, setEmail] = useState<string>("alice@skillswap.com");
  const [password, setPassword] = useState<string>("password");
  
  // Register State
  const [regName, setRegName] = useState<string>("");
  const [regEmail, setRegEmail] = useState<string>("");
  const [regPassword, setRegPassword] = useState<string>("");
  const [regToTeach, setRegToTeach] = useState<string>("Python");
  const [regToLearn, setRegToLearn] = useState<string>("C Programming");

  // Forgot Password State
  const [resetEmail, setResetEmail] = useState<string>("");
  const [resetPassword, setResetPassword] = useState<string>("");

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Hardcoded preset list of skills
  const POPULAR_SKILLS = [
    "Python",
    "C Programming",
    "SQL & Databases",
    "UI/UX Design (Figma)",
    "Public Speaking",
    "Chess Tactics"
  ];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Authentication failed. Try another entry.");
      } else {
        setSuccessMsg("Authorized! Loading personalized dashboard...");
        setTimeout(() => {
          onLoginSuccess(data.user);
        }, 800);
      }
    } catch (err: any) {
      setErrorMsg("Failed to connect to authentication server.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    
    if (!regName || !regEmail || !regPassword) {
      setErrorMsg("All core registration fields must be non-null.");
      return;
    }

    if (regToTeach === regToLearn) {
      setErrorMsg("A skill swap portfolio must feature distinct skills to Teach and Learn.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          password: regPassword,
          skillsToTeach: [regToTeach],
          skillsToLearn: [regToLearn]
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to finalize registration.");
      } else {
        setSuccessMsg("Registration complete! Try logging in now.");
        // Auto-populate login fields for convenience
        setEmail(regEmail);
        setPassword(regPassword);
        setActiveTab("login");
        // Clear forms
        setRegName("");
        setRegEmail("");
        setRegPassword("");
      }
    } catch (err: any) {
      setErrorMsg("Unable to communicate with full-stack server.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!resetEmail || !resetPassword) {
      setErrorMsg("Please fill in both email and new password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail, newPassword: resetPassword })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to update security parameters.");
      } else {
        setSuccessMsg("Security updated! Use your new password to log in.");
        setEmail(resetEmail);
        setPassword(resetPassword);
        setActiveTab("login");
        setResetEmail("");
        setResetPassword("");
      }
    } catch (err) {
      setErrorMsg("Fail connection endpoint.");
    } finally {
      setLoading(false);
    }
  };

  // Quick Account switch clickers
  const fillCredentialsPreset = (accType: "alice" | "bob" | "admin") => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (accType === "alice") {
      setEmail("alice@skillswap.com");
      setPassword("password");
    } else if (accType === "bob") {
      setEmail("bob@skillswap.com");
      setPassword("password");
    } else {
      setEmail("admin@skillswap.com");
      setPassword("admin");
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden my-8">
      {/* Visual Header Banner styled like Byju's brand */}
      <div className="bg-gradient-to-br from-indigo-600 to-blue-600 p-8 text-white relative text-center">
        <h2 className="text-2xl font-black tracking-tight text-white flex items-center justify-center">
          <BookOpen className="mr-2 text-blue-200 shrink-0" size={24} />
          <span>Smart Skill Swap</span>
        </h2>
        <p className="text-xs text-blue-100 mt-2 font-medium">Bilateral Peer-to-Peer Study Swapper</p>
        
        {/* Toggle selectors of Auth */}
        <div className="flex bg-indigo-950/20 rounded-lg p-0.5 mt-6 border border-white/10">
          <button
            onClick={() => { setActiveTab("login"); setErrorMsg(null); setSuccessMsg(null); }}
            className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
              activeTab === "login" ? "bg-white text-indigo-700 shadow-sm" : "text-white/80 hover:text-white"
            }`}
          >
            Access Core
          </button>
          <button
            onClick={() => { setActiveTab("register"); setErrorMsg(null); setSuccessMsg(null); }}
            className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
              activeTab === "register" ? "bg-white text-indigo-700 shadow-sm" : "text-white/80 hover:text-white"
            }`}
          >
            Join Swap
          </button>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        {/* Status Messages */}
        {errorMsg && (
          <div className="bg-red-50 border border-red-100 text-red-700 rounded-xl p-4 text-xs font-medium flex items-start space-x-2">
            <AlertCircle className="shrink-0 text-red-500" size={16} />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl p-4 text-xs font-semibold flex items-start space-x-2 animate-pulse">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 self-center"></div>
            <span>{successMsg}</span>
          </div>
        )}

        {/* Tab LOGIN */}
        {activeTab === "login" && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">Student or Admin Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 text-gray-400" size={16} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 px-4 py-3 pl-10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
                  placeholder="alice@skillswap.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Access PIN (Password)</label>
                <button
                  type="button"
                  onClick={() => setActiveTab("forgot")}
                  className="text-xs text-blue-600 hover:text-blue-700 font-bold"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 text-gray-400" size={16} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 px-4 py-3 pl-10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-indigo-100 hover:from-blue-700 hover:to-indigo-700 active:from-blue-800 active:to-indigo-800 disabled:opacity-50 transition-all text-sm flex items-center justify-center space-x-1"
            >
              <span>{loading ? "Authorizing..." : "Secure Login"}</span>
              <ArrowRight size={16} className="mt-0.5" />
            </button>

            {/* Quick Presets Section */}
            <div className="pt-4 border-t border-gray-100 space-y-2">
              <span className="text-[10px] uppercase font-extrabold tracking-widest text-gray-400 block text-center">Quick Swapper Accounts Presets</span>
              <div className="flex justify-center space-x-2">
                <button
                  type="button"
                  onClick={() => fillCredentialsPreset("alice")}
                  className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-150 border border-blue-100 text-blue-700 text-xs font-bold rounded-lg transition-all"
                >
                  Alice (Python/C)
                </button>
                <button
                  type="button"
                  onClick={() => fillCredentialsPreset("bob")}
                  className="px-2.5 py-1.5 bg-purple-50 hover:bg-purple-150 border border-purple-100 text-purple-700 text-xs font-bold rounded-lg transition-all"
                >
                  Bob (C/Chess)
                </button>
                <button
                  type="button"
                  onClick={() => fillCredentialsPreset("admin")}
                  className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-all"
                >
                  System Admin
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Tab REGISTER */}
        {activeTab === "register" && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3.5 text-gray-400" size={16} />
                <input
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 px-4 py-3 pl-10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
                  placeholder="E.g. Nagraj KC"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 text-gray-400" size={16} />
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 px-4 py-3 pl-10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
                  placeholder="nagraj@gmail.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">PIN Pass Code</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 text-gray-400" size={16} />
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 px-4 py-3 pl-10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
                  placeholder="Choose access word"
                  required
                />
              </div>
            </div>

            {/* Smart Swap Selection layout */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-xs font-extrabold text-blue-700 uppercase tracking-wider block">Skill I Can Teach</label>
                <div className="relative">
                  <Tag className="absolute left-2.5 top-3.5 text-blue-400" size={14} />
                  <select
                    value={regToTeach}
                    onChange={(e) => setRegToTeach(e.target.value)}
                    className="w-full bg-blue-50/50 border border-blue-100 text-blue-950 px-2 py-3 pl-8 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {POPULAR_SKILLS.map((sk) => (
                      <option key={sk} value={sk}>{sk}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-extrabold text-purple-700 uppercase tracking-wider block">Skill I Want Learn</label>
                <div className="relative">
                  <BookOpen className="absolute left-2.5 top-3.5 text-purple-400" size={14} />
                  <select
                    value={regToLearn}
                    onChange={(e) => setRegToLearn(e.target.value)}
                    className="w-full bg-purple-50/50 border border-purple-100 text-purple-950 px-2 py-3 pl-8 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {POPULAR_SKILLS.map((sk) => (
                      <option key={sk} value={sk}>{sk}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-teal-500/10 hover:from-emerald-700 hover:to-teal-600 active:from-emerald-800 active:to-teal-700 disabled:opacity-50 transition-all text-sm flex items-center justify-center space-x-1 mt-2"
            >
              <span>{loading ? "Creating swap card..." : "Register Swap Profile"}</span>
            </button>
          </form>
        )}

        {/* Tab FORGOT PASSWORD RESET */}
        {activeTab === "forgot" && (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <p className="text-xs text-slate-500 leading-normal bg-gray-50 p-3.5 border border-gray-100 rounded-xl">
              We understand. Enter your registered email address along with your desired new password, and our simulated MySQL staging platform will execute an atomic transaction updating your security PIN!
            </p>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-widest block">Registered Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 text-gray-400" size={16} />
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 px-4 py-3 pl-10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
                  placeholder="alice@skillswap.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-widest block">Desired Password PIN</label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-3.5 text-gray-400" size={16} />
                <input
                  type="password"
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 px-4 py-3 pl-10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
                  placeholder="Type new secure code"
                  required
                />
              </div>
            </div>

            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setActiveTab("login")}
                className="flex-1 py-3 text-xs font-bold text-gray-600 bg-gray-150 rounded-xl hover:bg-gray-200 transition-all border border-gray-200 text-center"
              >
                Back to Login
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 text-white text-xs font-bold py-3 rounded-xl shadow transition-all flex items-center justify-center space-x-1"
              >
                <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
                <span>{loading ? "Re-binding..." : "Set New Pass"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
