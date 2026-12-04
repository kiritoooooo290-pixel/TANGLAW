export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export type Subject = {
  id: string;
  name: string;
  description: string;
  accent: string;
};

export type Lesson = {
  id: string;
  subject: string;
  title: string;
  difficulty: Difficulty;
  duration: string;
  explanation: string;
  keyConcepts: string[];
  equations: string[];
  examples: string[];
  challenge: string;
};

export type PostCategory = "Questions" | "Tutorials" | "Reviewers" | "Discussions";
export type PostModerationStatus = "pending" | "approved" | "needs_review" | "rejected";

export type CommunityPostEngagement = {
  post_id: string;
  vote_count: number;
  comment_count: number;
  user_vote: -1 | 0 | 1;
  is_saved: boolean;
};

export type Post = {
  id: string;
  userId?: string;
  title: string;
  category: PostCategory;
  status?: PostModerationStatus;
  author: string;
  date: string;
  votes: number;
  comments: number;
  isSaved?: boolean;
  userVote?: -1 | 0 | 1;
  content: string;
};

export type Comment = {
  id: string;
  author: string;
  date: string;
  content: string;
};

export type Question = {
  id: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  topic: QuizTopic;
  lessonId: string;
  lessonSection: "lesson-explanation" | "lesson-equations";
};

export type QuizTopic = "current-and-charge" | "ohms-law" | "power-and-energy" | "efficiency";

export type Quiz = {
  id: string;
  subject: string;
  title: string;
  questions: Question[];
};

export type CircuitComponentType = "Voltage Source" | "Resistor" | "Wire" | "Ground" | "Switch";

export type CircuitComponent = {
  id: string;
  type: CircuitComponentType;
  label: string;
  value: number;
  unit: string;
  x: number;
  y: number;
  rotation: number;
};

export type Simulation = {
  id: string;
  name: string;
  isRunning: boolean;
  sourceVoltage: number;
  resistorValue: number;
  current: number;
  power: number;
  components: CircuitComponent[];
};

export type SearchItem = {
  id: string;
  type: "Lesson" | "Post" | "Reviewer" | "Question" | "Subject";
  title: string;
  description: string;
};
