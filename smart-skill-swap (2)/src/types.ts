// Shared Types for Smart Skill Swap

export interface User {
  id: number;
  name: string;
  email: string;
  profilePhoto: string;
  role: 'User' | 'Admin';
  streak: number;
  totalHours: number;
  progressPercent: number;
  xpPoints: number;
  skillsToTeach: string[]; // e.g. ["Python", "SQL"]
  skillsToLearn: string[]; // e.g. ["C", "CSS"]
  banned?: boolean;
}

export interface Skill {
  id: number;
  name: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface Match {
  id: number;
  user_a_id: number;
  user_a_name: string;
  user_b_id: number;
  user_b_name: string;
  skill_teach: string; // What A teaches B
  skill_learn: string; // What B teaches A
  match_percentage: number;
  compatibility_score: number;
  availability: string; // e.g., "Weekends", "Evenings"
}

export interface Session {
  id: number;
  match_id: number;
  mentor_id: number;
  mentor_name: string;
  learner_id: number;
  learner_name: string;
  skill: string;
  date: string;
  start_time: string;
  end_time: string;
  duration: number; // in mins
  status: 'Pending' | 'Ongoing' | 'Completed' | 'Cancelled';
}

export interface Feedback {
  id: number;
  session_id: number;
  from_user_id: number;
  from_user_name: string;
  to_user_id: number;
  to_user_name: string;
  teaching_quality: number; // 1-5
  communication: number; // 1-5
  punctuality: number; // 1-5
  skill_knowledge: number; // 1-5
  comments: string;
  overall_rating: number;
}

export interface Video {
  id: number;
  title: string;
  skill: string;
  url: string; // e.g. youtube embed or mock
  duration: string; // e.g. "12:45"
  thumbnail: string;
  completed?: boolean;
  views: number;
  likes: number;
}

export interface Progress {
  user_id: number;
  video_id: number;
  watch_time_sec: number;
  completed: boolean;
  notes?: string;
  rating?: number;
}

export interface Message {
  id: number;
  sender_id: number;
  sender_name: string;
  receiver_id: number;
  receiver_name: string;
  content: string;
  timestamp: string;
}

export interface Achievement {
  id: number;
  title: string;
  description: string;
  badge_icon: string;
  xp_reward: number;
  unlocked_at?: string; // date string if unlocked
}

export interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  type: 'match' | 'session' | 'message' | 'achievement' | 'system';
  read: boolean;
  timestamp: string;
}
