import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react';
import { useGameArenaStore } from '@/store/gameArenaStore';
import { toast } from 'sonner';

export default function TopicsList() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { topics, createTopic, updateTopic, deleteTopic } = useGameArenaStore();
  const [newTopicName, setNewTopicName] = useState('');
  const mode = searchParams.get('mode');
  const isTrueFalseMode = mode === 'true_false';
  const topicPath = useMemo(
    () => (topicId: string) => `/games/topics/${topicId}${isTrueFalseMode ? '?mode=true_false' : ''}`,
    [isTrueFalseMode],
  );

  const addTopic = () => {
    if (!newTopicName.trim()) return;
    createTopic(newTopicName);
    setNewTopicName('');
    toast.success('Mavzu qo‘shildi');
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto pb-24 md:pb-6">
      <Button variant="ghost" size="sm" onClick={() => navigate('/games')} className="mb-3">
        <ArrowLeft className="h-4 w-4" /> Orqaga
      </Button>
      <h1 className="text-2xl font-bold mb-1">{isTrueFalseMode ? 'True/False mavzulari' : 'Savollar ro‘yxati'}</h1>
      <p className="text-sm text-muted-foreground mb-5">
        {isTrueFalseMode
          ? 'Mavzu tanlang va true/false savollar yarating.'
          : 'Mavzularni yarating, edit qiling yoki o‘chiring.'}
      </p>

      <Card className="p-4 mb-4">
        <div className="flex gap-2">
          <Input
            value={newTopicName}
            onChange={e => setNewTopicName(e.target.value)}
            placeholder="Yangi mavzu nomi"
          />
          <Button onClick={addTopic}>
            <Plus className="h-4 w-4" /> Qo‘shish
          </Button>
        </div>
      </Card>

      <div className="space-y-2">
        {topics.map(topic => (
          <Card key={topic.id} className="p-3 flex items-center justify-between gap-3">
            <button className="text-left flex-1" onClick={() => navigate(topicPath(topic.id))}>
              <p className="font-medium">{topic.name}</p>
              <p className="text-xs text-muted-foreground">Savollarni ko‘rish va boshqarish</p>
            </button>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const value = prompt('Yangi nom', topic.name);
                  if (!value || !value.trim()) return;
                  updateTopic(topic.id, value.trim());
                }}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="outline" onClick={() => deleteTopic(topic.id)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
