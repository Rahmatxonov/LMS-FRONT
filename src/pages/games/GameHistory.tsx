import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Trash2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import type { GameSession } from '@/types/game';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';

export default function GameHistory() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('game_sessions')
      .select('*')
      .eq('teacher_id', user!.id)
      .eq('status', 'finished')
      .order('finished_at', { ascending: false });
    setSessions((data || []) as GameSession[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm(t('common.confirm') + '?')) return;
    const { error } = await supabase.from('game_sessions').delete().eq('id', id);
    if (error) toast.error(error.message);
    else { toast.success(t('toast.deleted')); load(); }
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto pb-24 md:pb-6">
      <Button variant="ghost" size="sm" onClick={() => navigate('/games')} className="mb-3">
        <ArrowLeft className="h-4 w-4" /> {t('common.back')}
      </Button>
      <h1 className="text-2xl font-bold mb-5">{t('games.history')}</h1>

      {loading ? <Spinner /> : sessions.length === 0 ? (
        <EmptyState title={t('games.noHistory')} />
      ) : (
        <div className="space-y-3">
          {sessions.map(s => (
            <Card key={s.id} className="p-4 flex items-center justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <p className="font-bold">{s.quiz_title}</p>
                <p className="text-sm text-muted-foreground">{s.group_name} · {new Date(s.finished_at!).toLocaleString()}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => navigate(`/games/results/${s.id}`)}>
                  <Eye className="h-4 w-4" /> {t('games.viewResults')}
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleDelete(s.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
