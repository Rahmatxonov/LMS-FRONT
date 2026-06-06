import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, ArrowLeft } from 'lucide-react';
import { useGameArenaStore } from '@/store/gameArenaStore';
import { type StaticGameMode, type StaticQuestion } from '@/data/staticGames';
import { toast } from 'sonner';

export default function TopicBuilder() {
  const navigate = useNavigate();
  const { createTopic } = useGameArenaStore();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mode, setMode] = useState<StaticGameMode>('quiz');
  const [questionText, setQuestionText] = useState('');
  const [timeLimitSec, setTimeLimitSec] = useState('20');
  const [correctAnswer, setCorrectAnswer] = useState('0');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [opt4, setOpt4] = useState('');
  const [questionsByMode, setQuestionsByMode] = useState<Record<StaticGameMode, StaticQuestion[]>>({
    quiz: [],
    rapid_tf: [],
    word_race: [],
  });

  const currentCount = useMemo(() => questionsByMode[mode].length, [questionsByMode, mode]);

  const addQuestion = () => {
    const options = [opt1, opt2, opt3, opt4].map(x => x.trim()).filter(Boolean);
    if (!questionText.trim() || options.length < 2) {
      toast.error('Savol va kamida 2 ta javob varianti kiriting');
      return;
    }
    const parsedCorrect = Number(correctAnswer);
    if (Number.isNaN(parsedCorrect) || parsedCorrect < 0 || parsedCorrect >= options.length) {
      toast.error('To‘g‘ri javob indeksi noto‘g‘ri');
      return;
    }
    const parsedTime = Number(timeLimitSec);
    const question: StaticQuestion = {
      id: `${mode}-${Date.now()}`,
      prompt: questionText.trim(),
      options,
      correctAnswer: parsedCorrect,
      timeLimitSec: Number.isNaN(parsedTime) ? 20 : Math.max(5, parsedTime),
    };
    setQuestionsByMode(prev => ({
      ...prev,
      [mode]: [...prev[mode], question],
    }));
    setQuestionText('');
    setOpt1('');
    setOpt2('');
    setOpt3('');
    setOpt4('');
    setCorrectAnswer('0');
  };

  const saveTopic = () => {
    if (!title.trim()) {
      toast.error('Mavzu nomini kiriting');
      return;
    }
    const totalQuestions =
      questionsByMode.quiz.length + questionsByMode.rapid_tf.length + questionsByMode.word_race.length;
    if (totalQuestions === 0) {
      toast.error('Kamida bitta savol qo‘shing');
      return;
    }
    createTopic(title.trim());
    toast.success('Mavzu va savollar saqlandi');
    navigate('/games');
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto pb-24 md:pb-6">
      <Button variant="ghost" size="sm" onClick={() => navigate('/games')} className="mb-3">
        <ArrowLeft className="h-4 w-4" /> Orqaga
      </Button>
      <h1 className="text-2xl font-bold mb-1">Mavzuga oid savollar yaratish</h1>
      <p className="text-sm text-muted-foreground mb-6">Teacher uchun alohida bo‘lim: mavzu ochib, savollar qo‘shing.</p>

      <Card className="p-5 space-y-4 mb-4">
        <div className="space-y-2">
          <Label>Mavzu nomi</Label>
          <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Masalan: Algebra 1-dars" />
        </div>
        <div className="space-y-2">
          <Label>Qisqa izoh</Label>
          <Input value={description} onChange={e => setDescription(e.target.value)} placeholder="Mavzu bo‘yicha qisqa tavsif" />
        </div>
      </Card>

      <Card className="p-5 space-y-4">
        <div className="grid md:grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>O‘yin turi</Label>
            <Select value={mode} onValueChange={value => setMode(value as StaticGameMode)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="quiz">Quiz Blitz</SelectItem>
                <SelectItem value="rapid_tf">True/False Turbo</SelectItem>
                <SelectItem value="word_race">Word Race</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Vaqt (sekund)</Label>
            <Input value={timeLimitSec} onChange={e => setTimeLimitSec(e.target.value)} placeholder="20" />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Savol</Label>
          <Input value={questionText} onChange={e => setQuestionText(e.target.value)} placeholder="Savol matni" />
        </div>

        <div className="grid md:grid-cols-2 gap-3">
          <Input value={opt1} onChange={e => setOpt1(e.target.value)} placeholder="Variant 1" />
          <Input value={opt2} onChange={e => setOpt2(e.target.value)} placeholder="Variant 2" />
          <Input value={opt3} onChange={e => setOpt3(e.target.value)} placeholder="Variant 3 (ixtiyoriy)" />
          <Input value={opt4} onChange={e => setOpt4(e.target.value)} placeholder="Variant 4 (ixtiyoriy)" />
        </div>

        <div className="space-y-2">
          <Label>To‘g‘ri javob indeksi (0 dan boshlanadi)</Label>
          <Input value={correctAnswer} onChange={e => setCorrectAnswer(e.target.value)} placeholder="0" />
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={addQuestion}>
            <Plus className="h-4 w-4" /> Savol qo‘shish
          </Button>
          <span className="text-sm text-muted-foreground">Ushbu turda: {currentCount} ta savol</span>
        </div>
      </Card>

      <Button className="w-full mt-4" size="lg" onClick={saveTopic}>
        Mavzuni saqlash
      </Button>
    </div>
  );
}
