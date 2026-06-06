import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Play, Users, X } from 'lucide-react';
import { toast } from 'sonner';
import type { GameSession, SessionPlayer } from '@/types/game';
import { Spinner } from '@/components/ui/Spinner';

export default function Lobby() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const { user } = useAuthStore();
  const [session, setSession] = useState<GameSession | null>(null);
  const [players, setPlayers] = useState<SessionPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const isTeacher = user?.role === 'teacher';

  useEffect(() => {
    if (!sessionId) return;

    const loadSession = async () => {
      const { data } = await supabase.from('game_sessions').select('*').eq('id', sessionId).single();
      if (data) setSession(data as GameSession);
    };
    const loadPlayers = async () => {
      const { data } = await supabase.from('session_players').select('*').eq('session_id', sessionId).order('joined_at');
      setPlayers((data || []) as SessionPlayer[]);
      setLoading(false);
    };
    loadSession(); loadPlayers();

    // Auto-join for student
    if (user?.role === 'student') {
      (async () => {
        await supabase.from('session_players').upsert({
          session_id: sessionId,
          student_id: user.id,
          student_name: `${user.firstName} ${user.lastName}`,
        }, { onConflict: 'session_id,student_id' });
      })();
    }

    const channel = supabase
      .channel(`lobby:${sessionId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'session_players', filter: `session_id=eq.${sessionId}` },
        () => loadPlayers())
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'game_sessions', filter: `id=eq.${sessionId}` },
        (payload) => {
          const s = payload.new as GameSession;
          setSession(s);
          if (s.status === 'active') navigate(`/games/play/${sessionId}`);
          if (s.status === 'finished') navigate(`/games/results/${sessionId}`);
        })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [sessionId, user, navigate]);

  const handleStart = async () => {
    if (players.length === 0) { toast.error(t('games.noPlayers')); return; }
    const { error } = await supabase.from('game_sessions').update({
      status: 'active',
      current_question_index: 0,
      started_at: new Date().toISOString(),
      question_started_at: new Date().toISOString(),
    }).eq('id', sessionId!);
    if (error) toast.error(error.message);
  };

  const handleCancel = async () => {
    if (!confirm(t('common.confirm') + '?')) return;
    await supabase.from('game_sessions').delete().eq('id', sessionId!);
    toast.success(t('toast.deleted'));
    navigate('/games');
  };

  if (loading || !session) return <Spinner />;

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto pb-24 md:pb-6">
      {isTeacher && (
        <Button variant="ghost" size="sm" onClick={() => navigate('/games')} className="mb-3">
          <ArrowLeft className="h-4 w-4" /> {t('common.back')}
        </Button>
      )}

      <Card className="p-6 md:p-8 text-center mb-5 gradient-primary text-primary-foreground">
        <p className="text-sm opacity-90 mb-2">{t('games.waitingRoom')}</p>
        <h1 className="text-3xl md:text-4xl font-bold mb-2">{session.quiz_title}</h1>
        <p className="opacity-90">{session.group_name}</p>
        <div className="mt-6 inline-flex items-center gap-2 bg-primary-foreground/20 px-4 py-2 rounded-full">
          <Users className="h-5 w-5" />
          <span className="text-xl font-bold">{players.length}</span>
          <span>{t('games.playersJoined')}</span>
        </div>
      </Card>

      <Card className="p-5 mb-5">
        <h3 className="font-bold mb-3">{t('games.players')}</h3>
        {players.length === 0 ? (
          <p className="text-muted-foreground text-sm py-6 text-center">{t('games.waitingForPlayers')}</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {players.map(p => (
              <div key={p.id} className="bg-muted rounded-lg px-3 py-2 text-sm font-medium animate-in fade-in slide-in-from-bottom-2">
                {p.student_name}
              </div>
            ))}
          </div>
        )}
      </Card>

      {isTeacher && (
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleCancel} className="flex-1">
            <X className="h-4 w-4" /> {t('common.cancel')}
          </Button>
          <Button size="lg" onClick={handleStart} className="flex-1" disabled={players.length === 0}>
            <Play className="h-4 w-4" /> {t('games.startNow')}
          </Button>
        </div>
      )}
      {!isTeacher && (
        <Card className="p-5 text-center">
          <p className="text-muted-foreground">{t('games.studentWaitingHint')}</p>
        </Card>
      )}
    </div>
  );
}
