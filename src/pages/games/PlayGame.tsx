import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Check, X, ChevronRight, Trophy, Clock } from 'lucide-react';
import { toast } from 'sonner';
import type { GameSession, Question, SessionPlayer } from '@/types/game';
import { Spinner } from '@/components/ui/Spinner';

const COLORS = ['bg-rose-500', 'bg-blue-500', 'bg-amber-500', 'bg-emerald-500'];

export default function PlayGame() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const { user } = useAuthStore();
  const isTeacher = user?.role === 'teacher';

  const [session, setSession] = useState<GameSession | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [players, setPlayers] = useState<SessionPlayer[]>([]);
  const [myPlayer, setMyPlayer] = useState<SessionPlayer | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  const [answersForQ, setAnswersForQ] = useState<number>(0);

  const currentQ = useMemo(
    () => session && questions[session.current_question_index],
    [session, questions]
  );

  // Load session + questions
  useEffect(() => {
    if (!sessionId) return;
    (async () => {
      const { data: s } = await supabase.from('game_sessions').select('*').eq('id', sessionId).single();
      if (s) setSession(s as GameSession);
      if (s) {
        const { data: qs } = await supabase.from('questions').select('*').eq('quiz_id', s.quiz_id).order('order_index');
        setQuestions((qs || []) as Question[]);
      }
    })();

    const channel = supabase
      .channel(`play:${sessionId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'game_sessions', filter: `id=eq.${sessionId}` },
        (payload) => {
          const s = payload.new as GameSession;
          setSession(s);
          setSelected(null);
          if (s.status === 'finished') navigate(`/games/results/${sessionId}`);
        })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'session_players', filter: `session_id=eq.${sessionId}` },
        async () => {
          const { data } = await supabase.from('session_players').select('*').eq('session_id', sessionId).order('score', { ascending: false });
          setPlayers((data || []) as SessionPlayer[]);
        })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'player_answers', filter: `session_id=eq.${sessionId}` },
        () => setAnswersForQ(c => c + 1))
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [sessionId, navigate]);

  // Reset answer counter on question change
  useEffect(() => { setAnswersForQ(0); setSelected(null); }, [session?.current_question_index]);

  // Load players + my player
  useEffect(() => {
    if (!sessionId) return;
    (async () => {
      const { data } = await supabase.from('session_players').select('*').eq('session_id', sessionId).order('score', { ascending: false });
      setPlayers((data || []) as SessionPlayer[]);
      if (user) {
        const me = (data || []).find((p: any) => p.student_id === user.id);
        if (me) setMyPlayer(me as SessionPlayer);
      }
    })();
  }, [sessionId, user]);

  // Tick for timer
  useEffect(() => {
    const i = setInterval(() => setTick(x => x + 1), 250);
    return () => clearInterval(i);
  }, []);

  if (!session || !currentQ) return <Spinner />;

  const startedAt = session.question_started_at ? new Date(session.question_started_at).getTime() : Date.now();
  const elapsed = Math.max(0, (Date.now() - startedAt) / 1000);
  const remaining = Math.max(0, currentQ.time_limit - elapsed);
  const progress = Math.min(100, (elapsed / currentQ.time_limit) * 100);

  const handleAnswer = async (idx: number) => {
    if (selected !== null || !myPlayer || isTeacher) return;
    if (myPlayer.is_eliminated) return;
    setSelected(idx);
    const responseMs = Math.round((Date.now() - startedAt));
    const isCorrect = idx === currentQ.correct_answer;
    // Speed-weighted score
    const speedFactor = Math.max(0, 1 - elapsed / currentQ.time_limit);
    const points = isCorrect ? Math.round(currentQ.points * (0.5 + 0.5 * speedFactor)) : 0;

    await supabase.from('player_answers').insert({
      session_id: sessionId!,
      player_id: myPlayer.id,
      question_id: currentQ.id,
      selected_answer: idx,
      is_correct: isCorrect,
      response_time_ms: responseMs,
      points_earned: points,
    });

    if (points > 0) {
      await supabase.from('session_players').update({ score: myPlayer.score + points }).eq('id', myPlayer.id);
      setMyPlayer({ ...myPlayer, score: myPlayer.score + points });
    }
    if (currentQ.question_type === 'elimination' && !isCorrect) {
      await supabase.from('session_players').update({ is_eliminated: true }).eq('id', myPlayer.id);
      setMyPlayer({ ...myPlayer, is_eliminated: true });
    }
  };

  const handleNext = async () => {
    const nextIdx = session.current_question_index + 1;
    if (nextIdx >= questions.length) {
      await supabase.from('game_sessions').update({ status: 'finished', finished_at: new Date().toISOString() }).eq('id', sessionId!);
    } else {
      await supabase.from('game_sessions').update({
        current_question_index: nextIdx,
        question_started_at: new Date().toISOString(),
      }).eq('id', sessionId!);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto pb-24 md:pb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 text-sm">
        <span className="font-semibold">
          {t('games.question')} {session.current_question_index + 1} / {questions.length}
        </span>
        <span className="flex items-center gap-1 font-mono font-bold">
          <Clock className="h-4 w-4" /> {Math.ceil(remaining)}s
        </span>
      </div>
      <Progress value={progress} className="mb-5 h-2" />

      {/* Question */}
      <Card className="p-5 md:p-8 mb-5 text-center">
        {currentQ.image_url && (
          <img src={currentQ.image_url} alt="" className="max-h-56 mx-auto mb-4 rounded-lg" />
        )}
        <h2 className="text-xl md:text-2xl font-bold">{currentQ.question_text}</h2>
        {isTeacher && (
          <p className="text-sm text-muted-foreground mt-3">{answersForQ} {t('games.responses')}</p>
        )}
      </Card>

      {/* Answers */}
      {!isTeacher && myPlayer?.is_eliminated ? (
        <Card className="p-6 text-center bg-destructive/10 border-destructive/30">
          <p className="font-bold text-destructive">{t('games.eliminated')}</p>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {currentQ.options.map((opt, i) => {
            const isSelected = selected === i;
            const showCorrect = isTeacher || selected !== null;
            const isCorrect = i === currentQ.correct_answer;
            return (
              <button
                key={i}
                onClick={() => handleAnswer(i)}
                disabled={isTeacher || selected !== null}
                className={`${COLORS[i % COLORS.length]} text-white p-5 rounded-2xl font-bold text-lg text-left transition-all
                  ${isSelected ? 'ring-4 ring-foreground scale-95' : ''}
                  ${showCorrect && isCorrect ? 'ring-4 ring-emerald-300' : ''}
                  ${showCorrect && !isCorrect && isSelected ? 'opacity-60' : ''}
                  hover:scale-[1.02] disabled:cursor-not-allowed`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-white/25 flex items-center justify-center text-base">{i + 1}</span>
                  <span className="flex-1">{opt}</span>
                  {showCorrect && isCorrect && <Check className="h-6 w-6" />}
                  {showCorrect && !isCorrect && isSelected && <X className="h-6 w-6" />}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Teacher next button */}
      {isTeacher && (
        <div className="mt-6 flex justify-end">
          <Button size="lg" onClick={handleNext}>
            {session.current_question_index + 1 >= questions.length ? (
              <>{t('games.finish')} <Trophy className="h-4 w-4" /></>
            ) : (
              <>{t('games.nextQuestion')} <ChevronRight className="h-4 w-4" /></>
            )}
          </Button>
        </div>
      )}

      {/* Live leaderboard for teacher */}
      {isTeacher && (
        <Card className="p-4 mt-5">
          <h3 className="font-bold mb-3">{t('games.liveLeaderboard')}</h3>
          <div className="space-y-1">
            {players.slice(0, 5).map((p, i) => (
              <div key={p.id} className="flex items-center justify-between text-sm py-1.5 border-b border-border last:border-0">
                <span><span className="font-bold mr-2">#{i + 1}</span>{p.student_name}</span>
                <span className="font-mono font-bold">{p.score}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Student score */}
      {!isTeacher && myPlayer && (
        <Card className="p-3 mt-5 text-center">
          <p className="text-sm text-muted-foreground">{t('games.yourScore')}</p>
          <p className="text-2xl font-bold">{myPlayer.score}</p>
        </Card>
      )}
    </div>
  );
}
