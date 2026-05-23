import React, { useState, useEffect } from "react";
import DeveloperPortal from "./components/DeveloperPortal";
import LoginRegisterView from "./components/LoginRegisterView";
import UserDashboardView from "./components/UserDashboardView";
import AdminDashboardView from "./components/AdminDashboardView";
import { Sun, Moon, ShieldAlert, Sparkles, Terminal, BookOpen, LogOut, Code, UserCheck } from "lucide-react";

export default function App() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"platform" | "devHub">("platform");
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Load user from session state on startup if exists
  useEffect(() => {
    const cached = localStorage.getItem("skillswap_user");
    if (cached) {
      try {
        setCurrentUser(JSON.parse(cached));
      } catch (err) {}
    }
  }, []);

  const handleLoginSuccess = (userPayload: any) => {
    setCurrentUser(userPayload);
    localStorage.setItem("skillswap_user", JSON.stringify(userPayload));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("skillswap_user");
    setActiveTab("platform");
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-800"
    } font-sans`}>
      
      {/* Global Navigation Header Card */}
      <header className={`border-b transition-colors shadow-sm sticky top-0 z-40 ${
        darkMode ? "bg-slate-900/90 border-slate-800 backdrop-blur" : "bg-white/90 border-gray-100 backdrop-blur"
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3.5">
            <div className="p-2 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl text-white shadow-md shadow-indigo-150">
              <BookOpen size={18} />
            </div>
            <div>
              <span className="text-[10px] font-black tracking-widest text-indigo-600 uppercase block">VIVA & PLATFORM HUB</span>
              <strong className="text-sm font-black text-gray-900 tracking-tight">Smart Skill Swap</strong>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="hidden md:flex items-center space-x-1 bg-slate-100 rounded-xl p-1 ml-6 border border-gray-200">
            <button
              onClick={() => setActiveTab("platform")}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === "platform" ? "bg-white text-indigo-700 shadow-sm" : "text-gray-500 hover:text-gray-900"
              }`}
            >
              <Sparkles size={13} className="text-yellow-500" />
              <span>Interactive Platform</span>
            </button>
            <button
              onClick={() => setActiveTab("devHub")}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === "devHub" ? "bg-white text-blue-700 shadow-sm" : "text-gray-500 hover:text-gray-900"
              }`}
            >
              <Code size={13} className="text-blue-500" />
              <span>Java Swing & MySQL Codebase</span>
            </button>
          </div>

          {/* Right Area Widgets */}
          <div className="flex items-center space-x-3">
            {/* Quick Dark Mode Toggler */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 hover:bg-slate-150 rounded-xl text-gray-500 transition-colors"
              title="Toggle screen theme mode"
            >
              {darkMode ? <Sun size={18} className="text-yellow-400" /> : <Moon size={18} />}
            </button>

            {currentUser ? (
              <div className="flex items-center space-x-3 pl-3 border-l border-gray-150">
                <div className="hidden sm:block text-right">
                  <span className="text-xs font-black text-gray-900 block">{currentUser.name}</span>
                  <span className="text-[9px] font-sans font-bold text-gray-400 uppercase tracking-widest leading-none">
                    {currentUser.role} ROLE
                  </span>
                </div>
                <img 
                  src={currentUser.profilePhoto || "https://api.dicebear.com/7.x/avataaars/svg?seed=Alice"} 
                  alt="Avatar" 
                  className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 shrink-0" 
                />
                
                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  title="Sign out securely"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <span className="text-[10px] text-gray-400 font-extrabold uppercase font-sans tracking-wide">
                Secure Offline Mode
              </span>
            )}
          </div>
        </div>

        {/* Mobile menu bar quick switches */}
        <div className="flex sm:hidden border-t border-gray-100 bg-slate-50 justify-around text-center py-2 text-xs font-medium">
          <button 
            onClick={() => setActiveTab("platform")}
            className={`flex-1 flex flex-col items-center py-1 border-r border-gray-150 ${activeTab === "platform" ? "text-indigo-600 font-bold" : "text-gray-500"}`}
          >
            <Sparkles size={14} className="mb-0.5 text-yellow-500" />
            <span>App Platform</span>
          </button>
          <button 
            onClick={() => setActiveTab("devHub")}
            className={`flex-1 flex flex-col items-center py-1 ${activeTab === "devHub" ? "text-blue-600 font-bold" : "text-gray-500"}`}
          >
            <Code size={14} className="mb-0.5 text-blue-500" />
            <span>Developer Codebase</span>
          </button>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="px-4 py-6 max-w-7xl mx-auto">
        
        {/* VIEW 1: Smart Developer Portal containing all code parameters */}
        {activeTab === "devHub" && (
          <div className="py-2 animate-fadeIn">
            <DeveloperPortal />
          </div>
        )}

        {/* VIEW 2: The Core Application Platform */}
        {activeTab === "platform" && (
          <div className="py-2 animate-fadeIn">
            {currentUser ? (
              // If logged-in, route to user specific layouts
              currentUser.role === "Admin" ? (
                <AdminDashboardView adminUser={currentUser} onLogout={handleLogout} />
              ) : (
                <UserDashboardView currentUser={currentUser} onLogout={handleLogout} darkMode={darkMode} />
              )
            ) : (
              // Centered log in or signup pane
              <div className="flex flex-col items-center justify-center py-10">
                <div className="mb-6 text-center max-w-sm">
                  <span className="bg-blue-100 text-blue-800 text-[9px] uppercase tracking-widest font-extrabold px-2.5 py-1 rounded-full border border-blue-200">
                    Smart Education & Exchange
                  </span>
                  <h3 className="text-xl font-bold mt-3 text-gray-900 leading-tight">Welcome to Smart Skill Swap</h3>
                  <p className="text-xs text-gray-500 mt-1 leading-normal">
                    Sign in with either student presets (Alice / Bob) or Admin credentials, or configure a brand new swap profile to test the smart matching engine.
                  </p>
                </div>
                <LoginRegisterView onLoginSuccess={handleLoginSuccess} />
              </div>
            )}
          </div>
        )}

      </main>

      {/* Humble Footer in lockstep with instructions */}
      <footer className="max-w-7xl mx-auto px-6 py-10 border-t border-gray-150 text-center font-sans space-y-2">
        <p className="text-xs text-slate-400 font-bold tracking-tight">Smart Skill Swap Platform — Lab & Viva Resource Center</p>
        <p className="text-[10px] text-slate-500 leading-normal max-w-md mx-auto">
          Built using a highly modular full-stack configuration. This solution integrates real Java source code models, cascading MySQL schemas, auto-calculated triggers, and live interactive database compile terminals.
        </p>
      </footer>

    </div>
  );
}
