import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameArenaStore } from '@/store/gameArenaStore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Gamepad2, Play } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';

const GAME_MODES = [
  { id: 'quiz_blitz', title: 'Quiz Blitz' },
  { id: 'true_false', title: 'True/False Turbo' },
] as const;

export default function StudentGames() {
  const navigate = useNavigate();
  const { sessions } = useGameArenaStore();
  const activeSessions = sessions.filter(session => session.status === 'active');

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto pb-24 md:pb-6">
      <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2 mb-1">
        <Gamepad2 className="h-7 w-7 text-primary" />
        Mavjud o‘yinlar
      </h1>
      <p className="text-muted-foreground text-sm mb-6">
        Ustoz boshlagan sessiyaga kirib o‘ynaysiz. Boshlanmagan o‘yinlarga kirib bo‘lmaydi.
      </p>

      <div className="grid gap-3 md:grid-cols-2">
        {GAME_MODES.map(mode => {
          const modeSessions = activeSessions.filter(session => session.mode === mode.id);
          const liveSession = modeSessions[0];
          return (
            <Card key={mode.id} className="p-5">
              <h3 className="font-bold text-lg mb-2">{mode.title}</h3>
              {liveSession ? (
                <>
                  <p className="text-sm text-muted-foreground">
                    {liveSession.topicName} · {liveSession.groupName}
                  </p>
                  <Button className="w-full mt-4" onClick={() => navigate(`/games/arena/${liveSession.id}`)}>
                    <Play className="h-4 w-4" /> O‘yinga kirish
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">Hozircha bu o‘yin turida active sessiya yo‘q.</p>
                  <Button className="w-full mt-4" disabled>
                    <Play className="h-4 w-4" /> Kutilmoqda
                  </Button>
                </>
              )}
            </Card>
          );
        })}
      </div>

      {activeSessions.length === 0 && (
        <div className="mt-4">
          <EmptyState title="Hozircha ustoz tomonidan o‘yin boshlanmagan" />
        </div>
      )}
    </div>
  );
}
