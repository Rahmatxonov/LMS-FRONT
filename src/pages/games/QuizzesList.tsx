import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useGroupStore } from '@/store/groupStore';
import { useGameArenaStore } from '@/store/gameArenaStore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Gamepad2, Play, ListChecks } from 'lucide-react';
import { toast } from 'sonner';

const GAME_MODES = [
  { id: 'quiz_blitz', title: 'Quiz Blitz', description: 'Klassik test, tez javob - ko‘proq ball.', badge: 'Kahoot style' },
  { id: 'true_false', title: 'True/False Turbo', description: 'Faqat 2 variant: To‘g‘ri yoki Noto‘g‘ri.', badge: 'Tezkor' },
] as const;

export default function QuizzesList() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { groups } = useGroupStore();
  const { topics, createSession, getTopicQuestionsByMode } = useGameArenaStore();
  const [topicId, setTopicId] = useState<string>('');
  const [groupId, setGroupId] = useState('');

  const myGroups = useMemo(
    () => groups.filter(g => !user?.branchId || g.branchId === user.branchId),
    [groups, user?.branchId],
  );

  const selectedTopic = topics.find(topic => topic.id === topicId);
  const selectedGroup = myGroups.find(group => group.id === groupId);

  const handleCreateSession = (gameMode: 'quiz_blitz' | 'true_false') => {
    if (!selectedTopic || !groupId) return;
    if (!selectedGroup) return;
    const topicQuestions = getTopicQuestionsByMode(selectedTopic.id, gameMode);
    if (topicQuestions.length === 0) {
      toast.error('Tanlangan mavzuda savol yo‘q');
      return;
    }
    const sessionId = createSession({
      mode: gameMode,
      topicId: selectedTopic.id,
      group: selectedGroup,
      teacherId: user?.id || 'teacher',
      teacherName: `${user?.firstName || 'Teacher'} ${user?.lastName || ''}`.trim(),
    });
    if (!sessionId) {
      toast.error('Sessiya yaratib bo‘lmadi');
      return;
    }
    navigate(`/games/arena/${sessionId}`);
  };

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto pb-24 md:pb-6">
      <div className="mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <Gamepad2 className="h-7 w-7 text-primary" />
            Games Arena
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Guruh va mavzuni tanlang. So‘ng 2 o‘yindan birini bosib sessiyani boshlang.
          </p>
        </div>
        <div className="mt-3">
          <Button variant="outline" onClick={() => navigate('/games/topics?mode=true_false')}>
            <ListChecks className="h-4 w-4" /> True/False yaratish
          </Button>
        </div>
        <div className="mt-3">
          <Button variant="outline" onClick={() => navigate('/games/topics')}>
            <ListChecks className="h-4 w-4" /> Savollar ro‘yxati
          </Button>
        </div>
      </div>

      <Card className="p-5 md:p-6 mb-5">
        <h2 className="font-bold text-lg mb-4">O‘yin sozlamalari</h2>
        <div className="grid md:grid-cols-2 gap-3">
          <div className="space-y-2">
            <p className="text-sm font-medium">Guruh</p>
            <Select value={groupId} onValueChange={setGroupId}>
              <SelectTrigger>
                <SelectValue placeholder="Guruhni tanlang" />
              </SelectTrigger>
              <SelectContent>
                {myGroups.map(group => (
                  <SelectItem key={group.id} value={group.id}>
                    {group.name} · {group.studentCount} talaba
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">Mavzu</p>
            <Select value={topicId} onValueChange={setTopicId}>
              <SelectTrigger>
                <SelectValue placeholder="Mavzuni tanlang" />
              </SelectTrigger>
              <SelectContent>
                {topics.map(topic => (
                  <SelectItem key={topic.id} value={topic.id}>{topic.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {GAME_MODES.map(game => {
          const questionCount = selectedTopic ? getTopicQuestionsByMode(selectedTopic.id, game.id).length : 0;
          const canStart = Boolean(groupId && topicId);
          return (
            <Card key={game.id} className="p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-lg">{game.title}</h3>
                <Badge variant="secondary">{game.badge}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-3">{game.description}</p>
              <div className="text-xs text-muted-foreground mb-4">
                {selectedTopic ? `${questionCount} ta savol tayyor` : 'Mavzu tanlang'}
              </div>
              <Button className="w-full" disabled={!canStart} onClick={() => handleCreateSession(game.id)}>
                <Play className="h-4 w-4" /> Boshlash
              </Button>
            </Card>
          );
        })}
      </div>

    </div>
  );
}
