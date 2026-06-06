import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Trophy, Home, Medal } from 'lucide-react';
import type { GameSession, SessionPlayer } from '@/types/game';
import { Spinner } from '@/components/ui/Spinner';

export default function Results() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const [session, setSession] = useState<GameSession | null>(null);
  const [players, setPlayers] = useState<SessionPlayer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: s } = await supabase.from('game_sessions').select('*').eq('id', sessionId!).single();
      if (s) setSession(s as GameSession);
      const { data: p } = await supabase.from('session_players').select('*').eq('session_id', sessionId!).order('score', { ascending: false });
      setPlayers((p || []) as SessionPlayer[]);
      setLoading(false);
    })();
  }, [sessionId]);

  if (loading || !session) return <Spinner />;

  const podium = players.slice(0, 3);
  const rest = players.slice(3);
  const medals = ['text-amber-400', 'text-slate-400', 'text-amber-700'];

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto pb-24 md:pb-6">
      <Card className="p-6 md:p-8 text-center mb-6 gradient-primary text-primary-foreground">
        <Trophy className="h-12 w-12 mx-auto mb-3" />
        <h1 className="text-3xl font-bold mb-1">{t('games.gameOver')}</h1>
        <p className="opacity-90">{session.quiz_title} · {session.group_name}</p>
      </Card>

      {podium.length > 0 && (
        <div className="grid grid-cols-3 gap-2 md:gap-4 mb-6">
          {[podium[1], podium[0], podium[2]].map((p, i) => {
            if (!p) return <div key={i} />;
            const realRank = players.indexOf(p) + 1;
            const heights = ['h-28', 'h-36', 'h-24'];
            return (
              <div key={p.id} className="flex flex-col items-center">
                <Medal className={`h-8 w-8 mb-2 ${medals[realRank - 1]}`} />
                <p className="font-bold text-sm text-center mb-1 line-clamp-1">{p.student_name}</p>
                <p className="text-xs text-muted-foreground mb-2">{p.score} bal</p>
                <div className={`w-full ${heights[i]} rounded-t-xl gradient-primary opacity-80 flex items-start justify-center pt-2 text-primary-foreground font-bold`}>
                  #{realRank}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {rest.length > 0 && (
        <Card className="p-4 mb-6">
          <h3 className="font-bold mb-3">{t('games.fullLeaderboard')}</h3>
          <div className="space-y-1">
            {rest.map((p, i) => (
              <div key={p.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <span className="text-sm"><span className="font-bold mr-3 text-muted-foreground">#{i + 4}</span>{p.student_name}</span>
                <span className="font-mono font-bold">{p.score}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Button onClick={() => navigate('/games')} className="w-full" size="lg">
        <Home className="h-4 w-4" /> {t('games.backToGames')}
      </Button>
    </div>
  );
}
