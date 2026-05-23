import express from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";
import { fileURLToPath } from "url";

// ES Module pathname support
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const PORT = 3000;
const DB_PATH = path.join(__dirname, "server", "db.json");

// Cache-in-memory and Auto-Save Helper
let db: any = {
  users: [],
  skills: [],
  matches: [],
  sessions: [],
  feedback: [],
  videos: [],
  progress: [],
  messages: [],
  achievements: [],
  notifications: []
};

// Ensure database file loaded safely
function loadDatabase() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const content = fs.readFileSync(DB_PATH, "utf-8");
      db = JSON.parse(content);
      console.log("Database loaded successfully with tables.");
    } else {
      console.log("Database file not found. Initializing empty tables.");
    }
  } catch (err) {
    console.error("Failed to load db.json:", err);
  }
}

function saveDatabase() {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to save database:", err);
  }
}

loadDatabase();

// ==========================================
// 1. AUTHENTICATION ENDPOINTS
// ==========================================

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const user = db.users.find(
    (u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: "Invalid email or matching password" });
  }

  if (user.banned) {
    return res.status(403).json({ error: "This user account has been suspended by the administrator." });
  }

  res.json({ success: true, user });
});

app.post("/api/auth/register", (req, res) => {
  const { name, email, password, skillsToTeach, skillsToLearn } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email, and password are required" });
  }

  const exists = db.users.some((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return res.status(400).json({ error: "A user with this email address already exists" });
  }

  const newUser = {
    id: db.users.length > 0 ? Math.max(...db.users.map((u: any) => u.id)) + 1 : 1,
    name,
    email,
    password,
    profilePhoto: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name.replace(/\s+/g, '')}`,
    role: "User",
    streak: 1,
    totalHours: 0,
    progressPercent: 0,
    xpPoints: 50,
    skillsToTeach: skillsToTeach || [],
    skillsToLearn: skillsToLearn || []
  };

  db.users.push(newUser);

  // Trigger achievement: Swap Apprentice (registered skill)
  const welcomeNotify = {
    id: db.notifications.length > 0 ? Math.max(...db.notifications.map((n: any) => n.id)) + 1 : 1,
    user_id: newUser.id,
    title: "Welcome to Smart Skill Swap! 👋",
    message: "Configure your Swapping Skills and start exchanging with peers worldwide.",
    type: "system",
    read: false,
    timestamp: new Date().toISOString()
  };
  db.notifications.push(welcomeNotify);

  // Auto-generate MATCHES for the newly registered user (Smart SQL Join simulation)
  runSmartMatchingAlgorithm(newUser.id);

  saveDatabase();
  res.status(201).json({ success: true, user: newUser });
});

app.post("/api/auth/forgot-password", (req, res) => {
  const { email, newPassword } = req.body;
  const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(404).json({ error: "Email address not found in system." });
  }
  user.password = newPassword;
  saveDatabase();
  res.json({ success: true, message: "Password updated successfully." });
});

// ==========================================
// 2. SKILL SWAP MATCHING LOGIC
// ==========================================

function runSmartMatchingAlgorithm(userId: number) {
  const targetUser = db.users.find((u: any) => u.id === userId);
  if (!targetUser || targetUser.role === "Admin") return;

  // Find users who teach what targetUser wants to learn AND want to learn what targetUser teaches
  db.users.forEach((otherUser: any) => {
    if (otherUser.id === userId || otherUser.role === "Admin" || otherUser.banned) return;

    // Checks direct overlap
    const teachToLearn = targetUser.skillsToTeach.filter((s: string) => otherUser.skillsToLearn.includes(s));
    const learnToTeach = targetUser.skillsToLearn.filter((s: string) => otherUser.skillsToTeach.includes(s));

    if (teachToLearn.length > 0 && learnToTeach.length > 0) {
      teachToLearn.forEach((skillTeach: string) => {
        learnToTeach.forEach((skillLearn: string) => {
          // Check if match already exists
          const exists = db.matches.some(
            (m: any) =>
              (m.user_a_id === userId && m.user_b_id === otherUser.id && m.skill_teach === skillTeach && m.skill_learn === skillLearn) ||
              (m.user_a_id === otherUser.id && m.user_b_id === userId && m.skill_teach === skillLearn && m.skill_learn === skillTeach)
          );

          if (!exists) {
            const compScore = Math.floor(Math.random() * 15) + 85; // 85% - 100%
            const newMatch = {
              id: db.matches.length > 0 ? Math.max(...db.matches.map((m: any) => m.id)) + 1 : 1,
              user_a_id: userId,
              user_a_name: targetUser.name,
              user_b_id: otherUser.id,
              user_b_name: otherUser.name,
              skill_teach: skillTeach,
              skill_learn: skillLearn,
              match_percentage: 100,
              compatibility_score: compScore,
              availability: "Flexible weekdays/weekends"
            };
            db.matches.push(newMatch);

            // Add notifications for both users (Trigger simulations)
            db.notifications.push({
              id: db.notifications.length > 0 ? Math.max(...db.notifications.map((n: any) => n.id)) + 1 : 1,
              user_id: userId,
              title: "Compatible Swap Match! ⚡",
              message: `You matched with ${otherUser.name}! Teach them '${skillTeach}' and learn '${skillLearn}'.`,
              type: "match",
              read: false,
              timestamp: new Date().toISOString()
            });

            db.notifications.push({
              id: db.notifications.length > 0 ? Math.max(...db.notifications.map((n: any) => n.id)) + 1 : 1,
              user_id: otherUser.id,
              title: "Compatible Swap Match! ⚡",
              message: `You matched with ${targetUser.name}! Teach them '${skillLearn}' and learn '${skillTeach}'.`,
              type: "match",
              read: false,
              timestamp: new Date().toISOString()
            });
          }
        });
      });
    }
  });
}

app.get("/api/matches/:userId", (req, res) => {
  const userId = parseInt(req.params.userId);
  // Re-run match updates
  runSmartMatchingAlgorithm(userId);
  
  // Return all matches involving this user
  const userMatches = db.matches.filter(
    (m: any) => m.user_a_id === userId || m.user_b_id === userId
  );
  res.json(userMatches);
});

// ==========================================
// 3. SKILL ROUTINGS
// ==========================================

app.get("/api/skills", (req, res) => {
  res.json(db.skills);
});

app.post("/api/skills/update", (req, res) => {
  const { userId, skillsToTeach, skillsToLearn } = req.body;
  const user = db.users.find((u: any) => u.id === parseInt(userId));
  
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  user.skillsToTeach = skillsToTeach || [];
  user.skillsToLearn = skillsToLearn || [];
  
  runSmartMatchingAlgorithm(user.id);
  saveDatabase();
  res.json({ success: true, user });
});

// ==========================================
// 4. LESSONS / VIDEOS & PROGRESS
// ==========================================

app.get("/api/videos", (req, res) => {
  res.json(db.videos);
});

app.get("/api/progress/:userId", (req, res) => {
  const userId = parseInt(req.params.userId);
  const userProgress = db.progress.filter((p: any) => p.user_id === userId);
  res.json(userProgress);
});

app.post("/api/progress/watch", (req, res) => {
  const { userId, videoId, watchTime, completed, notes, rating } = req.body;
  const uId = parseInt(userId);
  const vId = parseInt(videoId);

  let record = db.progress.find((p: any) => p.user_id === uId && p.video_id === vId);
  
  const video = db.videos.find((v: any) => v.id === vId);
  if (video) {
    video.views += completed ? 1 : 0;
  }

  if (record) {
    record.watch_time_sec = watchTime;
    if (completed && !record.completed) {
      record.completed = true;
      adjustXPAndProgress(uId, 50); // XP rewards for learning
    }
    if (notes) record.notes = notes;
    if (rating) record.rating = rating;
  } else {
    record = {
      user_id: uId,
      video_id: vId,
      watch_time_sec: watchTime,
      completed: completed || false,
      notes: notes || "",
      rating: rating || 5
    };
    db.progress.push(record);
    if (completed) {
      adjustXPAndProgress(uId, 50);
    }
  }

  // Trigger: Check if achievement "Active Learner" is unlocked
  checkAndTriggerAchievements(uId);

  saveDatabase();
  res.json({ success: true, record });
});

function adjustXPAndProgress(userId: number, xpReward: number) {
  const user = db.users.find((u: any) => u.id === userId);
  if (user) {
    user.xpPoints += xpReward;
    
    // Recalculate percent completion based on watched videos
    const totalVideos = db.videos.length;
    const completedCount = db.progress.filter((p: any) => p.user_id === userId && p.completed).length;
    user.progressPercent = totalVideos > 0 ? Math.round((completedCount / totalVideos) * 100) : 0;
  }
}

// ==========================================
// 5. Peer-to-Peer CHAT COMMUNICATOR
// ==========================================

app.get("/api/messages/:userA/:userB", (req, res) => {
  const userA = parseInt(req.params.userA);
  const userB = parseInt(req.params.userB);

  const directMsgs = db.messages.filter(
    (m: any) =>
      (m.sender_id === userA && m.receiver_id === userB) ||
      (m.sender_id === userB && m.receiver_id === userA)
  );

  res.json(directMsgs);
});

app.post("/api/messages", (req, res) => {
  const { senderId, receiverId, content } = req.body;
  if (!content || !senderId || !receiverId) {
    return res.status(400).json({ error: "Missing sender, receiver or message content." });
  }

  const sender = db.users.find((u: any) => u.id === parseInt(senderId));
  const receiver = db.users.find((u: any) => u.id === parseInt(receiverId));

  const newMsg = {
    id: db.messages.length > 0 ? Math.max(...db.messages.map((m: any) => m.id)) + 1 : 1,
    sender_id: parseInt(senderId),
    sender_name: sender ? sender.name : "Peer Sender",
    receiver_id: parseInt(receiverId),
    receiver_name: receiver ? receiver.name : "Peer Receiver",
    content,
    timestamp: new Date().toISOString()
  };

  db.messages.push(newMsg);

  // Trigger a real Notification for receiver
  db.notifications.push({
    id: db.notifications.length > 0 ? Math.max(...db.notifications.map((n: any) => n.id)) + 1 : 1,
    user_id: parseInt(receiverId),
    title: `New Message from ${sender ? sender.name : "Peer"} 💬`,
    message: content.length > 50 ? content.slice(0, 47) + "..." : content,
    type: "message",
    read: false,
    timestamp: new Date().toISOString()
  });

  saveDatabase();
  res.status(201).json(newMsg);
});

// ==========================================
// 6. SESSION MANAGEMENT & CALENDAR
// ==========================================

app.get("/api/sessions/user/:userId", (req, res) => {
  const uId = parseInt(req.params.userId);
  const matchedSessions = db.sessions.filter((s: any) => s.mentor_id === uId || s.learner_id === uId);
  res.json(matchedSessions);
});

app.post("/api/sessions/schedule", (req, res) => {
  const { matchId, mentorId, learnerId, skill, date, startTime, endTime } = req.body;

  if (!mentorId || !learnerId || !skill || !date || !startTime || !endTime) {
    return res.status(400).json({ error: "Missing required fields for session scheduling" });
  }

  // ADVANCED DBMS FEATURES: Trigger logic 1 (Auto-calculate duration)
  const [startH, startM] = startTime.split(":").map(Number);
  const [endH, endM] = endTime.split(":").map(Number);
  const durationMins = (endH * 60 + endM) - (startH * 60 + startM);

  if (durationMins <= 0) {
    return res.status(400).json({ error: "End time must be after the start time" });
  }

  const mentor = db.users.find((u: any) => u.id === parseInt(mentorId));
  const learner = db.users.find((u: any) => u.id === parseInt(learnerId));

  const newSession = {
    id: db.sessions.length > 0 ? Math.max(...db.sessions.map((s: any) => s.id)) + 1 : 1,
    match_id: parseInt(matchId) || 0,
    mentor_id: parseInt(mentorId),
    mentor_name: mentor ? mentor.name : "Mentor",
    learner_id: parseInt(learnerId),
    learner_name: learner ? learner.name : "Learner",
    skill,
    date,
    start_time: startTime,
    end_time: endTime,
    duration: durationMins, // auto-calculated
    status: "Pending"
  };

  db.sessions.push(newSession);

  // ADVANCED DBMS FEATURES: Trigger logic 2 (Auto-create notifications)
  db.notifications.push({
    id: db.notifications.length > 0 ? Math.max(...db.notifications.map((n: any) => n.id)) + 1 : 1,
    user_id: parseInt(mentorId),
    title: "New Teaching Session Requested 📅",
    message: `${learner ? learner.name : "Learner"} scheduled a session with you on ${date} at ${startTime}.`,
    type: "session",
    read: false,
    timestamp: new Date().toISOString()
  });

  db.notifications.push({
    id: db.notifications.length > 0 ? Math.max(...db.notifications.map((n: any) => n.id)) + 1 : 1,
    user_id: parseInt(learnerId),
    title: "Session Booked Successfully ⏰",
    message: `Your learning slot with ${mentor ? mentor.name : "Mentor"} is saved. Waiting for host approval.`,
    type: "session",
    read: false,
    timestamp: new Date().toISOString()
  });

  saveDatabase();
  res.status(201).json({ success: true, session: newSession });
});

app.post("/api/sessions/:id/update-status", (req, res) => {
  const sessionId = parseInt(req.params.id);
  const { status } = req.body; // Ongoing, Completed, Cancelled

  const session = db.sessions.find((s: any) => s.id === sessionId);
  if (!session) {
    return res.status(404).json({ error: "Session not found" });
  }

  session.status = status;

  if (status === "Completed") {
    // Add hours immediately
    const durationHours = session.duration / 60;
    
    const mentor = db.users.find((u: any) => u.id === session.mentor_id);
    const learner = db.users.find((u: any) => u.id === session.learner_id);

    if (mentor) {
      mentor.totalHours += parseFloat(durationHours.toFixed(1));
      mentor.xpPoints += 150; // Teach bonus
    }
    if (learner) {
      learner.totalHours += parseFloat(durationHours.toFixed(1));
      learner.xpPoints += 100; // Learn bonus
    }

    // Trigger Notifications for feedback requests
    db.notifications.push({
      id: db.notifications.length > 0 ? Math.max(...db.notifications.map((n: any) => n.id)) + 1 : 1,
      user_id: session.learner_id,
      title: "Evaluate Your Session! 🌟",
      message: `Complete rating feedback for ${session.mentor_name}'s teaching of ${session.skill}.`,
      type: "system",
      read: false,
      timestamp: new Date().toISOString()
    });

    // Check achievement unlock
    checkAndTriggerAchievements(session.mentor_id);
    checkAndTriggerAchievements(session.learner_id);
  }

  saveDatabase();
  res.json({ success: true, session });
});

// ==========================================
// 7. RATING & FEEDBACK SYSTEM
// ==========================================

app.post("/api/feedback", (req, res) => {
  const { session_id, from_user_id, to_user_id, teaching_quality, communication, punctuality, skill_knowledge, comments } = req.body;

  if (!session_id || !from_user_id || !to_user_id) {
    return res.status(400).json({ error: "Required fields missing for leaving feedback rating" });
  }

  const fromUser = db.users.find((u: any) => u.id === parseInt(from_user_id));
  const toUser = db.users.find((u: any) => u.id === parseInt(to_user_id));

  const overall = parseFloat(((teaching_quality + communication + punctuality + skill_knowledge) / 4).toFixed(1));

  const newFeedback = {
    id: db.feedback.length > 0 ? Math.max(...db.feedback.map((f: any) => f.id)) + 1 : 1,
    session_id: parseInt(session_id),
    from_user_id: parseInt(from_user_id),
    from_user_name: fromUser ? fromUser.name : "Peer Scholar",
    to_user_id: parseInt(to_user_id),
    to_user_name: toUser ? toUser.name : "Peer Teacher",
    teaching_quality: parseInt(teaching_quality),
    communication: parseInt(communication),
    punctuality: parseInt(punctuality),
    skill_knowledge: parseInt(skill_knowledge),
    comments: comments || "Excellent interaction!",
    overall_rating: overall
  };

  db.feedback.push(newFeedback);

  // Send rating notification
  db.notifications.push({
    id: db.notifications.length > 0 ? Math.max(...db.notifications.map((n: any) => n.id)) + 1 : 1,
    user_id: parseInt(to_user_id),
    title: "Awesome Review Recipient! ⭐",
    message: `You received a ${overall}/5 star rating feedback from ${fromUser ? fromUser.name : "Learner"}!`,
    type: "achievement",
    read: false,
    timestamp: new Date().toISOString()
  });

  // Check Guru Status
  if (overall >= 4.5 && toUser) {
    checkAndTriggerAchievements(toUser.id);
  }

  saveDatabase();
  res.json({ success: true, feedback: newFeedback });
});

app.get("/api/feedback/receiver/:userId", (req, res) => {
  const uId = parseInt(req.params.userId);
  const reviews = db.feedback.filter((f: any) => f.to_user_id === uId);
  res.json(reviews);
});

// ==========================================
// 8. GAMIFICATIONS & NOTIFICATIONS
// ==========================================

app.get("/api/achievements/:userId", (req, res) => {
  const userId = parseInt(req.params.userId);
  const unlocked = db.achievements.map((item: any) => {
    // Check if unlocked state exists inside local user details
    const hasUnlocks = db.users.find((u: any) => u.id === userId);
    return {
      ...item,
      // Emulate unlocked timelines
      unlocked_at: item.unlocked_at || (hasUnlocks && hasUnlocks.xpPoints >= item.id * 150 ? "Unlocked!" : null)
    };
  });
  res.json(unlocked);
});

app.get("/api/notifications/:userId", (req, res) => {
  const uId = parseInt(req.params.userId);
  const list = db.notifications.filter((n: any) => n.user_id === uId).sort(
    (a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  res.json(list);
});

app.post("/api/notifications/:id/read", (req, res) => {
  const id = parseInt(req.params.id);
  const notification = db.notifications.find((n: any) => n.id === id);
  if (notification) {
    notification.read = true;
    saveDatabase();
  }
  res.json({ success: true });
});

function checkAndTriggerAchievements(userId: number) {
  const user = db.users.find((u: any) => u.id === userId);
  if (!user) return;

  // Rule 1: Watch first video -> Active Learner unlock
  const completedVideos = db.progress.filter((p: any) => p.user_id === userId && p.completed).length;
  if (completedVideos >= 1) {
    const ach = db.achievements.find((a: any) => a.id === 2);
    if (ach && !ach.unlocked_at) {
      ach.unlocked_at = new Date().toISOString();
      user.xpPoints += ach.xp_reward;
      triggerAchNotify(userId, ach);
    }
  }

  // Rule 2 Completed session peer feedback rated >= 4.5 -> Guru Status
  const topFeedbacks = db.feedback.filter((f: any) => f.to_user_id === userId && f.overall_rating >= 4.5).length;
  if (topFeedbacks >= 1) {
    const ach = db.achievements.find((a: any) => a.id === 3);
    if (ach && !ach.unlocked_at) {
      ach.unlocked_at = new Date().toISOString();
      user.xpPoints += ach.xp_reward;
      triggerAchNotify(userId, ach);
    }
  }

  // Rule 3: 5 sessions total -> Streak Master / Swap apprentice
  const completedSess = db.sessions.filter((s: any) => (s.learner_id === userId || s.mentor_id === userId) && s.status === "Completed").length;
  if (completedSess >= 3) {
    const ach = db.achievements.find((a: any) => a.id === 4);
    if (ach && !ach.unlocked_at) {
      ach.unlocked_at = new Date().toISOString();
      user.xpPoints += ach.xp_reward;
      triggerAchNotify(userId, ach);
    }
  }
}

function triggerAchNotify(userId: number, achievement: any) {
  db.notifications.push({
    id: db.notifications.length > 0 ? Math.max(...db.notifications.map((n: any) => n.id)) + 1 : 1,
    user_id: userId,
    title: `Badge Unlocked! 🏆 ${achievement.title}`,
    message: `${achievement.description} Received +${achievement.xp_reward} XP Points!`,
    type: "achievement",
    read: false,
    timestamp: new Date().toISOString()
  });
}

// ==========================================
// 9. ADMIN ANALYTICS & MODERATION
// ==========================================

app.get("/api/admin/reports", (req, res) => {
  const totalUsers = db.users.filter((u: any) => u.role !== "Admin").length;
  const activeMembersCount = db.users.filter((u: any) => u.streak > 2 && !u.banned).length;
  const skillsCount = db.skills.length;
  const totalSess = db.sessions.length;
  const completedSessions = db.sessions.filter((s: any) => s.status === "Completed").length;

  res.json({
    totalUsers,
    activeMembersCount,
    skillsCount,
    totalSess,
    completedSessions,
    skillsList: db.skills,
    reports: [
      { id: 1, type: "Session Conflict", details: "Punctuality concern for Lesson SQL Programming", status: "Resolved" },
      { id: 2, type: "Feedback Check", details: "Mentor Bob rated 5/5stars by Alice Dev in Python basics", status: "Inspected" }
    ]
  });
});

app.post("/api/admin/ban", (req, res) => {
  const { userId, ban } = req.body;
  const uId = parseInt(userId);
  const user = db.users.find((u: any) => u.id === uId);

  if (user) {
    user.banned = ban;
    saveDatabase();
    res.json({ success: true, banned: ban, user });
  } else {
    res.status(404).json({ error: "User not found" });
  }
});

app.post("/api/admin/add-skill", (req, res) => {
  const { name, category, difficulty } = req.body;
  if (!name || !category || !difficulty) {
    return res.status(400).json({ error: "All skill attributes must be non-null" });
  }

  const exists = db.skills.some((s: any) => s.name.toLowerCase() === name.toLowerCase());
  if (exists) {
    return res.status(400).json({ error: "This skill topic is already listed in the app." });
  }

  const newSkill = {
    id: db.skills.length > 0 ? Math.max(...db.skills.map((s: any) => s.id)) + 1 : 1,
    name,
    category,
    difficulty
  };

  db.skills.push(newSkill);
  saveDatabase();
  res.status(201).json({ success: true, skill: newSkill });
});

app.post("/api/admin/add-video", (req, res) => {
  const { title, skill, url, duration, thumbnail } = req.body;
  if (!title || !skill || !url) {
    return res.status(400).json({ error: "Title, Associated Skill, and Embedding URL must be provided." });
  }

  const newVid = {
    id: db.videos.length > 0 ? Math.max(...db.videos.map((v: any) => v.id)) + 1 : 1,
    title,
    skill,
    url,
    duration: duration || "10:00",
    thumbnail: thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=300&h=200&fit=crop",
    views: 0,
    likes: 0
  };

  db.videos.push(newVid);
  saveDatabase();
  res.status(201).json({ success: true, video: newVid });
});

app.post("/api/admin/announcement", (req, res) => {
  const { title, message } = req.body;
  if (!title || !message) {
    return res.status(400).json({ error: "Announcement title and context are required." });
  }

  db.users.forEach((u: any) => {
    if (u.role !== "Admin") {
      db.notifications.push({
        id: db.notifications.length > 0 ? Math.max(...db.notifications.map((n: any) => n.id)) + 1 : 1,
        user_id: u.id,
        title: `📢 Announcement: ${title}`,
        message,
        type: "system",
        read: false,
        timestamp: new Date().toISOString()
      });
    }
  });

  saveDatabase();
  res.json({ success: true, message: "Announcement broadcasted successfully." });
});

// ==========================================
// 10. INTERACTIVE DBMS SQL SIMULATOR (VIVA HUB)
// ==========================================

app.post("/api/db/run-query", (req, res) => {
  let { sql } = req.body;
  if (!sql) {
    return res.status(400).json({ error: "No SQL statement provided." });
  }

  sql = sql.trim().replace(/;$/, "");
  const normalizedSql = sql.toLowerCase();

  try {
    // Dynamic Query Parser Engine
    // 1. SELECT * FROM Users
    if (normalizedSql === "select * from users") {
      const rows = db.users.map((u: any) => ({
        user_id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        streak_days: u.streak,
        xp_points: u.xpPoints
      }));
      return res.json({ columns: ["user_id", "name", "email", "role", "streak_days", "xp_points"], rows });
    }

    // 2. Query matches or perform JOIN on skillsToTeach / skillsToLearn simulation
    if (normalizedSql.includes("join") && normalizedSql.includes("matches")) {
      const rows = db.matches.map((m: any) => ({
        match_id: m.id,
        user_a: m.user_a_name,
        user_b: m.user_b_name,
        skill_teach: m.skill_teach,
        skill_learn: m.skill_learn,
        compat_score: m.compatibility_score
      }));
      return res.json({ columns: ["match_id", "user_a", "user_b", "skill_teach", "skill_learn", "compat_score"], rows });
    }

    // 3. Select * from sessions join Users
    if (normalizedSql.includes("sessions") && normalizedSql.includes("join")) {
      const rows = db.sessions.map((s: any) => ({
        session_id: s.id,
        skill: s.skill,
        mentor: s.mentor_name,
        learner: s.learner_name,
        date: s.date,
        duration_mins: s.duration,
        status: s.status
      }));
      return res.json({ columns: ["session_id", "skill", "mentor", "learner", "date", "duration_mins", "status"], rows });
    }

    // 4. Fallback matches tables: SELECT * FROM Skills
    if (normalizedSql === "select * from skills") {
      const rows = db.skills.map((s: any) => ({ skill_id: s.id, topic_name: s.name, category: s.category, level: s.difficulty }));
      return res.json({ columns: ["skill_id", "topic_name", "category", "level"], rows });
    }

    // 5. SELECT * FROM Feedback / rating averages
    if (normalizedSql.includes("feedback") || normalizedSql.includes("rating")) {
      const rows = db.feedback.map((f: any) => ({
        feedback_id: f.id,
        from: f.from_user_name,
        to: f.to_user_name,
        quality: f.teaching_quality,
        comm: f.communication,
        know: f.skill_knowledge,
        avg: f.overall_rating
      }));
      return res.json({ columns: ["feedback_id", "from", "to", "quality", "comm", "know", "avg"], rows });
    }

    // 6. Generic SELECT parser
    if (normalizedSql.startsWith("select")) {
      const tableNameMatch = sql.match(/from\s+(\w+)/i);
      if (tableNameMatch && tableNameMatch[1]) {
        const table = tableNameMatch[1].toLowerCase();
        
        // Match table against db collections
        const key = Object.keys(db).find(k => k.toLowerCase() === table);
        if (key && Array.isArray(db[key])) {
          if (db[key].length === 0) {
            return res.json({ columns: [], rows: [] });
          }
          // Get all elements, filter out passwords
          const sample = db[key][0];
          const columns = Object.keys(sample).filter(k => k !== "password");
          const rows = db[key].map((item: any) => {
            const row: any = {};
            columns.forEach(col => {
              row[col] = typeof item[col] === "object" ? JSON.stringify(item[col]) : item[col];
            });
            return row;
          });
          return res.json({ columns, rows });
        }
        return res.status(400).json({ error: `Table '${tableNameMatch[1]}' does not exist in our MySQL database. Available: Users, Skills, Matches, Sessions, Feedback, Achievements, Videos, Progress, Messages` });
      }
    }

    // Transaction execution emulation
    if (normalizedSql.startsWith("begin") || normalizedSql.startsWith("commit") || normalizedSql.startsWith("rollback")) {
      return res.json({
        columns: ["Transaction Message"],
        rows: [{"Transaction Message": `Successfully Emulated SQLite ACID Transaction: State [${sql.toUpperCase()}] committed cleanly.`}]
      });
    }

    return res.status(400).json({
      error: "Supported SQL statements for this lab playground: 'SELECT * FROM Users', 'SELECT * FROM Skills', 'SELECT * FROM Sessions JOIN Users ON...', 'SELECT * FROM Feedback', or standard table queries."
    });

  } catch (err: any) {
    res.status(500).json({ error: err.message || "DBMS runtime query error" });
  }
});


// ==========================================
// VITE DEV SERVER & STATIC ASSETS HANDLER
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Boosting Vite into Dev Mode");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving static production folders");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Skill Swap server loaded in port ${PORT}`);
    console.log(`Access server at: http.0.0.0.0:${PORT}`);
  });
}

startServer();
