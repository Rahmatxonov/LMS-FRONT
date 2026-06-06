export type QuestionType = 'multiple_choice' | 'true_false' | 'image' | 'speed' | 'elimination';
export type SessionStatus = 'waiting' | 'active' | 'finished';

export interface Quiz {
  id: string;
  title: string;
  description: string | null;
  teacher_id: string;
  teacher_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Question {
  id: string;
  quiz_id: string;
  question_text: string;
  image_url: string | null;
  question_type: QuestionType;
  options: string[];
  correct_answer: number;
  time_limit: number;
  points: number;
  order_index: number;
  created_at: string;
}

export interface GameSession {
  id: string;
  quiz_id: string;
  quiz_title: string | null;
  group_id: string;
  group_name: string | null;
  teacher_id: string;
  teacher_name: string | null;
  status: SessionStatus;
  current_question_index: number;
  question_started_at: string | null;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
}

export interface SessionPlayer {
  id: string;
  session_id: string;
  student_id: string;
  student_name: string;
  score: number;
  is_eliminated: boolean;
  joined_at: string;
}

export interface PlayerAnswer {
  id: string;
  session_id: string;
  player_id: string;
  question_id: string;
  selected_answer: number;
  is_correct: boolean;
  response_time_ms: number;
  points_earned: number;
  answered_at: string;
}
