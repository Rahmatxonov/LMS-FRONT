import React, { useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, CheckCircle2, Pencil, Plus, Trash2 } from 'lucide-react';
import { useGameArenaStore, type TopicQuestion, type TopicQuestionType } from '@/store/gameArenaStore';
import { toast } from 'sonner';

type FormState = Omit<TopicQuestion, 'id' | 'topicId'>;

const EMPTY_FORM: FormState = {
  text: '',
  imageUrl: '',
  options: ['', '', '', ''],
  correctAnswer: 0,
  timeLimitSec: 20,
  questionType: 'multiple_choice',
};

export default function TopicQuestions() {
  const navigate = useNavigate();
  const { topicId } = useParams();
  const [searchParams] = useSearchParams();
  const { topics, getTopicQuestions, addQuestion, updateQuestion, deleteQuestion } = useGameArenaStore();
  const isTrueFalseMode = searchParams.get('mode') === 'true_false';
  const backToTopicsUrl = isTrueFalseMode ? '/games/topics?mode=true_false' : '/games/topics';
  const topic = topics.find(item => item.id === topicId);
  const questions = useMemo(() => {
    if (!topicId) return [];
    const targetType: TopicQuestionType = isTrueFalseMode ? 'true_false' : 'multiple_choice';
    return getTopicQuestions(topicId).filter(q => (q.questionType ?? 'multiple_choice') === targetType);
  }, [topicId, getTopicQuestions, isTrueFalseMode]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>({
    ...EMPTY_FORM,
    questionType: isTrueFalseMode ? 'true_false' : 'multiple_choice',
    options: isTrueFalseMode ? ["To'g'ri", "Noto'g'ri", '', ''] : ['', '', '', ''],
  });

  const setOption = (index: number, value: string) => {
    setForm(prev => {
      const nextOptions: [string, string, string, string] = [...prev.options] as [string, string, string, string];
      nextOptions[index] = value;
      return { ...prev, options: nextOptions };
    });
  };

  const reset = () => {
    setForm({
      ...EMPTY_FORM,
      questionType: isTrueFalseMode ? 'true_false' : 'multiple_choice',
      options: isTrueFalseMode ? ["To'g'ri", "Noto'g'ri", '', ''] : ['', '', '', ''],
      correctAnswer: 0,
    });
    setEditingId(null);
  };

  const save = () => {
    if (!topicId || !topic) return;
    if (!form.text.trim()) {
      toast.error('Savol matni kiritilishi shart');
      return;
    }
    if (isTrueFalseMode) {
      if (form.correctAnswer !== 0 && form.correctAnswer !== 1) {
        toast.error('True/False uchun to‘g‘ri javob 0 yoki 1 bo‘lishi kerak');
        return;
      }
    } else if (form.options.some(option => !option.trim())) {
      toast.error('4 ta variantning barchasi to‘ldirilishi shart');
      return;
    }
    const payload = {
      ...form,
      topicId,
      questionType: (isTrueFalseMode ? 'true_false' : 'multiple_choice') as 'true_false' | 'multiple_choice',
      options: isTrueFalseMode ? (["To'g'ri", "Noto'g'ri", '', ''] as [string, string, string, string]) : form.options,
    };
    if (editingId) {
      updateQuestion(editingId, payload);
      toast.success('Savol yangilandi');
    } else {
      addQuestion(payload);
      toast.success('Savol qo‘shildi');
    }
    reset();
  };

  if (!topicId || !topic) {
    return (
      <div className="p-4 md:p-6 max-w-3xl mx-auto">
        <Card className="p-6 text-center">
          <p className="font-medium mb-3">Mavzu topilmadi</p>
          <Button onClick={() => navigate(backToTopicsUrl)}>Orqaga</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto pb-24 md:pb-6">
      <Button variant="ghost" size="sm" onClick={() => navigate(backToTopicsUrl)} className="mb-3">
        <ArrowLeft className="h-4 w-4" /> Orqaga
      </Button>
      <h1 className="text-2xl font-bold mb-1">{topic.name}</h1>
      <p className="text-sm text-muted-foreground mb-5">
        {isTrueFalseMode
          ? 'True/False savollari: qo‘shish, tahrirlash, o‘chirish.'
          : 'Savollar ro‘yxati: qo‘shish, tahrirlash, o‘chirish.'}
      </p>

      <Card className="p-5 mb-5 space-y-3">
        <div className="space-y-2">
          <Label>Savol matni</Label>
          <Input value={form.text} onChange={e => setForm(prev => ({ ...prev, text: e.target.value }))} placeholder="Savol matni" />
        </div>
        <div className="space-y-2">
          <Label>Rasm URL (ixtiyoriy)</Label>
          <Input value={form.imageUrl} onChange={e => setForm(prev => ({ ...prev, imageUrl: e.target.value }))} placeholder="https://..." />
        </div>
        <div className="space-y-2">
          <Label>Rasm yuklash (ixtiyoriy)</Label>
          <Input
            type="file"
            accept="image/*"
            onChange={async e => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                const dataUrl = typeof reader.result === 'string' ? reader.result : '';
                setForm(prev => ({ ...prev, imageUrl: dataUrl }));
              };
              reader.readAsDataURL(file);
            }}
          />
        </div>
        {!isTrueFalseMode ? (
          <div className="grid md:grid-cols-2 gap-3">
            <Input value={form.options[0]} onChange={e => setOption(0, e.target.value)} placeholder="Variant 1" />
            <Input value={form.options[1]} onChange={e => setOption(1, e.target.value)} placeholder="Variant 2" />
            <Input value={form.options[2]} onChange={e => setOption(2, e.target.value)} placeholder="Variant 3" />
            <Input value={form.options[3]} onChange={e => setOption(3, e.target.value)} placeholder="Variant 4" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            <Input value="To'g'ri" disabled />
            <Input value="Noto'g'ri" disabled />
          </div>
        )}
        <div className="space-y-2">
          <Label>{isTrueFalseMode ? 'To‘g‘ri javob (0 yoki 1)' : 'To‘g‘ri javob (0/1/2/3)'}</Label>
          <Input
            value={String(form.correctAnswer)}
            onChange={e => setForm(prev => ({ ...prev, correctAnswer: Number(e.target.value) || 0 }))}
            placeholder="0"
          />
        </div>
        <div className="space-y-2">
          <Label>Vaqt (sekund)</Label>
          <Input
            value={String(form.timeLimitSec || 20)}
            onChange={e => setForm(prev => ({ ...prev, timeLimitSec: Number(e.target.value) || 20 }))}
            placeholder="20"
          />
        </div>
        <div className="flex gap-2">
          <Button onClick={save}>
            <Plus className="h-4 w-4" /> {editingId ? 'Yangilash' : 'Savol qo‘shish'}
          </Button>
          {editingId && <Button variant="outline" onClick={reset}>Bekor qilish</Button>}
        </div>
      </Card>

      <div className="space-y-3">
        {questions.map((question, index) => (
          <Card key={question.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium mb-2">{index + 1}. {question.text}</p>
                {question.imageUrl && (
                  <img src={question.imageUrl} alt="" className="h-28 rounded border mb-2 object-cover" />
                )}
                <div className="grid md:grid-cols-2 gap-1 text-sm">
                  {(isTrueFalseMode ? question.options.slice(0, 2) : question.options).map((option, optionIndex) => (
                    <div key={optionIndex} className="flex items-center gap-2">
                      {question.correctAnswer === optionIndex ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <span className="h-4 w-4" />
                      )}
                      <span>{optionIndex + 1}) {option}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditingId(question.id);
                    const nextType = (question.questionType ?? 'multiple_choice') as TopicQuestionType;
                    setForm({
                      text: question.text,
                      imageUrl: question.imageUrl,
                      options:
                        nextType === 'true_false'
                          ? (["To'g'ri", "Noto'g'ri", '', ''] as [string, string, string, string])
                          : ([...question.options] as [string, string, string, string]),
                      correctAnswer: question.correctAnswer,
                      timeLimitSec: question.timeLimitSec || 20,
                      questionType: nextType,
                    });
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="outline" onClick={() => deleteQuestion(question.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
