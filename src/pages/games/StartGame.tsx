import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuthStore } from '@/store/authStore';
import { useGroupStore } from '@/store/groupStore';
import { useNotificationStore } from '@/store/notificationStore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Rocket } from 'lucide-react';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/Spinner';

export default function StartGame() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { quizId } = useParams();
  const { user } = useAuthStore();
  const { groups } = useGroupStore();
  const { add: addNotif } = useNotificationStore();
  const [groupId, setGroupId] = useState('');
  const [quizTitle, setQuizTitle] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('quizzes').select('title').eq('id', quizId!).single();
      if (data) setQuizTitle(data.title);
    })();
  }, [quizId]);

  const myGroups = groups.filter(g => !user?.branchId || g.branchId === user.branchId);

  const handleStart = async () => {
    if (!groupId) { toast.error(t('common.selectGroup')); return; }
    setLoading(true);
    const grp = groups.find(g => g.id === groupId);
    const { data, error } = await supabase.from('game_sessions').insert({
      quiz_id: quizId!,
      quiz_title: quizTitle,
      group_id: groupId,
      group_name: grp?.name,
      teacher_id: user!.id,
      teacher_name: `${user!.firstName} ${user!.lastName}`,
      status: 'waiting',
    }).select().single();
    if (error) { toast.error(error.message); setLoading(false); return; }

    // Notify students of this group
    addNotif({
      type: 'info',
      title: t('games.notifTitle'),
      message: t('games.notifMessage', { quiz: quizTitle, teacher: `${user!.firstName} ${user!.lastName}` }),
      recipientGroupId: groupId,
      meta: { sessionId: data.id, kind: 'game_started' },
    });

    toast.success(t('games.lobbyCreated'));
    navigate(`/games/lobby/${data.id}`);
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto pb-24 md:pb-6">
      <Button variant="ghost" size="sm" onClick={() => navigate('/games')} className="mb-3">
        <ArrowLeft className="h-4 w-4" /> {t('common.back')}
      </Button>
      <h1 className="text-2xl font-bold mb-2">{t('games.startGame')}</h1>
      <p className="text-muted-foreground mb-6">{quizTitle}</p>

      <Card className="p-5 space-y-4">
        <div>
          <Label>{t('common.selectGroup')}</Label>
          <Select value={groupId} onValueChange={setGroupId}>
            <SelectTrigger><SelectValue placeholder={t('common.selectGroup')} /></SelectTrigger>
            <SelectContent>
              {myGroups.map(g => (
                <SelectItem key={g.id} value={g.id}>{g.name} · {g.studentCount} {t('common.students')}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button size="lg" className="w-full" onClick={handleStart} disabled={loading || !groupId}>
          <Rocket className="h-4 w-4" /> {loading ? t('common.loading') : t('games.openLobby')}
        </Button>
      </Card>
    </div>
  );
}
