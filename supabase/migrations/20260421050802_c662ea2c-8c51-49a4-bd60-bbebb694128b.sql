
-- Quizzes (savollar to'plami / mavzu)
CREATE TABLE public.quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  teacher_id TEXT NOT NULL,
  teacher_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Questions
CREATE TABLE public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  image_url TEXT,
  question_type TEXT NOT NULL DEFAULT 'multiple_choice',
    -- multiple_choice | true_false | image | speed | elimination
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
    -- ["A","B","C","D"] yoki ["true","false"]
  correct_answer INTEGER NOT NULL DEFAULT 0,
    -- options ichidagi index
  time_limit INTEGER NOT NULL DEFAULT 20,
  points INTEGER NOT NULL DEFAULT 1000,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Game sessions
CREATE TABLE public.game_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  quiz_title TEXT,
  group_id TEXT NOT NULL,
  group_name TEXT,
  teacher_id TEXT NOT NULL,
  teacher_name TEXT,
  status TEXT NOT NULL DEFAULT 'waiting',
    -- waiting | active | finished
  current_question_index INTEGER NOT NULL DEFAULT -1,
  question_started_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  finished_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Session players
CREATE TABLE public.session_players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.game_sessions(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL,
  student_name TEXT NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  is_eliminated BOOLEAN NOT NULL DEFAULT false,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(session_id, student_id)
);

-- Player answers
CREATE TABLE public.player_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.game_sessions(id) ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES public.session_players(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  selected_answer INTEGER NOT NULL,
  is_correct BOOLEAN NOT NULL DEFAULT false,
  response_time_ms INTEGER NOT NULL DEFAULT 0,
  points_earned INTEGER NOT NULL DEFAULT 0,
  answered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(player_id, question_id)
);

-- Indexes
CREATE INDEX idx_questions_quiz ON public.questions(quiz_id, order_index);
CREATE INDEX idx_sessions_status ON public.game_sessions(status);
CREATE INDEX idx_sessions_group ON public.game_sessions(group_id);
CREATE INDEX idx_players_session ON public.session_players(session_id);
CREATE INDEX idx_answers_session ON public.player_answers(session_id);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER trg_quizzes_updated
  BEFORE UPDATE ON public.quizzes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- RLS yoqish
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_answers ENABLE ROW LEVEL SECURITY;

-- Mock auth uchun ochiq policy (anon va authenticated)
CREATE POLICY "open_all_quizzes" ON public.quizzes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "open_all_questions" ON public.questions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "open_all_sessions" ON public.game_sessions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "open_all_players" ON public.session_players FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "open_all_answers" ON public.player_answers FOR ALL USING (true) WITH CHECK (true);

-- Realtime yoqish
ALTER PUBLICATION supabase_realtime ADD TABLE public.game_sessions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.session_players;
ALTER PUBLICATION supabase_realtime ADD TABLE public.player_answers;
ALTER PUBLICATION supabase_realtime ADD TABLE public.questions;

ALTER TABLE public.game_sessions REPLICA IDENTITY FULL;
ALTER TABLE public.session_players REPLICA IDENTITY FULL;
ALTER TABLE public.player_answers REPLICA IDENTITY FULL;

-- Boshlang'ich namuna quizlar
INSERT INTO public.quizzes (id, title, description, teacher_id, teacher_name) VALUES
  ('11111111-1111-1111-1111-111111111111', 'JavaScript Asoslari', 'JS o''zgaruvchilar, funksiyalar va massivlar', 't1', 'Sardor Usmonov'),
  ('22222222-2222-2222-2222-222222222222', 'React Hooks', 'useState, useEffect va custom hooks', 't1', 'Sardor Usmonov'),
  ('33333333-3333-3333-3333-333333333333', 'HTML & CSS', 'Web sahifa yaratish asoslari', 't2', 'Anvar Karimov');

-- Namuna savollar
INSERT INTO public.questions (quiz_id, question_text, question_type, options, correct_answer, time_limit, points, order_index) VALUES
  ('11111111-1111-1111-1111-111111111111', 'JavaScript-da o''zgaruvchi e''lon qilish uchun qaysi kalit so''z ishlatiladi?', 'multiple_choice', '["var","let","const","barchasi"]', 3, 20, 1000, 0),
  ('11111111-1111-1111-1111-111111111111', 'typeof null nimani qaytaradi?', 'multiple_choice', '["null","undefined","object","number"]', 2, 15, 1000, 1),
  ('11111111-1111-1111-1111-111111111111', 'JavaScript dinamik tipdagi tildir', 'true_false', '["To''g''ri","Noto''g''ri"]', 0, 10, 500, 2),
  ('22222222-2222-2222-2222-222222222222', 'useState qaysi paketdan import qilinadi?', 'multiple_choice', '["react-dom","react","react-hooks","redux"]', 1, 20, 1000, 0),
  ('22222222-2222-2222-2222-222222222222', 'useEffect har render-da ishlaydi (dependency yo''q bo''lsa)', 'true_false', '["To''g''ri","Noto''g''ri"]', 0, 15, 800, 1),
  ('33333333-3333-3333-3333-333333333333', 'HTML tagi qaysi ramz bilan boshlanadi?', 'multiple_choice', '["[","<","{","("]', 1, 15, 1000, 0),
  ('33333333-3333-3333-3333-333333333333', 'CSS-da rang berish uchun qaysi xususiyat ishlatiladi?', 'multiple_choice', '["font","color","background","text"]', 1, 15, 1000, 1);
