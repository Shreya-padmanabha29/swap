import React, { useState, useEffect } from "react";
import { Users, BookOpen, Clock, Activity, Star, AlertTriangle, ShieldCheck, Mail, Megaphone, Trash, Ban, Plus, Video, CheckCircle } from "lucide-react";

interface AdminProps {
  onLogout: () => void;
  adminUser: any;
}

export default function AdminDashboardView({ onLogout, adminUser }: AdminProps) {
  // Analytical metrics
  const [metrics, setMetrics] = useState<any>({
    totalUsers: 0,
    activeMembersCount: 0,
    skillsCount: 0,
    totalSess: 0,
    completedSessions: 0,
    reports: []
  });

  // Database arrays
  const [usersList, setUsersList] = useState<any[]>([]);
  const [skillsList, setSkillsList] = useState<any[]>([]);
  const [feedbackList, setFeedbackList] = useState<any[]>([]);

  // Modals / forms states
  const [broadcastTitle, setBroadcastTitle] = useState<string>("");
  const [broadcastMsg, setBroadcastMsg] = useState<string>("");

  const [newSkillName, setNewSkillName] = useState<string>("");
  const [newSkillCategory, setNewSkillCategory] = useState<string>("Development");
  const [newSkillDifficulty, setNewSkillDifficulty] = useState<string>("Beginner");

  const [newVideoTitle, setNewVideoTitle] = useState<string>("");
  const [newVideoSkill, setNewVideoSkill] = useState<string>("");
  const [newVideoUrl, setNewVideoUrl] = useState<string>("");

  const [alertMsg, setAlertMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadAdminMetadata = async () => {
    try {
      // 1. Fetch Admin Reports count
      const resReport = await fetch("/api/admin/reports");
      const dataReport = await resReport.json();
      setMetrics(dataReport);

      // 2. Fetch all Users list
      const resUsers = await fetch("/api/db/run-query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sql: "SELECT * FROM Users" })
      });
      const dataUsers = await resUsers.json();
      if (dataUsers.rows) {
        setUsersList(dataUsers.rows);
      }

      // 3. Fetch all Skills list
      const resSkills = await fetch("/api/skills");
      const dataSkills = await resSkills.json();
      setSkillsList(dataSkills);

      if (dataSkills.length > 0 && !newVideoSkill) {
        setNewVideoSkill(dataSkills[0].name);
      }

      // 4. Fetch all feedback reviews
      const resFeed = await fetch("/api/db/run-query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sql: "SELECT * FROM Feedback" })
      });
      const dataFeed = await resFeed.json();
      if (dataFeed.rows) {
        setFeedbackList(dataFeed.rows);
      }

    } catch (err) {
      console.error("Failed loading administrator data panels:", err);
    }
  };

  useEffect(() => {
    loadAdminMetadata();
  }, []);

  const sendAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastMsg) return;
    setAlertMsg(null);

    try {
      const res = await fetch("/api/admin/announcement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: broadcastTitle, message: broadcastMsg })
      });
      const data = await res.json();
      if (res.ok) {
        setAlertMsg({ type: "success", text: "Global System Announcement broadcasted to all swappers!" });
        setBroadcastTitle("");
        setBroadcastMsg("");
        loadAdminMetadata();
      } else {
        setAlertMsg({ type: "error", text: data.error || "Announcement post failed." });
      }
    } catch (err) {
      setAlertMsg({ type: "error", text: "Comm check fail." });
    }
  };

  const handleBanUser = async (userId: number, currentBanned: boolean) => {
    setAlertMsg(null);
    try {
      const res = await fetch("/api/admin/ban", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ban: !currentBanned })
      });
      const data = await res.json();
      if (res.ok) {
        setAlertMsg({
          type: "success",
          text: `User Account ${data.user.name} was successfully ${currentBanned ? "re-activated" : "suspended"}.`
        });
        loadAdminMetadata();
      } else {
        setAlertMsg({ type: "error", text: data.error || "Failed updates." });
      }
    } catch (err) {
      setAlertMsg({ type: "error", text: "Failed endpoint." });
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName) return;
    setAlertMsg(null);

    try {
      const res = await fetch("/api/admin/add-skill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newSkillName,
          category: newSkillCategory,
          difficulty: newSkillDifficulty
        })
      });
      const data = await res.json();

      if (res.ok) {
        setAlertMsg({ type: "success", text: `New Swap Skill "${newSkillName}" cataloged successfully.` });
        setNewSkillName("");
        loadAdminMetadata();
      } else {
        setAlertMsg({ type: "error", text: data.error || "Failed compiling skill item." });
      }
    } catch (err) {
      setAlertMsg({ type: "error", text: "Fail network check." });
    }
  };

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVideoTitle || !newVideoUrl) return;
    setAlertMsg(null);

    try {
      const res = await fetch("/api/admin/add-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newVideoTitle,
          skill: newVideoSkill,
          url: newVideoUrl
        })
      });
      const data = await res.json();
      if (res.ok) {
        setAlertMsg({ type: "success", text: `Educational lesson "${newVideoTitle}" listed inside courses!` });
        setNewVideoTitle("");
        setNewVideoUrl("");
        loadAdminMetadata();
      } else {
        setAlertMsg({ type: "error", text: data.error || "Failed mapping lesson." });
      }
    } catch (err) {
       setAlertMsg({ type: "error", text: "Comm check fail." });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-6">
      {/* Admin header */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-6 mb-8 gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="text-blue-500" size={24} />
            <h1 className="text-2xl font-black text-white tracking-tight">Root Admin Control Console</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            System Admin: <span className="text-blue-400 font-bold">{adminUser.name}</span> | Server Mode: Real-time Multi-User
          </p>
        </div>
        <button
          onClick={onLogout}
          className="bg-slate-800 hover:bg-red-950 border border-slate-700 hover:border-red-900 text-slate-300 hover:text-red-200 font-bold px-4 py-2.5 rounded-xl transition-all text-xs"
        >
          Sign-out Security Close
        </button>
      </div>

      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Status Alerts */}
        {alertMsg && (
          <div className={`p-4 rounded-xl text-xs font-semibold flex items-center space-x-2 animate-bounce ${
            alertMsg.type === "success" 
              ? "bg-emerald-950/75 border border-emerald-800 text-emerald-300"
              : "bg-red-950/75 border border-red-800 text-red-300"
          }`}>
            <CheckCircle size={16} />
            <span>{alertMsg.text}</span>
          </div>
        )}

        {/* Analytics bento grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center space-x-4">
            <div className="p-3 bg-blue-950/50 rounded-xl text-blue-500">
              <Users size={20} />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Swappers</span>
              <span className="text-xl font-extrabold text-white">{metrics.totalUsers}</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center space-x-4">
            <div className="p-3 bg-purple-950/50 rounded-xl text-purple-500">
              <Activity size={20} />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Daily Active</span>
              <span className="text-xl font-extrabold text-white">{metrics.activeMembersCount}</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center space-x-4">
            <div className="p-3 bg-amber-950/50 rounded-xl text-amber-500">
              <BookOpen size={20} />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Skills</span>
              <span className="text-xl font-extrabold text-white">{metrics.skillsCount}</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center space-x-4">
            <div className="p-3 bg-emerald-950/50 rounded-xl text-emerald-500">
              <Clock size={20} />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Sessions</span>
              <span className="text-xl font-extrabold text-white">{metrics.totalSess}</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center space-x-4 col-span-2 lg:col-span-1">
            <div className="p-3 bg-teal-950/50 rounded-xl text-teal-400">
              <Star size={20} />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Exchanges Done</span>
              <span className="text-xl font-extrabold text-white">{metrics.completedSessions}</span>
            </div>
          </div>
        </div>

        {/* User list management pane */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-lg font-extrabold tracking-tight text-white">Registered Multi-User Catalog</h3>
              <p className="text-xs text-slate-400">Suspend violating users or inspect academic metrics immediately.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/40 text-slate-400 font-bold uppercase">
                  <th className="p-3">ID</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email Address</th>
                  <th className="p-3">Streak</th>
                  <th className="p-3">XP Points</th>
                  <th className="p-3">Role</th>
                  <th className="p-3 text-right">Moderations</th>
                </tr>
              </thead>
              <tbody>
                {usersList.map((user) => (
                  <tr key={user.user_id} className="border-b border-slate-800/50 hover:bg-slate-800/10 text-slate-300">
                    <td className="p-3 font-semibold text-slate-500">{user.user_id}</td>
                    <td className="p-3 font-semibold text-white">{user.name}</td>
                    <td className="p-3 text-slate-450">{user.email}</td>
                    <td className="p-3 text-amber-500">🔥 {user.streak_days || 0}</td>
                    <td className="p-3 text-blue-400">✦ {user.xp_points || 0} XP</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        user.role === "Admin" 
                          ? "bg-blue-900/50 text-blue-300 border border-blue-700" 
                          : user.role === "Suspended"
                          ? "bg-red-950/80 text-red-400 border border-red-900 animate-pulse"
                          : "bg-slate-850 text-slate-400 border border-slate-700"
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {user.role !== "Admin" ? (
                        <button
                          onClick={() => handleBanUser(user.user_id, user.role === "Suspended")}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                            user.role === "Suspended"
                              ? "bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800"
                              : "bg-red-950/70 hover:bg-red-900 text-red-300 border border-red-900"
                          }`}
                        >
                          {user.role === "Suspended" ? "Activate User" : "Suspend Account"}
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-500">Main Admin</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Panel grid: Broadcasts and Adding Elements */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Form 1: Global System Broadcaster */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2 mb-3">
                <Megaphone className="text-blue-500" size={18} />
                <h4 className="text-base font-extrabold text-white">Broadcast Announcement</h4>
              </div>
              <p className="text-xs text-slate-400 leading-normal mb-5">
                Dispatch simulated live banners instantly to the notification inbox screens of all registered swappers in the system.
              </p>
            </div>

            <form onSubmit={sendAnnouncement} className="space-y-4">
              <input
                type="text"
                value={broadcastTitle}
                onChange={(e) => setBroadcastTitle(e.target.value)}
                placeholder="Announcement Title"
                className="w-full bg-slate-950 border border-slate-850 px-3.5 py-2.5 rounded-lg text-xs placeholder-slate-500 focus:outline-none focus:border-blue-500 text-white"
                required
              />
              <textarea
                value={broadcastMsg}
                onChange={(e) => setBroadcastMsg(e.target.value)}
                placeholder="Alert text content..."
                rows={4}
                className="w-full bg-slate-950 border border-slate-850 px-3.5 py-2.5 rounded-lg text-xs placeholder-slate-500 focus:outline-none focus:border-blue-500 text-white"
                required
              ></textarea>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold py-2.5 rounded-lg text-xs transition-colors flex items-center justify-center space-x-1.5"
              >
                <Megaphone size={14} />
                <span>Publish Broadcast</span>
              </button>
            </form>
          </div>

          {/* Form 2: Add Skill Topic */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2 mb-3">
                <Plus className="text-emerald-500" size={18} />
                <h4 className="text-base font-extrabold text-white">Add New Skill Topic</h4>
              </div>
              <p className="text-xs text-slate-400 leading-normal mb-5">
                Catalog a new scientific, design or developmental subject in 3NF Skills table. Users can select this to Teach/Learn.
              </p>
            </div>

            <form onSubmit={handleAddSkill} className="space-y-4">
              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">SKILL SUBJECT NAME</label>
                <input
                  type="text"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  placeholder="E.g. React & TypeScript"
                  className="w-full bg-slate-950 border border-slate-850 px-3.5 py-2.5 rounded-lg text-xs placeholder-slate-500 focus:outline-none focus:border-blue-500 text-white"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] text-slate-400 font-bold block mb-1">CATEGORY</label>
                  <select
                    value={newSkillCategory}
                    onChange={(e) => setNewSkillCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2.5 rounded-lg text-xs focus:outline-none text-white font-sans"
                  >
                    <option value="Development">Development</option>
                    <option value="Design">Design</option>
                    <option value="Communication">Communication</option>
                    <option value="Gaming">Gaming</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 font-bold block mb-1">DIFFICULTY</label>
                  <select
                    value={newSkillDifficulty}
                    onChange={(e) => setNewSkillDifficulty(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2.5 rounded-lg text-xs focus:outline-none text-white font-sans"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold py-2.5 rounded-lg text-xs transition-colors flex items-center justify-center space-x-1.5"
              >
                <Plus size={14} />
                <span>Register Skill Entity</span>
              </button>
            </form>
          </div>

          {/* Form 3: Add Video Lesson */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2 mb-3">
                <Video className="text-purple-500" size={18} />
                <h4 className="text-base font-extrabold text-white">Deploy Video Course</h4>
              </div>
              <p className="text-xs text-slate-400 leading-normal mb-5">
                Upload video lectures (YouTube links supported) associated with a skill category to expand student learning options.
              </p>
            </div>

            <form onSubmit={handleAddVideo} className="space-y-4">
              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">LESSON TITLE</label>
                <input
                  type="text"
                  value={newVideoTitle}
                  onChange={(e) => setNewVideoTitle(e.target.value)}
                  placeholder="E.g. Learn Hooks and Effects"
                  className="w-full bg-slate-950 border border-slate-850 px-3.5 py-2.5 rounded-lg text-xs placeholder-slate-500 focus:outline-none focus:border-blue-500 text-white"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] text-slate-400 font-bold block mb-1">ASSOCIATED SKILL</label>
                  <select
                    value={newVideoSkill}
                    onChange={(e) => setNewVideoSkill(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2.5 rounded-lg text-xs focus:outline-none text-white font-sans"
                  >
                    {skillsList.map((s) => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 font-bold block mb-1">VIDEO EMBED LINK</label>
                  <input
                    type="text"
                    value={newVideoUrl}
                    onChange={(e) => setNewVideoUrl(e.target.value)}
                    placeholder="https://youtube..."
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2.5 rounded-lg text-xs placeholder-slate-500 focus:outline-none focus:border-blue-500 text-white"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white font-bold py-2.5 rounded-lg text-xs transition-colors flex items-center justify-center space-x-1.5"
              >
                <Video size={14} />
                <span>Upload Lesson</span>
              </button>
            </form>
          </div>

        </div>

        {/* Feedback inspectors logs */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Star className="text-amber-500" size={20} />
            <h4 className="text-base font-extrabold text-white">System Tutoring Rating Audits</h4>
          </div>

          {feedbackList.length === 0 ? (
            <p className="text-xs text-slate-500 font-mono italic">No reviews completed by users yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {feedbackList.map((f, i) => (
                <div key={i} className="bg-slate-950 border border-slate-850 rounded-xl p-4 space-y-2.5 font-sans relative">
                  <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                    <div>
                      <span className="text-xs font-bold text-white block">Tutor Recipient: {f.to_name || f.to_user_name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">From Learner: {f.from_name || f.from_user_name}</span>
                    </div>
                    <span className="bg-amber-950 text-amber-400 font-mono text-xs px-2.5 py-1 rounded-full font-bold border border-amber-900">
                      ★ {f.avg || f.overall_rating} / 5
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-400">
                    <div>Teaching Quality: <span className="text-white font-semibold">{f.quality || f.teaching_quality}</span></div>
                    <div>Punctuality Index: <span className="text-white font-semibold">{f.punct || f.punctuality}</span></div>
                    <div>Communication: <span className="text-white font-semibold">{f.comm || f.communication}</span></div>
                    <div>Expertise Level: <span className="text-white font-semibold">{f.know || f.skill_knowledge}</span></div>
                  </div>

                  <p className="text-xs text-slate-300 italic border-t border-slate-900 pt-2 bg-slate-900/10 p-2.5 rounded rounded-t-none">
                    "{f.comments}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
