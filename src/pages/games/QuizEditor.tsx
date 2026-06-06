import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, ArrowLeft, Save, Check } from 'lucide-react';
import { toast } from 'sonner';
import type { Question, QuestionType } from '@/types/game';
import { Spinner } from '@/components/ui/Spinner';

interface DraftQ {
  id?: string;
  question_text: string;
  image_url: string;
  question_type: QuestionType;
  options: string[];
  correct_answer: number;
  time_limit: number;
  points: number;
  order_index: number;
}

const emptyQ = (i: number): DraftQ => ({
  question_text: '',
  image_url: '',
  question_type: 'multiple_choice',
  options: ['', '', '', ''],
  correct_answer: 0,
  time_limit: 20,
  points: 1000,
  order_index: i,
});

export default function QuizEditor() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuthStore();
  const isNew = id === 'new';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState<DraftQ[]>([emptyQ(0)]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew) return;
    (async () => {
      const { data: q } = await supabase.from('quizzes').select('*').eq('id', id!).single();
      if (q) { setTitle(q.title); setDescription(q.description || ''); }
      const { data: qs } = await supabase.from('questions').select('*').eq('quiz_id', id!).order('order_index');
      if (qs && qs.length) {
        setQuestions(qs.map((x: any) => ({
          id: x.id,
          question_text: x.question_text,
          image_url: x.image_url || '',
          question_type: x.question_type,
          options: Array.isArray(x.options) ? x.options : [],
          correct_answer: x.correct_answer,
          time_limit: x.time_limit,
          points: x.points,
          order_index: x.order_index,
        })));
      }
      setLoading(false);
    })();
  }, [id, isNew]);

  const updateQ = (i: number, patch: Partial<DraftQ>) => {
    setQuestions(qs => qs.map((q, idx) => idx === i ? { ...q, ...patch } : q));
  };

  const changeType = (i: number, type: QuestionType) => {
    let options = ['', '', '', ''];
    if (type === 'true_false') options = ["To'g'ri", "Noto'g'ri"];
    else if (type === 'multiple_choice' || type === 'image' || type === 'speed' || type === 'elimination') options = ['', '', '', ''];
    updateQ(i, { question_type: type, options, correct_answer: 0 });
  };

  const handleSave = async () => {
    if (!title.trim()) { toast.error(t('games.titleRequired')); return; }
    if (questions.some(q => !q.question_text.trim())) { toast.error(t('games.allQuestionsRequired')); return; }
    setSaving(true);

    let quizId = id;
    if (isNew) {
      const { data, error } = await supabase.from('quizzes').insert({
        title, description, teacher_id: user!.id, teacher_name: `${user!.firstName} ${user!.lastName}`,
      }).select().single();
      if (error) { toast.error(error.message); setSaving(false); return; }
      quizId = data.id;
    } else {
      await supabase.from('quizzes').update({ title, description }).eq('id', id!);
      // Delete existing questions and reinsert (simplest)
      await supabase.from('questions').delete().eq('quiz_id', id!);
    }

    const payload = questions.map((q, i) => ({
      quiz_id: quizId!,
      question_text: q.question_text,
      image_url: q.image_url || null,
      question_type: q.question_type,
      options: q.options,
      correct_answer: q.correct_answer,
      time_limit: q.time_limit,
      points: q.points,
      order_index: i,
    }));
    const { error: qErr } = await supabase.from('questions').insert(payload);
    if (qErr) { toast.error(qErr.message); setSaving(false); return; }

    toast.success(isNew ? t('toast.created') : t('toast.updated'));
    setSaving(false);
    navigate('/games');
  };

  if (loading) return <Spinner />;

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto pb-24 md:pb-6">
      <Button variant="ghost" size="sm" onClick={() => navigate('/games')} className="mb-3">
        <ArrowLeft className="h-4 w-4" /> {t('common.back')}
      </Button>
      <h1 className="text-2xl font-bold mb-5">{isNew ? t('games.createQuiz') : t('games.editQuiz')}</h1>

      <Card className="p-5 mb-5 space-y-4">
        <div>
          <Label>{t('games.quizTitle')}</Label>
          <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="JavaScript Asoslari" />
        </div>
        <div>
          <Label>{t('games.quizDescription')}</Label>
          <Textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} />
        </div>
      </Card>

      <div className="space-y-4">
        {questions.map((q, i) => (
          <Card key={i} className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">{t('games.question')} #{i + 1}</h3>
              {questions.length > 1 && (
                <Button size="sm" variant="ghost" onClick={() => setQuestions(qs => qs.filter((_, idx) => idx !== i))}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              )}
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <div className="md:col-span-2">
                <Label>{t('games.questionType')}</Label>
                <Select value={q.question_type} onValueChange={(v) => changeType(i, v as QuestionType)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="multiple_choice">{t('games.types.multiple_choice')}</SelectItem>
                    <SelectItem value="true_false">{t('games.types.true_false')}</SelectItem>
                    <SelectItem value="image">{t('games.types.image')}</SelectItem>
                    <SelectItem value="speed">{t('games.types.speed')}</SelectItem>
                    <SelectItem value="elimination">{t('games.types.elimination')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t('games.timeLimit')} (s)</Label>
                <Input type="number" value={q.time_limit} onChange={e => updateQ(i, { time_limit: +e.target.value || 10 })} />
              </div>
            </div>

            <div>
              <Label>{t('games.questionText')}</Label>
              <Textarea value={q.question_text} onChange={e => updateQ(i, { question_text: e.target.value })} rows={2} />
            </div>

            {(q.question_type === 'image' || q.image_url) && (
              <div>
                <Label>{t('games.imageUrl')}</Label>
                <Input value={q.image_url} onChange={e => updateQ(i, { image_url: e.target.value })} placeholder="https://..." />
                {q.image_url && <img src={q.image_url} alt="" className="mt-2 max-h-40 rounded-lg border border-border" />}
              </div>
            )}

            <div>
              <Label>{t('games.answers')}</Label>
              <div className="space-y-2 mt-1">
                {q.options.map((opt, oi) => (
                  <div key={oi} className="flex gap-2 items-center">
                    <button
                      type="button"
                      onClick={() => updateQ(i, { correct_answer: oi })}
                      className={`shrink-0 w-9 h-9 rounded-lg border-2 flex items-center justify-center transition-colors ${
                        q.correct_answer === oi ? 'bg-primary border-primary text-primary-foreground' : 'border-border'
                      }`}
                      title={t('games.markCorrect')}
                    >
                      {q.correct_answer === oi ? <Check className="h-4 w-4" /> : <span className="text-xs">{oi + 1}</span>}
                    </button>
                    <Input
                      value={opt}
                      onChange={e => updateQ(i, { options: q.options.map((x, xi) => xi === oi ? e.target.value : x) })}
                      placeholder={`${t('games.answer')} ${oi + 1}`}
                      disabled={q.question_type === 'true_false'}
                    />
                  </div>
                ))}
              </div>
            </div>
          </Card>
        ))}

        <Button variant="outline" onClick={() => setQuestions(qs => [...qs, emptyQ(qs.length)])} className="w-full">
          <Plus className="h-4 w-4" /> {t('games.addQuestion')}
        </Button>
      </div>

      <div className="sticky bottom-20 md:bottom-4 mt-6 flex justify-end">
        <Button size="lg" onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4" /> {saving ? t('common.loading') : t('common.save')}
        </Button>
      </div>
    </div>
  );
}
