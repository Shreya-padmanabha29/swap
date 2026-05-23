import React, { useState, useEffect } from "react";
import { 
  X, Play, CheckCircle2, Star, BookOpen, Clock, Award, Compass, MessageSquare, 
  Calendar, RotateCcw, AlertCircle, Sparkles, ChevronRight, Check, SquarePlay, 
  HelpCircle, UserCheck, Flame, ExternalLink, ThumbsUp
} from "lucide-react";

interface DetailedSkillPageProps {
  skill: any;
  user: any;
  videos: any[];
  matches: any[];
  sessions: any[];
  userProgress: any[];
  onClose: () => void;
  onWatchComplete: (videoId: number, notes: string, rating: number) => Promise<void>;
  onBookSession: (match: any, skillName: string, mentorId: number) => void;
  onStartChat: (peerId: number, name: string) => void;
  darkMode: boolean;
}

export default function DetailedSkillPage({
  skill,
  user,
  videos,
  matches,
  sessions,
  userProgress,
  onClose,
  onWatchComplete,
  onBookSession,
  onStartChat,
  darkMode
}: DetailedSkillPageProps) {
  
  // Find videos matching this skill (via category or parsing)
  const isMatch = (vidSkill: string, skillName: string) => {
    const s1 = vidSkill.toLowerCase();
    const s2 = skillName.toLowerCase();
    return s1.includes(s2) || s2.includes(s1) || s1.split(" ")[0] === s2.split(" ")[0];
  };

  const skillVideos = videos.filter(v => isMatch(v.skill, skill.name));
  
  // Set first video of playlist as active video
  const [activeVideo, setActiveVideo] = useState<any>(skillVideos[0] || null);
  const [typedNotes, setTypedNotes] = useState<string>("");
  const [lectureRating, setLectureRating] = useState<number>(5);
  const [notesStatusMessage, setNotesStatusMessage] = useState<string | null>(null);

  // Animation simulation state
  const [animStep, setAnimStep] = useState<number>(0);
  const [refAllocation, setRefAllocation] = useState<any[]>([]);
  const [ramBlocks, setRamBlocks] = useState<any[]>([
    { addr: "0x7ffd011a", val: "Garbage", name: "" },
    { addr: "0x7ffd011e", val: "Garbage", name: "" },
    { addr: "0x7ffd0122", val: "Garbage", name: "" },
    { addr: "0x7ffd0126", val: "Garbage", name: "" }
  ]);
  const [joinOperator, setJoinOperator] = useState<"INNER" | "LEFT" | "RIGHT">("INNER");
  const [chessMoveIndex, setChessMoveIndex] = useState<number>(0);
  const [figmaBezierX, setFigmaBezierX] = useState<number>(50);
  const [publicSpeakerVolume, setPublicSpeakerVolume] = useState<number>(65);

  // Sync state notes when active video changes
  useEffect(() => {
    if (activeVideo) {
      const record = userProgress.find(p => p.video_id === activeVideo.id);
      setTypedNotes(record ? record.notes : "");
      setLectureRating(record ? record.rating : 5);
    }
  }, [activeVideo, userProgress]);

  // Handle Note & Watch confirmation helper
  const handleSaveNotesAndComplete = async () => {
    if (!activeVideo) return;
    try {
      await onWatchComplete(activeVideo.id, typedNotes, lectureRating);
      setNotesStatusMessage("Watch progress and lecture notes saved successfully! +50 XP!");
      setTimeout(() => setNotesStatusMessage(null), 4000);
    } catch (e) {
      setNotesStatusMessage("Error saving note progress.");
    }
  };

  // Find users who can teach this specific skill
  const skillMentors = matches.filter(m => {
    const isUserA = user.id === m.user_a_id;
    const canTeach = isUserA ? m.skill_teach : m.skill_learn;
    return isMatch(canTeach, skill.name);
  });

  // Calculate user's specific progress for this skill from videos List
  const completedCount = skillVideos.filter(v => 
    userProgress.some(p => p.video_id === v.id && p.completed)
  ).length;

  const totalPossiblePercent = skillVideos.length > 0 
    ? Math.round((completedCount / skillVideos.length) * 100) 
    : skill.progressPercent;

  // Render different animation modules based on current skill context
  const renderInteractiveTutorialPanel = () => {
    const isPython = skill.name.toLowerCase().includes("python");
    const isC = skill.name.toLowerCase().includes("c pro");
    const isSQL = skill.name.toLowerCase().includes("sql");
    const isFigma = skill.name.toLowerCase().includes("figma");
    const isPublic = skill.name.toLowerCase().includes("public");
    const isChess = skill.name.toLowerCase().includes("chess");

    if (isPython) {
      return (
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-4 text-white font-sans space-y-3.5">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <h4 className="text-xs font-bold text-blue-400 font-mono">Python Interactive Ref Heap Matcher</h4>
            <span className="bg-amber-100 text-amber-800 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">Garbage Col Alloc</span>
          </div>
          <p className="text-[11px] text-slate-300">Python assigns references dynamically to labels. Tap allocate to reference a new string variable.</p>
          
          <div className="flex gap-2">
            <button 
              onClick={() => {
                const vars = ["user_ref", "teach_skill", "xp_points_var", "streak_cnt"];
                const valObj = ["'Alice Dev'", "'Python'", "1500", "5"];
                if (refAllocation.length < 4) {
                  const index = refAllocation.length;
                  setRefAllocation([...refAllocation, { label: vars[index], addr: `OBJ_0x9e3${index}`, value: valObj[index] }]);
                }
              }}
              className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-[11px] font-bold transition-all"
            >
              🚀 Allocate label reference
            </button>
            <button 
              onClick={() => setRefAllocation([])}
              className="px-2.5 py-1.5 bg-slate-705 hover:bg-slate-700 text-white border border-slate-600 rounded text-[11px] font-bold transition-all"
            >
              Reset Heap
            </button>
          </div>

          <div className="relative border border-slate-800 rounded-xl bg-slate-950 p-4 min-h-[140px] flex items-center justify-between">
            {refAllocation.length === 0 ? (
              <p className="text-[10px] text-slate-500 font-mono text-center mx-auto italic">Tap Button to allocate labels to Python Heap Object Space.</p>
            ) : (
              <div className="w-full grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <span className="text-[9px] font-extrabold text-slate-500 block uppercase">Stack Frame Symbols</span>
                  {refAllocation.map((item, id) => (
                    <div key={id} className="bg-slate-900 border border-slate-800 p-1.5 rounded text-[10px] font-mono flex items-center justify-between text-blue-300">
                      <span>{item.label}</span>
                      <span className="text-slate-500 font-extrabold">--&gt;</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-1.5">
                  <span className="text-[9px] font-extrabold text-slate-500 block uppercase">Heap Memory Objects</span>
                  {refAllocation.map((item, id) => (
                    <div key={id} className="bg-slate-900 border border-blue-900/40 p-1.5 rounded text-[10px] font-mono flex items-center justify-between text-emerald-400">
                      <span>{item.addr}</span>
                      <span className="text-amber-500">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    if (isC) {
      return (
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-4 text-white font-sans space-y-3.5">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <h4 className="text-xs font-bold text-purple-400 font-mono">RAM Addresses & Pointers (C Runtime)</h4>
            <span className="bg-purple-100 text-purple-800 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase font-mono">&_address</span>
          </div>
          <p className="text-[11px] text-slate-300">C uses raw addresses. Direct memory allocation using <code className="text-pink-400">malloc()</code> and pointer referencing symbols.</p>
          
          <div className="flex gap-2">
            <button 
              onClick={() => {
                const updated = ramBlocks.map((b, idx) => {
                  if (idx === 0) return { ...b, val: "25", name: "int x" };
                  if (idx === 1) return { ...b, val: "0x7ffd011a", name: "int* ptr" };
                  return b;
                });
                setRamBlocks(updated);
                setAnimStep(1);
              }}
              className="px-2.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded text-[11px] font-bold transition-all"
            >
              ⚡ Allocate malloc(int x)
            </button>
            <button 
              onClick={() => {
                const resetBlocks = [
                  { addr: "0x7ffd011a", val: "Garbage", name: "" },
                  { addr: "0x7ffd011e", val: "Garbage", name: "" },
                  { addr: "0x7ffd0122", val: "Garbage", name: "" },
                  { addr: "0x7ffd0126", val: "Garbage", name: "" }
                ];
                setRamBlocks(resetBlocks);
                setAnimStep(0);
              }}
              className="px-2.5 py-1.5 bg-slate-705 border border-slate-600 rounded text-[11px] font-bold text-white transition-all"
            >
              Free Memory
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {ramBlocks.map((item, idx) => (
              <div key={idx} className={`p-2 rounded-xl border text-[10px] font-mono flex flex-col justify-between min-h-[55px] transition-all duration-300 ${
                item.name ? "bg-slate-950 border-purple-500/60" : "bg-slate-950/60 border-slate-800 text-slate-500"
              }`}>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 text-[9px]">{item.addr}</span>
                  {item.name && <span className="text-purple-400 text-[9px] font-extrabold">{item.name}</span>}
                </div>
                <div className="text-right text-xs font-bold text-amber-500 mt-1">{item.val}</div>
              </div>
            ))}
          </div>
          {animStep === 1 && (
            <div className="bg-purple-950/30 text-[10px] border border-purple-900/30 p-2 rounded-lg text-slate-300 leading-normal">
              🌐 Pointer loaded successfully! <code className="text-emerald-400">*ptr</code> points to address <code className="text-emerald-400">0x7ffd011a</code>. Reading value yields <code className="text-amber-500">25</code> safely.
            </div>
          )}
        </div>
      );
    }

    if (isSQL) {
      const isInner = joinOperator === "INNER";
      const isLeft = joinOperator === "LEFT";
      return (
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-4 text-white font-sans space-y-3.5">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <h4 className="text-xs font-bold text-emerald-400 font-mono">SQL Join Relational Venn Sandbox</h4>
            <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[9px]">
              <button onClick={() => setJoinOperator("INNER")} className={`px-2 py-1 rounded font-bold ${isInner ? "bg-emerald-600 text-white" : "text-slate-400"}`}>INNER</button>
              <button onClick={() => setJoinOperator("LEFT")} className={`px-2 py-1 rounded font-bold ${isLeft ? "bg-emerald-600 text-white" : "text-slate-400"}`}>LEFT</button>
            </div>
          </div>
          <p className="text-[11px] text-slate-300">Interactive overlap of key columns under current operator:</p>

          <div className="flex items-center justify-center space-x-2 py-4 relative h-32 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
            {/* Table A circle */}
            <div className="w-20 h-20 rounded-full border-2 border-blue-500 bg-blue-500/20 flex flex-col items-center justify-center text-center absolute left-14 z-10 transition-all">
              <span className="text-[10px] font-extrabold">Users</span>
              <span className="text-[9px] font-sans font-medium text-slate-300">ID (1,2,3,4)</span>
            </div>

            {/* Overlap background highlighters */}
            {isInner && (
              <div className="w-8 h-12 bg-amber-500/40 border border-amber-500/60 rounded-full absolute left-[116px] z-20 animate-pulse"></div>
            )}
            
            {/* Table B circle */}
            <div className="w-20 h-20 rounded-full border-2 border-purple-500 bg-purple-500/20 flex flex-col items-center justify-center text-center absolute right-14 z-10 transition-all">
              <span className="text-[10px] font-extrabold">Skills</span>
              <span className="text-[9px] font-sans font-medium text-slate-300">ID (2,3,5)</span>
            </div>

            <div className="absolute bottom-2 text-[9px] text-amber-500 font-bold tracking-wider uppercase font-mono">
              OUTPUT ROWS: {isInner ? "Only matches: [2, 3]" : "All left values + Null B: [1, 2, 3, 4]"}
            </div>
          </div>

          <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 text-[10px] font-mono text-slate-300 overflow-auto">
            {isInner ? (
              <code className="text-emerald-400">SELECT * FROM Users U INNER JOIN Progress P ON U.id = P.user_id;</code>
            ) : (
              <code className="text-emerald-400">SELECT * FROM Users U LEFT JOIN Progress P ON U.id = P.user_id;</code>
            )}
          </div>
        </div>
      );
    }

    if (isFigma) {
      return (
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-4 text-white font-sans space-y-3.5">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <h4 className="text-xs font-bold text-orange-400 font-mono">Figma Auto Layout Easing Bezier Control</h4>
            <span className="bg-orange-100 text-orange-850 text-[9px] font-bold px-1.5 py-0.5 rounded font-mono uppercase">cubic-bezier</span>
          </div>
          <p className="text-[11px] text-slate-300">Adjust the bezier anchor coordinates to alter active animation curves, easing rates, and frame timings.</p>
          
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono text-gray-400">
              <span>Anchor X Acceleration:</span>
              <span className="text-amber-500 font-bold">{figmaBezierX}%</span>
            </div>
            <input 
              type="range" 
              min="10" 
              max="90" 
              value={figmaBezierX} 
              onChange={(e) => setFigmaBezierX(parseInt(e.target.value))}
              className="w-full accent-orange-500 h-1 bg-slate-850 rounded"
            />
          </div>

          <div className="h-20 bg-slate-950 border border-slate-850 rounded-xl relative overflow-hidden flex items-center">
            {/* Animated bouncing particle mapping bezier curve speed */}
            <div 
              style={{ 
                left: `${figmaBezierX}%`, 
                animationDuration: `${(100 - figmaBezierX) * 20 + 400}ms` 
              }} 
              className="w-3.5 h-3.5 bg-orange-500 rounded-full shadow border-2 border-white absolute animate-bounce"
            ></div>
            <div className="w-full h-[1px] bg-slate-800"></div>
          </div>
        </div>
      );
    }

    if (isPublic) {
      const paceWord = publicSpeakerVolume > 75 ? "FAST / HURRIED" : (publicSpeakerVolume < 40 ? "SLOW / STAGE DELAY" : "IDEAL pacing pace");
      return (
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-4 text-white font-sans space-y-3.5">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <h4 className="text-xs font-bold text-sky-400 font-mono">Speaker Teleprompter Presentation Pacer</h4>
            <span className="bg-sky-100 text-sky-850 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">WPM Metrics</span>
          </div>
          <p className="text-[11px] text-slate-300">Set pitch frequency and speaking pacing limits. Review speech triggers dynamically.</p>

          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono text-gray-400">
              <span>Speaking Pacing Speed (WPM):</span>
              <span className="text-sky-400 font-bold">{publicSpeakerVolume * 2} Words/Min</span>
            </div>
            <input 
              type="range" 
              min="20" 
              max="100" 
              value={publicSpeakerVolume} 
              onChange={(e) => setPublicSpeakerVolume(parseInt(e.target.value))}
              className="w-full accent-sky-400 h-1 bg-slate-850 rounded"
            />
          </div>

          <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl text-center text-[10px] italic font-medium leading-relaxed font-serif text-slate-300">
            &quot;In exactly fifteen seconds, a speaker must anchor their audience using strong narrative assertions...&quot;
            <div className="mt-2 text-[9px] text-sky-400 uppercase font-mono font-bold tracking-widest">{paceWord}</div>
          </div>
        </div>
      );
    }

    if (isChess) {
      const chessSteps = [
        { desc: "White to play. Find the overload skewer pattern.", board: "[ ] [ ] [ ] [R, White] ... [K, Black] ... [Q, Black]" },
        { desc: "Move 1. Rd8+ ! Forks Black King against back rank defender.", board: "[ ] [ ] [ ] [ ] ... [K, Back-rank d8] -> [R check]" },
        { desc: "Move 2. King forced to flee. Rd8 captures Black Queen! +9 material exchange.", board: "[ ] [ ] [R takes Q] [ ] ... [King fled]" }
      ];
      return (
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-4 text-white font-sans space-y-3">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <h4 className="text-xs font-bold text-amber-500 font-mono">Chess Tactics Overload Board</h4>
            <span className="bg-amber-100 text-amber-900 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">Puzzle Solver</span>
          </div>
          <p className="text-[11px] text-slate-300">Press study steps to analyze standard chess coordinate forks and pin combinations.</p>
          
          <div className="flex bg-slate-950 border border-slate-850 rounded-lg p-1.5 text-center text-[10px] font-mono text-amber-300 flex-col min-h-[55px] justify-center">
            {chessSteps[chessMoveIndex].board}
          </div>

          <div className="flex gap-1">
            {chessSteps.map((s, idx) => (
              <button 
                key={idx} 
                onClick={() => setChessMoveIndex(idx)}
                className={`flex-1 py-1 rounded text-[9px] font-bold transition-all ${
                  chessMoveIndex === idx ? "bg-amber-500 text-slate-950" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                }`}
              >
                Step {idx + 1}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-slate-400 italic font-mono leading-normal">{chessSteps[chessMoveIndex].desc}</p>
        </div>
      );
    }

    return null;
  };

  return (
    <div className={`p-6 sm:p-8 rounded-3xl border transition-all ${
      darkMode ? "bg-slate-800 border-slate-700 shadow-slate-950/20 shadow-2xl" : "bg-white border-blue-100 shadow-2xl"
    }`}>
      {/* Header close panel links */}
      <div className="flex justify-between items-center border-b border-gray-150/40 pb-4 mb-6">
        <div>
          <button 
            onClick={onClose}
            className="text-xs text-blue-600 font-bold hover:underline mb-1.5 flex items-center"
          >
            ← Back to User Learning Dashboard
          </button>
          <div className="flex items-center space-x-2.5">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">{skill.name}</h2>
            <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2 py-0.5 uppercase tracking-wide rounded">
              {skill.category}
            </span>
          </div>
        </div>
        
        <button 
          onClick={onClose}
          className="p-2 hover:bg-black/5 rounded-full text-gray-500 transition-colors"
          title="Close details portal"
        >
          <X size={20} />
        </button>
      </div>

      {/* Main content grid splitter */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left main pane (Videos stream list, player, notes panel) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Active video player stream card */}
          {activeVideo ? (
            <div className={`p-4 rounded-2xl border-2 overflow-hidden ${
              darkMode ? "bg-slate-900 border-slate-850" : "bg-slate-950 border-gray-900 shadow-lg"
            }`}>
              <div className="flex justify-between items-center text-white pb-3 border-b border-slate-850 mb-4 font-sans">
                <div>
                  <span className="text-[10px] text-blue-400 font-bold uppercase block tracking-wider">Lesson Lecture Slot Streaming</span>
                  <strong className="text-sm font-bold block">{activeVideo.title}</strong>
                </div>
                <span className="bg-white/10 text-white font-mono text-[10px] px-2 py-0.5 rounded font-bold">
                  ⏱️ {activeVideo.duration} Mins
                </span>
              </div>

              {/* Secure Embed Frame */}
              <div className="relative aspect-video rounded-xl bg-black overflow-hidden border border-slate-900">
                <iframe
                  src={activeVideo.url}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={activeVideo.title}
                ></iframe>
              </div>

              {/* Progress feedback and rating forms */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 mt-1 border-t border-slate-850 text-white">
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest block mb-1">Interactive Lesson Study Notes</label>
                  <textarea
                    rows={2}
                    value={typedNotes}
                    onChange={(e) => setTypedNotes(e.target.value)}
                    placeholder="Type customized learnings, pointers, formulas, or notes here..."
                    className="w-full bg-slate-900/60 border border-slate-800 p-2.5 rounded-lg text-[11px] text-white focus:outline-none placeholder-slate-650 font-mono"
                  ></textarea>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest block mb-1">Evaluate Video Lecture Quality</label>
                  <select 
                    value={lectureRating}
                    onChange={(e) => setLectureRating(parseInt(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 p-2 rounded-lg text-xs focus:outline-none font-sans"
                  >
                    <option value="5">⭐⭐⭐⭐⭐ 5/5 Stellar</option>
                    <option value="4">⭐⭐⭐⭐ 4/5 Excellent</option>
                    <option value="3">⭐⭐⭐ 3/5 Helpful</option>
                    <option value="2">⭐⭐ 2/5 Average</option>
                  </select>

                  <button
                    onClick={handleSaveNotesAndComplete}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-lg text-xs transition-colors flex items-center justify-center space-x-1.5"
                  >
                    <CheckCircle2 size={13} />
                    <span>Confirm Chapter Watch (+50 XP)</span>
                  </button>
                </div>
              </div>

              {/* Local Success Message */}
              {notesStatusMessage && (
                <div className="mt-3 bg-emerald-950/50 border border-emerald-900/40 text-emerald-400 p-2 text-center rounded text-[11px] font-bold animate-pulse">
                  {notesStatusMessage}
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 text-center rounded-2xl border bg-gray-50/50 border-gray-150/50">
              <Compass className="mx-auto text-indigo-400 mb-2 animate-bounce" size={32} />
              <strong className="text-sm font-bold block text-gray-900">Custom Playlist Playlist Loading...</strong>
              <p className="text-xs text-gray-500 mt-1">Videos for this skill topic are currently parsed or compiled by matching engines.</p>
            </div>
          )}

          {/* Skill Information Roadmap Card */}
          <div className="space-y-4">
            <h3 className="font-extrabold text-slate-900 text-base border-b border-gray-100 pb-2">
              Syllabus Roadmap & Milestones
            </h3>
            
            <p className="text-xs text-gray-500 leading-relaxed font-sans mt-1">
              {skill.description}
            </p>

            {/* Interactive Timeline Roadmap Steps */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {skill.roadmap?.map((step: string, index: number) => (
                <div 
                  key={index} 
                  className={`p-3 rounded-xl border flex items-start space-x-3 transition-colors ${
                    index < completedCount 
                      ? "bg-emerald-50/50 border-emerald-200/60 text-emerald-950" 
                      : (index === completedCount ? "bg-blue-50/40 border-blue-200/50 text-blue-950" : "bg-gray-50/20 border-gray-150/40 text-gray-400")
                  }`}
                >
                  <div className={`p-1.5 rounded-lg shrink-0 ${
                    index < completedCount ? "bg-emerald-100 text-emerald-700" : (index === completedCount ? "bg-blue-100 text-blue-700 animate-pulse" : "bg-gray-100 text-gray-400")
                  }`}>
                    {index < completedCount ? <Check size={12} /> : <BookOpen size={12} />}
                  </div>
                  <div>
                    <span className="text-xs font-bold block leading-snug">{step}</span>
                    <span className="text-[9px] block uppercase font-mono tracking-wider mt-0.5">
                      {index < completedCount ? "Completed Node" : (index === completedCount ? "In Active study" : "Next Milestone")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Study resources panel */}
          <div className="p-4 rounded-xl border border-blue-100 bg-blue-50/10 space-y-2">
            <h4 className="text-xs font-black text-blue-900 flex items-center">
              <Award className="mr-1.5" size={12} />
              RECOMMENDED MATERIALS & EXTRA READINGS:
            </h4>
            <div className="space-y-1 text-xs text-gray-600 pl-1">
              {skill.recommendedResources?.map((res: string, i: number) => (
                <div key={i} className="flex items-center space-x-1 hover:underline cursor-pointer text-blue-700">
                  <ExternalLink size={10} />
                  <span>{res}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Sidebar panel (Playlists list index, tutors panel, animations sandbox) */}
        <div className="space-y-6 lg:border-l lg:border-gray-150/40 lg:pl-6">
          
          {/* Progress Circular representation Widget */}
          <div className="p-4 rounded-2xl border border-gray-150 bg-gray-50/40 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-gray-400 font-extrabold uppercase block leading-none">Personal Progress</span>
              <strong className="text-lg font-black block mt-1 text-slate-900">{totalPossiblePercent}% Ratio</strong>
              <span className="text-[10px] text-gray-500 mt-1 block">
                {completedCount} of {skillVideos.length} Chapters Complete
              </span>
            </div>

            {/* Circular canvas representation */}
            <div className="relative w-14 h-14 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="28" cy="28" r="23" stroke="#e2e8f0" strokeWidth="4" fill="transparent" />
                <circle cx="28" cy="28" r="23" stroke="#4f46e5" strokeWidth="4" fill="transparent" 
                        strokeDasharray={144} strokeDashoffset={144 - (144 * totalPossiblePercent) / 100} />
              </svg>
              <span className="absolute text-[10px] font-bold text-indigo-700">{totalPossiblePercent}%</span>
            </div>
          </div>

          {/* Chapters & Playlists list */}
          <div className="space-y-3">
            <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest">CHAPTER PLAYLIST</h4>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {skillVideos.map((vid, id) => {
                const isWatched = userProgress.some(p => p.video_id === vid.id && p.completed);
                const isActive = activeVideo && activeVideo.id === vid.id;

                return (
                  <div 
                    key={vid.id}
                    onClick={() => setActiveVideo(vid)}
                    className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex justify-between items-center ${
                      isActive 
                        ? "bg-indigo-600 border-indigo-700 text-white shadow-md font-bold" 
                        : "bg-white border-gray-200 hover:bg-slate-50 text-slate-800"
                    }`}
                  >
                    <div className="flex items-center space-x-2 w-11/12">
                      <div className={`p-1 rounded ${isActive ? "bg-white/20 text-white" : "bg-indigo-50 text-indigo-700"}`}>
                        {isWatched ? <CheckCircle2 size={12} className="fill-emerald-500 text-white" /> : <Play size={12} />}
                      </div>
                      <span className="truncate leading-tight block">{id + 1}. {vid.title}</span>
                    </div>
                    <span className="text-[9px] font-mono opacity-60 shrink-0">{vid.duration}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dynamic Interactive Memory/Animation Sandbox Frame */}
          {renderInteractiveTutorialPanel() && (
            <div className="space-y-3">
              <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center">
                <Sparkles size={11} className="mr-1 text-blue-500 animate-spin" />
                INTEACTIVE COMPILATION SIMULATOR
              </h4>
              {renderInteractiveTutorialPanel()}
            </div>
          )}

          {/* Matches & Advisor Tutors board for this skill */}
          <div className="space-y-3">
            <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center">
              <UserCheck size={11} className="mr-1 text-emerald-500" />
              PEER ADVISORS FOR THIS SKILL
            </h4>
            
            {skillMentors.length === 0 ? (
              <p className="text-[11px] text-gray-400 italic p-3 border border-dashed border-gray-150 bg-gray-50/20 rounded-xl">
                No active peers list swaps for {skill.name} this evening. Fill profile listings to fetch.
              </p>
            ) : (
              <div className="space-y-2.5">
                {skillMentors.map((match) => {
                  const isUserA = user.id === match.user_a_id;
                  const mentorName = isUserA ? match.user_b_name : match.user_a_name;
                  const mentorId = isUserA ? match.user_b_id : match.user_a_id;

                  return (
                    <div key={match.id} className="p-3 bg-indigo-50/20 border border-indigo-100 rounded-xl space-y-2 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="font-extrabold text-indigo-950">{mentorName}</span>
                        <span className="text-[9px] bg-amber-100 text-amber-900 border border-amber-200 rounded px-1.5 py-0.5 font-bold">
                          ★Rating {skill.mentorRating}
                        </span>
                      </div>
                      <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                        <span>Score: {match.compatibility_score}% Match</span>
                        <span>Avail: {match.availability || "Weekends"}</span>
                      </div>

                      <div className="flex gap-2.5 pt-1.5 border-t border-indigo-100/40">
                        <button 
                          onClick={() => onStartChat(mentorId, mentorName)}
                          className="flex-1 bg-white hover:bg-gray-100 border border-gray-200 text-slate-800 font-bold py-1 rounded-lg text-[10px] flex items-center justify-center space-x-1 transition-all"
                        >
                          <MessageSquare size={10} />
                          <span>Direct Chat</span>
                        </button>
                        <button 
                          onClick={() => onBookSession(match, skill.name, mentorId)}
                          className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1 rounded-lg text-[10px] flex items-center justify-center space-x-1 transition-all"
                        >
                          <Calendar size={10} />
                          <span>Book Session</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
