import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Check, Clock, Home, Medal, X } from 'lucide-react';
import { useGameArenaStore } from '@/store/gameArenaStore';
import { useAuthStore } from '@/store/authStore';

export default function GamesArena() {
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const { user } = useAuthStore();
  const { sessions, questions, joinSession, answerQuestion, startSession, nextQuestion, finishSession } = useGameArenaStore();

  const session = useMemo(() => sessions.find(x => x.id === sessionId) || null, [sessions, sessionId]);
  const sessionQuestions = useMemo(
    () =>
      (session
        ? questions.filter(
            question =>
              question.topicId === session.topicId &&
              ((question.questionType ?? 'multiple_choice') ===
                (session.mode === 'true_false' ? 'true_false' : 'multiple_choice')),
          )
        : []),
    [session, questions],
  );

  const [selected, setSelected] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const autoAdvancedKeyRef = useRef<string>('');
  const isTeacher = user?.role === 'teacher';
  const myPlayer = session?.players.find(player => player.studentId === user?.id) || null;
  const currentIndex = session?.currentQuestionIndex || 0;
  const current = sessionQuestions[currentIndex];
  const timeLimitSec = Math.max(5, Number(current?.timeLimitSec) || 20);

  useEffect(() => {
    if (!current || !session) return;
    if (session.status !== 'active') {
      setSecondsLeft(timeLimitSec);
      return;
    }
    if (!session.questionStartedAt) {
      setSecondsLeft(timeLimitSec);
      return;
    }
    const elapsed = Math.floor((Date.now() - new Date(session.questionStartedAt).getTime()) / 1000);
    setSecondsLeft(Math.max(0, timeLimitSec - elapsed));
    setSelected(null);
  }, [current, session?.id, currentIndex, timeLimitSec, session?.status, session?.questionStartedAt]);

  useEffect(() => {
    if (!current || !session || session.status !== 'active') return;
    const timer = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [current?.id, session?.id, currentIndex]);

  useEffect(() => {
    if (!current || !session || session.status !== 'active') return;
    if (!session.questionStartedAt) return;
    const elapsed = Math.floor((Date.now() - new Date(session.questionStartedAt).getTime()) / 1000);
    const isExpired = elapsed >= timeLimitSec;
    if (secondsLeft === 0 && isExpired) {
      const key = `${session.id}:${session.currentQuestionIndex}`;
      if (autoAdvancedKeyRef.current === key) return;
      autoAdvancedKeyRef.current = key;
      nextQuestion(session.id);
    }
  }, [secondsLeft, current, session, nextQuestion, timeLimitSec]);

  useEffect(() => {
    if (!session || !user || user.role !== 'student') return;
    if (session.status === 'active') {
      joinSession(session.id, user.id, `${user.firstName} ${user.lastName}`);
    }
  }, [session, user, joinSession]);

  if (!session || sessionQuestions.length === 0) {
    return (
      <div className="p-4 md:p-6 max-w-3xl mx-auto">
        <Card className="p-6 text-center">
          <h2 className="text-xl font-bold mb-2">O‘yin topilmadi</h2>
          <p className="text-sm text-muted-foreground mb-4">Sessiya mavjud emas yoki o‘chirilgan.</p>
          <Button onClick={() => navigate(user?.role === 'student' ? '/student/games' : '/games')}>
            <Home className="h-4 w-4" /> Orqaga
          </Button>
        </Card>
      </div>
    );
  }

  if (user?.role === 'student' && session.status === 'waiting') {
    return (
      <div className="p-4 md:p-6 max-w-3xl mx-auto">
        <Card className="p-6 text-center">
          <h2 className="text-xl font-bold mb-2">O‘yin hali boshlanmagan</h2>
          <p className="text-sm text-muted-foreground mb-4">Teacher o‘yinni boshlagach kirishingiz mumkin.</p>
          <Button onClick={() => navigate('/student/games')}>
            <Home className="h-4 w-4" /> O‘yinlar ro‘yxati
          </Button>
        </Card>
      </div>
    );
  }

  const handleAnswer = (answerIndex: number) => {
    if (!current || selected !== null || isTeacher || !user || session.status !== 'active') return;
    if (!myPlayer) return;
    setSelected(answerIndex);
    answerQuestion(session.id, user.id, current.id, answerIndex);
  };

  const percent = current ? ((timeLimitSec - secondsLeft) / timeLimitSec) * 100 : 0;

  if (session.status === 'finished') {
    const sorted = [...session.players].sort((a, b) => b.score - a.score);
    const myScore = sorted.find(player => player.studentId === user?.id)?.score || 0;
    return (
      <div className="p-4 md:p-6 max-w-3xl mx-auto pb-24 md:pb-6">
        <Card className="p-6 md:p-8 text-center mb-5">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">O‘yin yakunlandi</h1>
          <p className="text-muted-foreground mb-1">{session.groupName} · {session.topicName}</p>
        </Card>
        {isTeacher ? (
          <Card className="p-4 mb-4">
            <h3 className="font-bold mb-3">Top 3</h3>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {sorted.slice(0, 3).map((player, idx) => (
                <div key={player.studentId} className="rounded-lg border p-3 text-center">
                  <Medal className="h-5 w-5 mx-auto mb-1 text-amber-500" />
                  <p className="text-xs text-muted-foreground">#{idx + 1}</p>
                  <p className="font-medium text-sm">{player.studentName}</p>
                  <p className="font-bold">{player.score}</p>
                </div>
              ))}
            </div>
            <div className="space-y-1">
              {sorted.map((player, idx) => (
                <div key={player.studentId} className="flex items-center justify-between border-b py-2 last:border-0">
                  <span className="text-sm">#{idx + 1} {player.studentName}</span>
                  <span className="font-bold">{player.score}</span>
                </div>
              ))}
            </div>
          </Card>
        ) : (
          <Card className="p-4 mb-4 text-center">
            <p className="text-sm text-muted-foreground">Sizning yakuniy balingiz</p>
            <p className="text-4xl font-bold mt-2">{myScore}</p>
          </Card>
        )}
        <Button variant="outline" onClick={() => navigate(user?.role === 'student' ? '/student/games' : '/games')} className="w-full">
          <Home className="h-4 w-4" /> O‘yinlar ro‘yxati
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto pb-24 md:pb-6">
      <Card className="p-4 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm mb-3">
          <p className="font-semibold">{session.mode === 'quiz_blitz' ? 'Quiz Blitz' : 'True/False Turbo'} · {session.topicName}</p>
          <p className="text-muted-foreground">{session.groupName}</p>
        </div>
        <div className="flex items-center justify-between text-sm mb-2">
          <span>Savol {currentIndex + 1}/{sessionQuestions.length}</span>
          <span className="font-semibold flex items-center gap-1">
            <Clock className="h-4 w-4" /> {secondsLeft}s
          </span>
        </div>
        <Progress value={percent} className="h-2" />
      </Card>

      <Card className="p-6 md:p-8 mb-4">
        <h2 className="text-xl md:text-2xl font-bold">{current.text}</h2>
        {current.imageUrl && <img src={current.imageUrl} alt="" className="h-44 object-cover rounded-lg mt-4 mx-auto" />}
      </Card>

      <div className="grid md:grid-cols-2 gap-3">
        {(session.mode === 'true_false' ? ['To‘g‘ri', 'Noto‘g‘ri'] : current.options).map((option, optionIndex) => {
          const isCorrect = selected !== null && optionIndex === current.correctAnswer;
          const isWrongSelected = selected === optionIndex && optionIndex !== current.correctAnswer;
          return (
            <button
              key={option}
              type="button"
              onClick={() => handleAnswer(optionIndex)}
              disabled={selected !== null || isTeacher}
              className={`rounded-xl border p-4 text-left font-medium transition-all ${
                isCorrect ? 'border-emerald-500 bg-emerald-500/10' : ''
              } ${isWrongSelected ? 'border-destructive bg-destructive/10' : ''} ${
                selected === null ? 'hover:border-primary cursor-pointer' : 'cursor-not-allowed opacity-95'
              }`}
            >
              <span className="flex items-center justify-between gap-3">
                <span>{option}</span>
                {isCorrect && <Check className="h-4 w-4 text-emerald-600" />}
                {isWrongSelected && <X className="h-4 w-4 text-destructive" />}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {isTeacher
            ? `Javob berganlar: ${session.players.filter(player => player.answeredQuestionIds.includes(current.id)).length}/${session.players.length}`
            : `Joriy ball: ${myPlayer?.score || 0} ball`}
        </p>
        {isTeacher ? (
          <div className="flex gap-2">
            {session.status === 'waiting' && (
              <Button onClick={() => startSession(session.id)}>Boshlash</Button>
            )}
            {session.status === 'active' && (
              <>
                <Button variant="outline" onClick={() => nextQuestion(session.id)}>Keyingi savol</Button>
                <Button onClick={() => finishSession(session.id)}>Yakunlash</Button>
              </>
            )}
          </div>
        ) : (
          <Button disabled>
            Kutilmoqda
          </Button>
        )}
      </div>

      <Card className="p-4 mt-4">
        <h3 className="font-bold mb-2">Online reyting</h3>
        <div className="space-y-1">
          {[...session.players].sort((a, b) => b.score - a.score).map((player, idx) => (
            <div key={player.studentId} className="flex items-center justify-between border-b py-1.5 last:border-0 text-sm">
              <span>#{idx + 1} {player.studentName}</span>
              <span className="font-bold">{player.score}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
