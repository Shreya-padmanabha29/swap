import React, { useState, useEffect } from "react";
import { 
  Flame, Clock, Sparkles, Star, BookOpen, MessageSquare, Calendar, ChevronRight,
  Bell, Play, CheckCircle2, ThumbsUp, Filter, Save, Plus, X, Award, ChevronDown, Check
} from "lucide-react";
import DetailedSkillPage from "./DetailedSkillPage";

interface UserDashboardProps {
  onLogout: () => void;
  currentUser: any;
  darkMode: boolean;
}

export default function UserDashboardView({ onLogout, currentUser, darkMode }: UserDashboardProps) {
  // Local user state retrieved from DB
  const [user, setUser] = useState<any>(currentUser);
  
  // Dashboard lists
  const [skillsList, setSkillsList] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [userProgress, setUserProgress] = useState<any[]>([]);
  const [selectedSkillPage, setSelectedSkillPage] = useState<any>(null);

  // Skill Management
  const [tempTeach, setTempTeach] = useState<string>("");
  const [tempLearn, setTempLearn] = useState<string>("");

  // Video center state
  const [playingVideo, setPlayingVideo] = useState<any>(null);
  const [videoNotes, setVideoNotes] = useState<string>("");
  const [videoRating, setVideoRating] = useState<number>(5);

  // Scheduling states
  const [schedulingMatch, setSchedulingMatch] = useState<any>(null);
  const [schedDate, setSchedDate] = useState<string>("2026-05-25");
  const [schedStart, setSchedStart] = useState<string>("18:00");
  const [schedEnd, setSchedEnd] = useState<string>("19:00");
  const [schedSkill, setSchedSkill] = useState<string>("");
  const [schedMentor, setSchedMentor] = useState<number>(0);

  // Messaging States
  const [chattingPeer, setChattingPeer] = useState<any>(null); // { id, name }
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [newMsgText, setNewMsgText] = useState<string>("");

  // Feedback evaluation state
  const [feedbackSession, setFeedbackSession] = useState<any>(null);
  const [feedQ, setFeedQ] = useState<number>(5);
  const [feedC, setFeedC] = useState<number>(5);
  const [feedP, setFeedP] = useState<number>(5);
  const [feedK, setFeedK] = useState<number>(5);
  const [feedComment, setFeedComment] = useState<string>("");

  // Filters state
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterDifficulty, setFilterDifficulty] = useState<string>("All");

  // Notification toggle
  const [showNotifPanel, setShowNotifPanel] = useState<boolean>(false);
  const [alertBanner, setAlertBanner] = useState<string | null>(null);

  // Initialize data loading
  const loadDashboardData = async () => {
    try {
      // 1. Re-fetch user profile for updated XP and hours
      const resU = await fetch("/api/db/run-query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sql: `SELECT * FROM Users WHERE id = ${user.id}` })
      });
      const dataU = await resU.json();
      if (dataU.rows && dataU.rows.length > 0) {
        const row = dataU.rows[0];
        setUser({
          ...user,
          streak: row.streak !== undefined ? row.streak : (row.streak_days !== undefined ? row.streak_days : user.streak),
          totalHours: row.totalHours !== undefined ? row.totalHours : (row.total_hours !== undefined ? row.total_hours : user.totalHours),
          progressPercent: row.progressPercent !== undefined ? row.progressPercent : (row.progress_percent !== undefined ? row.progress_percent : user.progressPercent),
          xpPoints: row.xpPoints !== undefined ? row.xpPoints : (row.xp_points !== undefined ? row.xp_points : user.xpPoints),
          skillsToTeach: row.skillsToTeach ? (typeof row.skillsToTeach === "string" ? JSON.parse(row.skillsToTeach) : row.skillsToTeach) : user.skillsToTeach,
          skillsToLearn: row.skillsToLearn ? (typeof row.skillsToLearn === "string" ? JSON.parse(row.skillsToLearn) : row.skillsToLearn) : user.skillsToLearn
        });
      }

      // 2. Load globally available Skills catalog
      const resS = await fetch("/api/skills");
      const dataS = await resS.json();
      setSkillsList(dataS);

      // 3. Re-read swap matches (simulated join algorithm executed on backend)
      const resM = await fetch(`/api/matches/${user.id}`);
      const dataM = await resM.json();
      setMatches(dataM);

      // 4. Fetch exchange session logs
      const resSessions = await fetch(`/api/sessions/user/${user.id}`);
      const dataSess = await resSessions.json();
      setSessions(dataSess);

      // 5. Fetch course training videos catalog
      const resV = await fetch("/api/videos");
      const dataV = await resV.json();
      setVideos(dataV);

      // 6. Fetch user achievements log
      const resAch = await fetch(`/api/achievements/${user.id}`);
      const dataAch = await resAch.json();
      setAchievements(dataAch);

      // 7. Read notifications
      const resN = await fetch(`/api/notifications/${user.id}`);
      const dataN = await resN.json();
      setNotifications(dataN);

      // 8. Fetch user progress
      const resProg = await fetch(`/api/progress/${user.id}`);
      const dataProg = await resProg.json();
      setUserProgress(dataProg);

    } catch (err) {
      console.error("Dashboard failed loading metadata endpoints:", err);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user.id]);

  // Handle auto-refresh interval for chats and notifications
  useEffect(() => {
    const timer = setInterval(() => {
      if (chattingPeer) loadChatHistory(chattingPeer.id);
      loadNotificationsOnly();
    }, 4500);
    return () => clearInterval(timer);
  }, [chattingPeer]);

  const loadNotificationsOnly = async () => {
    try {
      const resN = await fetch(`/api/notifications/${user.id}`);
      const dataN = await resN.json();
      setNotifications(dataN);
    } catch (e) {}
  };

  const loadChatHistory = async (peerId: number) => {
    try {
      const res = await fetch(`/api/messages/${user.id}/${peerId}`);
      const data = await res.json();
      setChatMessages(data);
    } catch (e) {}
  };

  const handleOpenConversation = (peerId: number, peerName: string) => {
    setChattingPeer({ id: peerId, name: peerName });
    loadChatHistory(peerId);
  };

  const submitChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMsgText.trim() || !chattingPeer) return;

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderId: user.id,
          receiverId: chattingPeer.id,
          content: newMsgText
        })
      });
      if (res.ok) {
        setNewMsgText("");
        loadChatHistory(chattingPeer.id);
      }
    } catch (e) {}
  };

  const saveSkillSwapPortfolio = async () => {
    if (!tempTeach && !tempLearn) return;
    
    const teachArr = tempTeach ? tempTeach.split(",").map(s => s.trim()) : user.skillsToTeach;
    const learnArr = tempLearn ? tempLearn.split(",").map(s => s.trim()) : user.skillsToLearn;

    try {
      const res = await fetch("/api/skills/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          skillsToTeach: teachArr,
          skillsToLearn: learnArr
        })
      });
      if (res.ok) {
        setAlertBanner("Swapping Skill Portfolio updated successfully!");
        setTempTeach("");
        setTempLearn("");
        loadDashboardData();
        setTimeout(() => setAlertBanner(null), 3000);
      }
    } catch (e) {}
  };

  const submitSessionSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedulingMatch) return;

    try {
      const isMeMentor = schedMentor === user.id;
      const mentorId = isMeMentor ? user.id : (user.id === schedulingMatch.user_a_id ? schedulingMatch.user_b_id : schedulingMatch.user_a_id);
      const learnerId = isMeMentor ? (user.id === schedulingMatch.user_a_id ? schedulingMatch.user_b_id : schedulingMatch.user_a_id) : user.id;
      const teachSkill = schedSkill || (user.id === schedulingMatch.user_a_id ? schedulingMatch.skill_teach : schedulingMatch.skill_learn);

      const res = await fetch("/api/sessions/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchId: schedulingMatch.id,
          mentorId,
          learnerId,
          skill: teachSkill,
          date: schedDate,
          startTime: schedStart,
          endTime: schedEnd
        })
      });

      if (res.ok) {
        setAlertBanner("Peer Swap scheduled! Auto-calculate duration completed by trigger.");
        setSchedulingMatch(null);
        loadDashboardData();
        setTimeout(() => setAlertBanner(null), 3500);
      } else {
        const d = await res.json();
        alert(`Schedule error: ${d.error}`);
      }
    } catch (e) {}
  };

  const handleUpdateSessionStatus = async (sessionId: number, nextStatus: "Ongoing" | "Completed" | "Cancelled") => {
    try {
      const res = await fetch(`/api/sessions/${sessionId}/update-status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        const data = await res.json();
        setAlertBanner(`Swap Status updated with state: [${nextStatus}].`);
        
        if (nextStatus === "Completed") {
          // Open standard rating form immediately
          const isTutor = data.session.mentor_id === user.id;
          const targetToRate = isTutor ? data.session.learner_id : data.session.mentor_id;
          const targetToName = isTutor ? data.session.learner_name : data.session.mentor_name;
          
          setFeedbackSession({
            id: sessionId,
            toId: targetToRate,
            toName: targetToName
          });
        }

        loadDashboardData();
        setTimeout(() => setAlertBanner(null), 3000);
      }
    } catch (err) {}
  };

  const submitFeedbackRating = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackSession) return;

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: feedbackSession.id,
          from_user_id: user.id,
          to_user_id: feedbackSession.toId,
          teaching_quality: feedQ,
          communication: feedC,
          punctuality: feedP,
          skill_knowledge: feedK,
          comments: feedComment
        })
      });

      if (res.ok) {
        setFeedbackSession(null);
        setFeedComment("");
        setAlertBanner("Review logged! Tutor evaluation complete.");
        loadDashboardData();
        setTimeout(() => setAlertBanner(null), 3000);
      }
    } catch(err) {}
  };

  const watchVideoStateLogger = async () => {
    if (!playingVideo) return;
    try {
      const res = await fetch("/api/progress/watch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          videoId: playingVideo.id,
          watchTime: 600, // Complete watch seconds emulation
          completed: true,
          notes: videoNotes,
          rating: videoRating
        })
      });
      if (res.ok) {
        setAlertBanner(`Finished training! Swapper XP Points and completion ratios updated.`);
        setPlayingVideo(null);
        setVideoNotes("");
        loadDashboardData();
        setTimeout(() => setAlertBanner(null), 3500);
      }
    } catch (err) {}
  };

  const handleMarkNotificationRead = async (notifId: number) => {
    try {
      await fetch(`/api/notifications/${notifId}/read`, { method: "POST" });
      loadNotificationsOnly();
    } catch (e) {}
  };

  // Filter video playlist by keywords and level
  const filteredVideos = videos.filter((vid) => {
    const queryMatch = vid.title.toLowerCase().includes(searchQuery.toLowerCase()) || vid.skill.toLowerCase().includes(searchQuery.toLowerCase());
    return queryMatch;
  });

  const unreadNotifs = notifications.filter(n => !n.read);

  if (selectedSkillPage) {
    return (
      <div className={`font-sans min-h-screen pb-12 transition-colors duration-300 ${
        darkMode ? "bg-slate-900 text-slate-100" : "bg-slate-50 text-slate-900"
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
          <DetailedSkillPage
            skill={selectedSkillPage}
            user={user}
            videos={videos}
            matches={matches}
            sessions={sessions}
            userProgress={userProgress}
            onClose={() => {
              setSelectedSkillPage(null);
              loadDashboardData();
            }}
            onWatchComplete={async (videoId, notes, rating) => {
              const res = await fetch("/api/progress/watch", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  userId: user.id,
                  videoId,
                  watchTime: 600,
                  completed: true,
                  notes,
                  rating
                })
              });
              if (res.ok) {
                const resP = await fetch(`/api/progress/${user.id}`);
                const dataP = await resP.json();
                setUserProgress(dataP);
                loadDashboardData();
              }
            }}
            onBookSession={(match, skillName, mentorId) => {
              setSchedulingMatch(match);
              setSchedSkill(skillName);
              setSchedMentor(mentorId);
              setSelectedSkillPage(null);
            }}
            onStartChat={(peerId, name) => {
              handleOpenConversation(peerId, name);
              setSelectedSkillPage(null);
            }}
            darkMode={darkMode}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`font-sans min-h-screen pb-12 transition-colors duration-300 ${
      darkMode ? "bg-slate-900 text-slate-100" : "bg-slate-50 text-slate-900"
    }`}>
      
      {/* Dynamic Success Alert Banner */}
      {alertBanner && (
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold p-3 text-center text-xs tracking-medium animate-pulse fixed top-0 left-0 w-full z-50 shadow-md">
          🎉 {alertBanner}
        </div>
      )}

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">

        {/* Personalized Welcome Stats Header inspired by Byju's */}
        <div className={`p-6 sm:p-8 rounded-3xl border transition-all relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6 ${
          darkMode ? "bg-slate-800 border-slate-700 shadow-slate-950/20 shadow-lg" : "bg-white border-blue-50 shadow-xl shadow-blue-100/50"
        }`}>
          <div className="flex items-center space-x-4">
            <img 
              src={user.profilePhoto || "https://api.dicebear.com/7.x/avataaars/svg?seed=Alice"} 
              alt="Profile" 
              className="w-16 h-16 rounded-2xl bg-indigo-50 p-1 border-2 border-indigo-400"
            />
            <div>
              <span className="text-blue-500 font-extrabold text-[10px] tracking-widest uppercase block">Continue learning</span>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">{user.name}</h2>
              <p className="text-xs text-gray-500 mt-1 flex items-center">
                <Sparkles size={12} className="text-amber-500 mr-1" />
                Rank: Intermediate Swapper Expert
              </p>
            </div>
          </div>

          {/* Core Analytics Cards */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 w-full md:w-auto">
            
            {/* Streak card */}
            <div className={`px-4 py-3 rounded-2xl flex items-center space-x-3 shrink-0 ${
              darkMode ? "bg-slate-900/60 text-slate-100" : "bg-orange-50 text-orange-950"
            }`}>
              <div className="p-2 bg-orange-100 rounded-xl text-orange-600 animate-pulse">
                <Flame size={20} className="fill-orange-500" />
              </div>
              <div>
                <span className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wide block">Daily Streak</span>
                <span className="text-base font-black">{user.streak || 1} Days</span>
              </div>
            </div>

            {/* Swapping Hours */}
            <div className={`px-4 py-3 rounded-2xl flex items-center space-x-3 shrink-0 ${
              darkMode ? "bg-slate-900/60 text-slate-100" : "bg-blue-50 text-blue-950"
            }`}>
              <div className="p-2 bg-blue-100 rounded-xl text-blue-600">
                <Clock size={20} />
              </div>
              <div>
                <span className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wide block">Hours Swaped</span>
                <span className="text-base font-black">{user.totalHours || "0"} hrs</span>
              </div>
            </div>

            {/* XP Points */}
            <div className={`px-4 py-3 rounded-2xl flex items-center space-x-3 shrink-0 ${
              darkMode ? "bg-slate-900/60 text-slate-100" : "bg-purple-50 text-purple-950"
            }`}>
              <div className="p-2 bg-purple-100 rounded-xl text-purple-600">
                <Award size={20} />
              </div>
              <div>
                <span className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wide block">Swapper Points</span>
                <span className="text-base font-black text-purple-600">{user.xpPoints || 50} XP</span>
              </div>
            </div>

            {/* Notification Bell */}
            <div className="relative ml-auto sm:ml-0">
              <button
                onClick={() => setShowNotifPanel(!showNotifPanel)}
                className={`p-3 rounded-2xl border transition-colors ${
                  darkMode ? "bg-slate-900/60 border-slate-700 text-slate-300 hover:bg-slate-850" : "bg-white border-gray-150 text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Bell size={20} className={unreadNotifs.length > 0 ? "text-indigo-600 animate-swing" : ""} />
                {unreadNotifs.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce">
                    {unreadNotifs.length}
                  </span>
                )}
              </button>

              {/* Notification dropdown drop */}
              {showNotifPanel && (
                <div className={`absolute right-0 mt-2 w-80 rounded-2xl border p-4 shadow-2xl z-40 space-y-3 ${
                  darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-white border-blue-50 text-slate-900"
                }`}>
                  <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                    <h4 className="text-xs font-bold text-gray-800">Swapper Notifications Inbox</h4>
                    <button onClick={() => setShowNotifPanel(false)} className="text-[10px] text-gray-400">Close</button>
                  </div>
                  <div className="max-h-60 overflow-y-auto space-y-2.5">
                    {notifications.length === 0 ? (
                      <p className="text-[11px] text-gray-400 text-center py-4 italic">No alerts currently logged.</p>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <div 
                          key={n.id} 
                          onClick={() => handleMarkNotificationRead(n.id)}
                          className={`p-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                            n.read 
                              ? "bg-transparent border-gray-150/40 text-gray-500" 
                              : "bg-blue-50/50 border-blue-100 text-blue-950 font-medium"
                          }`}
                        >
                          <span className="text-[11px] font-bold block">{n.title}</span>
                          <span className="text-[10px] mt-0.5 block line-clamp-2">{n.message}</span>
                          <span className="text-[9px] text-gray-400 mt-1 block">Click to mark read</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Course Completion Percentage Meter */}
        <div className={`p-4 sm:p-5 rounded-2xl border transition-all ${
          darkMode ? "bg-slate-800/80 border-slate-700" : "bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100"
        }`}>
          <div className="flex justify-between items-center mb-1.5 text-xs font-semibold">
            <span className="text-indigo-900">Training Lesson Milestones completed</span>
            <span className="text-indigo-900 font-bold">{user.progressPercent}% Completion Ratio</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
            <div 
              className="bg-indigo-600 h-2.5 rounded-full transition-all duration-1000" 
              style={{ width: `${user.progressPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Central main layout split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left Column Pane (Skill swapper portfolios, Matching triggers) */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Swapping portfolio card */}
            <div className={`p-6 rounded-3xl border ${
              darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-blue-50 shadow-lg"
            }`}>
              <div className="flex items-center space-x-2 mb-4 border-b border-gray-100 pb-3">
                <Sparkles className="text-indigo-600" size={18} />
                <h3 className="font-extrabold text-base">Swapping Skill Cards</h3>
              </div>

              {/* Current setup */}
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] text-blue-500 font-bold uppercase tracking-wider block mb-1">SKILLS I CAN TEACH (TUTOR):</span>
                  <div className="flex flex-wrap gap-1.5">
                    {user.skillsToTeach?.map((s: string) => (
                      <span key={s} className="px-2.5 py-1 bg-blue-50 text-blue-800 font-bold text-xs rounded-lg">{s}</span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-purple-500 font-bold uppercase tracking-wider block mb-1">SKILLS I WANT TO LEARN (STUDENT):</span>
                  <div className="flex flex-wrap gap-1.5">
                    {user.skillsToLearn?.map((s: string) => (
                      <span key={s} className="px-2.5 py-1 bg-purple-50 text-purple-800 font-bold text-xs rounded-lg">{s}</span>
                    ))}
                  </div>
                </div>

                {/* Edit Section */}
                <div className="pt-4 border-t border-gray-100 space-y-3">
                  <span className="text-xs font-bold text-gray-700 block">Update Swapping Portfolio</span>
                  <div>
                    <label className="text-[9px] font-sans font-bold text-gray-400 block mb-0.5">EDIT TEACH SKILLS (comma separated):</label>
                    <input
                      type="text"
                      value={tempTeach}
                      onChange={(e) => setTempTeach(e.target.value)}
                      placeholder="E.g. Python, SQL"
                      className="w-full bg-gray-50 border border-gray-150 p-2 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-sans font-bold text-gray-400 block mb-0.5">EDIT LEARN SKILLS (comma separated):</label>
                    <input
                      type="text"
                      value={tempLearn}
                      onChange={(e) => setTempLearn(e.target.value)}
                      placeholder="E.g. C Programming, Public Speaking"
                      className="w-full bg-gray-50 border border-gray-150 p-2 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-sans font-bold text-gray-400 block mb-1">QUICK CLICK-TO-ADD PRESETS:</label>
                    <div className="flex flex-wrap gap-1">
                      {skillsList.map((skill: any) => {
                        const isTeaching = tempTeach ? tempTeach.split(",").map(t => t.trim().toLowerCase()).includes(skill.name.toLowerCase()) : user.skillsToTeach?.map((t: string) => t.toLowerCase()).includes(skill.name.toLowerCase());
                        const isLearning = tempLearn ? tempLearn.split(",").map(l => l.trim().toLowerCase()).includes(skill.name.toLowerCase()) : user.skillsToLearn?.map((l: string) => l.toLowerCase()).includes(skill.name.toLowerCase());

                        return (
                          <div key={skill.id} className="flex items-center space-x-1 bg-gray-50/80 hover:bg-gray-100 border border-gray-150 p-1 rounded-lg text-[10px] font-bold text-gray-800 transition-colors">
                            <span>{skill.name}</span>
                            <button
                              onClick={() => {
                                const current = tempTeach ? tempTeach.split(",").map(x => x.trim()).filter(Boolean) : [...(user.skillsToTeach || [])];
                                const already = current.map(c => c.toLowerCase()).includes(skill.name.toLowerCase());
                                const updated = already ? current.filter(c => c.toLowerCase() !== skill.name.toLowerCase()) : [...current, skill.name];
                                setTempTeach(updated.join(", "));
                              }}
                              className={`px-1 rounded-md text-[9px] border hover:opacity-80 transition-all ${
                                isTeaching ? "bg-blue-100 text-blue-800 border-blue-200 font-extrabold" : "bg-white text-gray-500 border-gray-200"
                              }`}
                              title={isTeaching ? "Remove Teach Option" : "Add Teach Option"}
                            >
                              +T
                            </button>
                            <button
                              onClick={() => {
                                const current = tempLearn ? tempLearn.split(",").map(x => x.trim()).filter(Boolean) : [...(user.skillsToLearn || [])];
                                const already = current.map(c => c.toLowerCase()).includes(skill.name.toLowerCase());
                                const updated = already ? current.filter(c => c.toLowerCase() !== skill.name.toLowerCase()) : [...current, skill.name];
                                setTempLearn(updated.join(", "));
                              }}
                              className={`px-1 rounded-md text-[9px] border hover:opacity-80 transition-all ${
                                isLearning ? "bg-purple-100 text-purple-800 border-purple-200 font-extrabold" : "bg-white text-gray-500 border-gray-200"
                              }`}
                              title={isLearning ? "Remove Learn Option" : "Add Learn Option"}
                            >
                              +L
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <button
                    onClick={saveSkillSwapPortfolio}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs transition-colors flex items-center justify-center space-x-1"
                  >
                    <Save size={13} />
                    <span>Persist Portfolio Updates</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Smart Matching List widget */}
            <div className={`p-6 rounded-3xl border ${
              darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-blue-50 shadow-lg"
            }`}>
              <div className="flex items-center space-x-2 mb-3">
                <Sparkles className="text-blue-500 animate-spin" size={18} />
                <h3 className="font-extrabold text-base">Intelligent Mutual Matches</h3>
              </div>
              <p className="text-[11px] text-gray-400 italic mb-4 leading-normal">
                Based on normalized SQL inner joins, our system parses other swappers with mutual portfolios matching your swaps.
              </p>

              {matches.length === 0 ? (
                <div className="text-center py-6 border-2 border-dashed border-gray-100 rounded-2xl">
                  <p className="text-xs text-gray-400 italic font-mono p-4">No compatible mutual swappers found in your vicinity. Expand teach/learn list to trigger matches!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {matches.map((match) => {
                    const isUserA = user.id === match.user_a_id;
                    const partnerName = isUserA ? match.user_b_name : match.user_a_name;
                    const partnerId = isUserA ? match.user_b_id : match.user_a_id;
                    const skillTeach = isUserA ? match.skill_teach : match.skill_learn;
                    const skillLearn = isUserA ? match.skill_learn : match.skill_teach;

                    return (
                      <div 
                        key={match.id} 
                        className={`p-4 rounded-2xl border text-sm space-y-2.5 transition-all ${
                          darkMode ? "bg-slate-900 border-slate-700" : "bg-blue-50/20 border-blue-100/50"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-black text-gray-950 block text-xs">{partnerName}</span>
                          <span className="bg-amber-100 text-amber-800 font-mono text-[9px] px-2 py-0.5 rounded-full font-bold">
                            ✦ Match Ratio {match.compatibility_score}%
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5 text-[11px] font-medium leading-relaxed uppercase tracking-wider text-slate-500 font-mono">
                          <div>Teach them: <span className="text-blue-600 block text-xs font-bold font-sans tracking-normal">{skillTeach}</span></div>
                          <div>Learn: <span className="text-purple-600 block text-xs font-bold font-sans tracking-normal">{skillLearn}</span></div>
                        </div>

                        <div className="flex space-x-2 pt-2 border-t border-gray-150/40">
                          <button
                            onClick={() => handleOpenConversation(partnerId, partnerName)}
                            className="flex-1 bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 active:bg-gray-200 font-bold py-1.5 rounded-xl text-xs flex items-center justify-center space-x-1 transition-all"
                          >
                            <MessageSquare size={12} />
                            <span>Room Chat</span>
                          </button>
                          <button
                            onClick={() => {
                              setSchedulingMatch(match);
                              const defaultSkill = user.id === match.user_a_id ? match.skill_teach : match.skill_learn;
                              setSchedSkill(defaultSkill);
                              setSchedMentor(user.id);
                            }}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 rounded-xl text-xs flex items-center justify-center space-x-1 transition-colors"
                          >
                            <Calendar size={12} />
                            <span>Book Swap</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Achievements & Milestones List */}
            <div className={`p-6 rounded-3xl border ${
              darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-blue-50 shadow-lg"
            }`}>
              <div className="flex items-center space-x-2 mb-3 border-b border-gray-100 pb-2">
                <Award className="text-amber-500" size={18} />
                <h3 className="font-extrabold text-base">Unlocks & Badges</h3>
              </div>

              <div className="space-y-3">
                {achievements.map((ach) => (
                  <div key={ach.id} className="flex items-start space-x-3 text-xs leading-normal">
                    <div className={`p-2 rounded-xl shrink-0 ${
                      ach.unlocked_at ? "bg-amber-100 text-amber-700 animate-pulse" : "bg-gray-100 text-gray-300"
                    }`}>
                      <Award size={16} />
                    </div>
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <strong className={`font-bold ${ach.unlocked_at ? "text-gray-950" : "text-gray-400"}`}>{ach.title}</strong>
                        {ach.unlocked_at && <span className="bg-emerald-100 text-emerald-800 text-[8px] uppercase tracking-widest font-extrabold rounded px-1">Unlocked</span>}
                      </div>
                      <p className="text-gray-500 mt-0.5">{ach.description}</p>
                      <span className="text-[10px] text-blue-500 font-mono font-bold mt-0.5 block">+{ach.xp_reward} XP Points reward</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column Layout: Calendar, Video player, messaging */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Scheduling slot modal (if active) */}
            {schedulingMatch && (
              <div className={`p-6 rounded-3xl border-2 ${
                darkMode ? "bg-slate-850 border-indigo-900" : "bg-gradient-to-br from-indigo-50/60 to-purple-50/60 border-indigo-200 shadow-xl"
              }`}>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-extrabold text-indigo-950 text-base flex items-center">
                    <Calendar className="mr-2 text-indigo-500" size={18} />
                    Book Peer Learning Schedule
                  </h3>
                  <button onClick={() => setSchedulingMatch(null)} className="p-1 hover:bg-gray-100 rounded-full">
                    <X size={16} />
                  </button>
                </div>
                <p className="text-xs text-indigo-900 mb-4 font-medium leading-relaxed">
                  Book a collaborative session with <span className="font-extrabold underline">{user.id === schedulingMatch.user_a_id ? schedulingMatch.user_b_name : schedulingMatch.user_a_name}</span>. Auto-duration triggers will calculate values on backend.
                </p>

                 <form onSubmit={submitSessionSchedule} className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                   <div className="sm:col-span-3 grid grid-cols-2 gap-3.5">
                     <div>
                       <label className="text-[10px] text-indigo-900 font-bold block mb-1">SUBJECT / SKILL TOPIC</label>
                       <select
                         value={schedSkill}
                         onChange={(e) => setSchedSkill(e.target.value)}
                         className="w-full bg-white border border-gray-200 text-gray-900 p-2.5 rounded-xl text-xs font-semibold focus:outline-none"
                       >
                         <option value={schedulingMatch.skill_teach}>Teach: {schedulingMatch.skill_teach}</option>
                         <option value={schedulingMatch.skill_learn}>Learn: {schedulingMatch.skill_learn}</option>
                       </select>
                     </div>
                     <div>
                       <label className="text-[10px] text-indigo-900 font-bold block mb-1">LESSON LEADER (TUTOR)</label>
                       <select
                         value={schedMentor}
                         onChange={(e) => setSchedMentor(Number(e.target.value))}
                         className="w-full bg-white border border-gray-200 text-gray-900 p-2.5 rounded-xl text-xs font-semibold focus:outline-none"
                       >
                         <option value={user.id}>Me ({user.name})</option>
                         <option value={user.id === schedulingMatch.user_a_id ? schedulingMatch.user_b_id : schedulingMatch.user_a_id}>
                           {user.id === schedulingMatch.user_a_id ? schedulingMatch.user_b_name : schedulingMatch.user_a_name}
                         </option>
                       </select>
                     </div>
                   </div>

                   <div>
                     <label className="text-[10px] text-gray-400 font-bold block mb-1">CHOOSE DATE</label>
                     <input
                       type="date"
                       value={schedDate}
                       onChange={(e) => setSchedDate(e.target.value)}
                       className="w-full bg-white border border-gray-200 text-gray-900 p-2.5 rounded-xl text-xs font-semibold focus:outline-none"
                     />
                   </div>
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block mb-1">START TIME</label>
                    <input
                      type="time"
                      value={schedStart}
                      onChange={(e) => setSchedStart(e.target.value)}
                      className="w-full bg-white border border-gray-200 text-gray-900 p-2.5 rounded-xl text-xs font-semibold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block mb-1">END TIME</label>
                    <input
                      type="time"
                      value={schedEnd}
                      onChange={(e) => setSchedEnd(e.target.value)}
                      className="w-full bg-white border border-gray-200 text-gray-900 p-2.5 rounded-xl text-xs font-semibold focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-3 flex justify-end gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => setSchedulingMatch(null)}
                      className="py-2.5 px-4 bg-transparent hover:bg-black/5 text-gray-650 rounded-xl text-xs font-bold transition-all"
                    >
                      Dismiss Slot
                    </button>
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl text-xs shadow transition-colors"
                    >
                      Book Session Slot
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Scheduled Exchange Slot Calendars */}
            <div className={`p-6 rounded-3xl border ${
              darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-blue-50 shadow-lg"
            }`}>
              <div className="flex items-center space-x-2 mb-4 border-b border-gray-100 pb-2">
                <Calendar className="text-indigo-600" size={18} />
                <h3 className="font-extrabold text-base">Swapping Schedules Calendar</h3>
              </div>

              {sessions.length === 0 ? (
                <p className="text-xs text-gray-400 font-mono italic p-4 text-center">No exchanging schedules listed inside calendar. Connect with matched swappers first!</p>
              ) : (
                <div className="space-y-4">
                  {sessions.map((sess) => {
                    const isTutor = sess.mentor_id === user.id;
                    const partnerName = isTutor ? sess.learner_name : sess.mentor_name;
                    
                    return (
                      <div 
                        key={sess.id} 
                        className={`p-4 rounded-2xl border text-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all ${
                          darkMode ? "bg-slate-900 border-slate-700" : "bg-gray-50 border-gray-150/50"
                        }`}
                      >
                        <div className="space-y-1.5 max-w-sm font-sans">
                          <div className="flex items-center space-x-2 leading-none">
                            <span className="font-extrabold text-gray-900 text-sm hover:underline">{sess.skill}</span>
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                              sess.status === "Pending" ? "bg-yellow-100 text-yellow-800" :
                              sess.status === "Completed" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                            }`}>
                              {sess.status}
                            </span>
                          </div>

                          <span className="text-gray-500 block">
                            Peer swapped details: {isTutor ? `Tutor Support given to ${partnerName}` : `Learning lessons from ${partnerName}`}
                          </span>

                          <div className="flex items-center space-x-4 text-gray-500 font-mono text-[10px]">
                            <span>📅 Date: {sess.date}</span>
                            <span>⏰ Slot: {sess.start_time} - {sess.end_time}</span>
                            <span className="text-indigo-600 font-bold">⏱️ Duration: {sess.duration || 60} mins (Trig Calc)</span>
                          </div>
                        </div>

                        {/* Booking update actions */}
                        <div className="flex flex-wrap gap-1.5 w-full sm:w-auto self-end sm:self-center">
                          {sess.status === "Pending" && (
                            <>
                              <button
                                onClick={() => handleUpdateSessionStatus(sess.id, "Ongoing")}
                                className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-3 rounded-lg text-[10px] transition-colors"
                              >
                                Approve Exchange
                              </button>
                              <button
                                onClick={() => handleUpdateSessionStatus(sess.id, "Cancelled")}
                                className="flex-1 sm:flex-none bg-white hover:bg-red-50 border border-gray-200 hover:border-red-200 text-red-600 font-bold py-1.5 px-3 rounded-lg text-[10px] transition-all"
                              >
                                Cancel
                              </button>
                            </>
                          )}

                          {sess.status === "Ongoing" && (
                            <button
                              onClick={() => handleUpdateSessionStatus(sess.id, "Completed")}
                              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-4 rounded-lg text-[10px] shadow transition-colors"
                            >
                              Mark Exchange Done (+150 XP)
                            </button>
                          )}

                          {sess.status === "Completed" && (
                            <span className="text-[10px] font-bold text-emerald-600 flex items-center space-x-1">
                              <CheckCircle2 size={12} />
                              <span>Exchange Complete!</span>
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Peer to peer messaging room */}
            {chattingPeer && (
              <div className={`p-6 rounded-3xl border ${
                darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-blue-50 shadow-lg"
              }`}>
                <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-4">
                  <div>
                    <h3 className="font-extrabold text-base text-gray-950">Room Chat - Exchange Lobby</h3>
                    <span className="text-xs text-indigo-600 font-semibold flex items-center">
                      <MessageSquare className="mr-1" size={12} />
                      Connected swapper: {chattingPeer.name}
                    </span>
                  </div>
                  <button 
                    onClick={() => setChattingPeer(null)} 
                    className="p-1 hover:bg-gray-100 rounded-full"
                    title="Close lobby"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="h-60 overflow-y-auto space-y-3.5 pr-2 mb-4 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                  {chatMessages.length === 0 ? (
                    <p className="text-xs text-gray-400 italic text-center py-10 font-mono">Lobby initialized safely. Send your first exchange message details!</p>
                  ) : (
                    chatMessages.map((m) => {
                      const byMe = m.sender_id === user.id;
                      return (
                        <div key={m.id} className={`flex ${byMe ? "justify-end" : "justify-start"}`}>
                          <div className={`p-3 rounded-2xl max-w-sm text-xs leading-relaxed space-y-1 ${
                            byMe 
                              ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-br-none" 
                              : "bg-white border border-gray-200 text-gray-900 rounded-bl-none shadow-sm"
                          }`}>
                            <span className="text-[9px] uppercase tracking-wider font-extrabold block text-gray-400">
                              {byMe ? "You" : m.sender_name}
                            </span>
                            <p className="font-medium">{m.content}</p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <form onSubmit={submitChatMessage} className="flex space-x-2">
                  <input
                    type="text"
                    value={newMsgText}
                    onChange={(e) => setNewMsgText(e.target.value)}
                    placeholder="E.g. Send meeting invite link..."
                    className="flex-1 bg-gray-50 border border-gray-250 p-3 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white text-slate-800"
                  />
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 rounded-xl text-xs transition-colors"
                  >
                    Send Msg
                  </button>
                </form>
              </div>
            )}

            {/* Video learning playlists widget */}
            <div className={`p-6 rounded-3xl border ${
              darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-blue-50 shadow-lg"
            }`}>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5 border-b border-gray-100 pb-3">
                <div className="flex items-center space-x-2">
                  <BookOpen className="text-indigo-600" size={18} />
                  <div>
                    <h3 className="font-extrabold text-base text-slate-950">Active Skill Swapping Academy</h3>
                    <p className="text-[10px] text-gray-500 font-sans">Click any Course card to enter detailed 1-on-1 lectures, roadmaps, and animations</p>
                  </div>
                </div>

                {/* Filters */}
                <div className="flex items-center space-x-2 w-full sm:w-auto">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search courses..."
                    className="flex-1 sm:w-44 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-lg text-[11px] focus:outline-none text-slate-900 font-medium"
                  />
                </div>
              </div>

              {/* Course catalog grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {skillsList
                  .filter(skill => 
                    skill.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                    skill.category.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((skill) => {
                    // Calculate progress based on watching relations
                    const isMatch = (vidSkill: string, skillName: string) => {
                      const s1 = vidSkill.toLowerCase();
                      const s2 = skillName.toLowerCase();
                      return s1.includes(s2) || s2.includes(s1) || s1.split(" ")[0] === s2.split(" ")[0];
                    };

                    const skillVideos = videos.filter(v => isMatch(v.skill, skill.name));
                    const completed = skillVideos.filter(v => 
                      userProgress.some(p => p.video_id === v.id && p.completed)
                    ).length;
                    
                    const ratio = skillVideos.length > 0 
                      ? Math.round((completed / skillVideos.length) * 100) 
                      : skill.progressPercent;

                    return (
                      <div 
                        key={skill.id}
                        onClick={() => setSelectedSkillPage(skill)}
                        className={`rounded-2xl border overflow-hidden flex flex-col justify-between cursor-pointer group hover:-translate-y-1 hover:shadow-xl transition-all duration-300 ${
                          darkMode ? "bg-slate-900 border-slate-700" : "bg-white border-gray-150/40 shadow-sm"
                        }`}
                      >
                        {/* Course Graphic Cover */}
                        <div className="relative h-32 bg-slate-800 overflow-hidden">
                          <img 
                            src={skill.image || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=300&h=200&fit=crop"} 
                            alt={skill.name} 
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                          <span className="absolute bottom-2 right-2 bg-black/80 text-white font-mono text-[9px] px-1.5 py-0.5 rounded font-extrabold">
                            ⏱️ {skill.duration || "12 Hours"}
                          </span>
                          <span className="absolute top-2 left-2 bg-indigo-600 text-white font-black text-[8px] px-2 py-0.5 rounded-full uppercase tracking-wider shadow">
                            {skill.category}
                          </span>
                        </div>

                        {/* Card body values */}
                        <div className="p-4 space-y-3.5 flex-1 flex flex-col justify-between font-sans">
                          <div>
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-[9px] font-extrabold uppercase tracking-widest text-indigo-600">
                                {skill.difficulty || "Beginner"} level
                              </span>
                              <span className="text-[10px] font-extrabold text-amber-500 flex items-center">
                                ★ {skill.mentorRating || "4.8"}
                              </span>
                            </div>
                            <strong className="text-sm font-black text-slate-900 group-hover:text-indigo-600 transition-colors leading-snug block">
                              {skill.name}
                            </strong>
                            <p className="text-[10px] text-gray-400 mt-1 line-clamp-2 leading-normal font-sans">
                              {skill.description || "Interactive dynamic roadmap with video lectures and peer evaluations."}
                            </p>
                          </div>

                          {/* Matching progress bar */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[10px] font-semibold text-gray-500">
                              <span>My Learning progress</span>
                              <span className="text-indigo-700 font-bold">{ratio}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div 
                                style={{ width: `${ratio}%` }}
                                className="h-full bg-gradient-to-r from-indigo-500 to-blue-600 rounded-full transition-all duration-500"
                              ></div>
                            </div>
                            <div className="flex justify-between text-[9px] text-gray-400 pt-0.5 font-medium">
                              <span>{completed} / {skillVideos.length || skill.lessonsCount || 4} lessons watched</span>
                              <span className="text-emerald-600 font-semibold uppercase font-sans animate-pulse">Learn &amp; Swap</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Peer tutoring evaluation prompt */}
            {feedbackSession && (
              <div className={`p-6 rounded-3xl border-2 ${
                darkMode ? "bg-slate-850 border-emerald-950" : "bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-300 shadow-2xl"
              }`}>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-extrabold text-emerald-950 text-base flex items-center">
                    <Star className="mr-2 text-amber-500 fill-amber-500 animate-spin" size={18} />
                    Submit Review: Peer Tutor Evaluation
                  </h3>
                  <button onClick={() => setFeedbackSession(null)} className="p-1 hover:bg-black/5 rounded-full">
                    <X size={15} />
                  </button>
                </div>
                <p className="text-xs text-emerald-900 leading-relaxed mb-4">
                  Please rate <span className="font-extrabold underline">{feedbackSession.toName}</span>'s teaching quality, communication clarity, punctuality, and skill proficiency so we can recalculate points and aggregate tutor ratings.
                </p>

                <form onSubmit={submitFeedbackRating} className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    <div>
                      <label className="text-[9px] text-emerald-900 font-bold block mb-1">TEACH QUALITY</label>
                      <select value={feedQ} onChange={(e) => setFeedQ(parseInt(e.target.value))} className="w-full bg-white border border-emerald-200 p-2 rounded-lg text-xs font-semibold focus:outline-none text-slate-800">
                        <option value="5">5 Excellent</option>
                        <option value="4">4 Good</option>
                        <option value="3">3 Fair</option>
                        <option value="2">2 Poor</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] text-emerald-900 font-bold block mb-1">COMMUNICATION</label>
                      <select value={feedC} onChange={(e) => setFeedC(parseInt(e.target.value))} className="w-full bg-white border border-emerald-200 p-2 rounded-lg text-xs font-semibold focus:outline-none text-slate-800">
                        <option value="5">5 Excellent</option>
                        <option value="4">4 Good</option>
                        <option value="3">3 Fair</option>
                        <option value="2">2 Poor</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] text-emerald-900 font-bold block mb-1">PUNCTUALITY</label>
                      <select value={feedP} onChange={(e) => setFeedP(parseInt(e.target.value))} className="w-full bg-white border border-emerald-200 p-2 rounded-lg text-xs font-semibold focus:outline-none text-slate-800">
                        <option value="5">5 Excellent</option>
                        <option value="4">4 Good</option>
                        <option value="3">3 Fair</option>
                        <option value="2">2 Poor</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] text-emerald-900 font-bold block mb-1">SKILL KNOWLEDGE</label>
                      <select value={feedK} onChange={(e) => setFeedK(parseInt(e.target.value))} className="w-full bg-white border border-emerald-200 p-2 rounded-lg text-xs font-semibold focus:outline-none text-slate-800">
                        <option value="5">5 Excellent</option>
                        <option value="4">4 Good</option>
                        <option value="3">3 Fair</option>
                        <option value="2">2 Poor</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-emerald-950 font-bold block">WRITTEN COMMENTS EVALUATION</label>
                    <input
                      type="text"
                      value={feedComment}
                      onChange={(e) => setFeedComment(e.target.value)}
                      placeholder="Alice translated concepts using neat diagrams! Highly recommended..."
                      className="w-full bg-white border border-emerald-250 p-2.5 rounded-xl text-xs placeholder-emerald-800 focus:outline-none text-slate-850"
                      required
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setFeedbackSession(null)}
                      className="py-2 px-4 bg-transparent hover:bg-black/5 text-gray-700 rounded-xl text-xs font-bold transition-all"
                    >
                      Dismiss Review
                    </button>
                    <button
                      type="submit"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-6 rounded-xl text-xs shadow transition-colors"
                    >
                      Publish Overall Reviews
                    </button>
                  </div>
                </form>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
