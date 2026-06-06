import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, Upload, Calendar, CheckCircle, Clock, File, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { studentHomeworkService, studentSubmissionService, studentService } from '@/services';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';

const StudentHomework: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [filter, setFilter] = useState<'all' | 'pending' | 'submitted'>('all');
  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: homeworks = [], isLoading: isLoadingHomeworks } = useQuery({
    queryKey: ['student-homeworks'],
    queryFn: () => studentHomeworkService.list(),
  });

  const { data: submissions = [], isLoading: isLoadingSubmissions } = useQuery({
    queryKey: ['student-submissions'],
    queryFn: () => studentSubmissionService.list(),
  });

  const { data: profile, isLoading: isProfileLoading } = useQuery({
    queryKey: ['student-profile'],
    queryFn: () => studentService.getProfile(),
  });

  const submitMutation = useMutation({
    mutationFn: (data: { id: number; file: File }) =>
      studentHomeworkService.submit(data.id, { file: data.file }),
    onSuccess: () => {
      toast.success("Vazifa muvaffaqiyatli topshirildi");
      queryClient.invalidateQueries({ queryKey: ['student-submissions'] });
      setUploadingId(null);
      setSelectedFile(null);
    },
    onError: () => {
      toast.error("Xatolik yuz berdi");
    },
  });

  const combinedHomeworks = homeworks.map(hw => {
    const submission = submissions.find(sub => sub.homework === hw.id);
    return {
      ...hw,
      submitted: !!submission,
      submission,
    };
  });

  const filtered = combinedHomeworks.filter(hw => {
    if (filter === 'pending') return !hw.submitted;
    if (filter === 'submitted') return hw.submitted;
    return true;
  });

  const handleFileSelect = (hwId: number) => {
    setUploadingId(hwId);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSelectedFile(file);
  };

  const handleSubmit = () => {
    if (uploadingId && selectedFile) {
      submitMutation.mutate({ id: uploadingId, file: selectedFile });
    }
  };

  const isPast = (date: string) => new Date(date) < new Date();

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">{t('sidebar.homework')}</h1>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {(['all', 'pending', 'submitted'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === f
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {f === 'all' ? t('common.all') : f === 'pending' ? 'Topshirilmagan' : 'Topshirilgan'}
          </button>
        ))}
      </div>

      <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} />

      {/* Upload modal */}
      {uploadingId && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-foreground/20 backdrop-blur-sm" onClick={() => { setUploadingId(null); setSelectedFile(null); }}>
          <div className="bg-card rounded-t-2xl md:rounded-2xl shadow-elevated w-full max-w-md mx-0 md:mx-4 p-6 animate-slide-up md:animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Uy ishini topshirish</h3>
              <button onClick={() => { setUploadingId(null); setSelectedFile(null); }} className="p-1.5 rounded-xl hover:bg-muted">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              {homeworks.find(h => h.id === uploadingId)?.title}
            </p>

            {selectedFile ? (
              <div className="flex items-center gap-3 p-3 bg-muted rounded-xl mb-4">
                <File className="h-5 w-5 text-primary" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{selectedFile.name}</p>
                  <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                </div>
                <button onClick={() => setSelectedFile(null)} className="p-1 rounded-lg hover:bg-background">
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/30 transition-colors mb-4"
              >
                <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Faylni tanlang</p>
              </button>
            )}

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={() => { setUploadingId(null); setSelectedFile(null); }}>
                {t('common.cancel')}
              </Button>
              <Button className="flex-1 rounded-xl" disabled={!selectedFile || submitMutation.isPending} onClick={handleSubmit}>
                {submitMutation.isPending ? 'Topshirilmoqda...' : 'Topshirish'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Homework list */}
      <div className="space-y-3">
        {isLoadingHomeworks || isLoadingSubmissions ? (
           <div className="text-center py-10 text-muted-foreground text-sm">Yuklanmoqda...</div>
        ) : filtered.map(hw => (
          <div key={hw.id} className="bg-card rounded-2xl border border-border p-5 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary flex-shrink-0" />{hw.title}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">{hw.description}</p>
                <div className="flex items-center gap-3 mt-2 flex-wrap">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" /> Muddat: {new Date(hw.deadline).toLocaleString()}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" /> Berilgan: {new Date(hw.created_at).toLocaleString()}
                  </span>
                  {hw.file && (
                    <a href={hw.file} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline">
                      <File className="h-3.5 w-3.5" /> Vazifa fayli
                    </a>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                {hw.submitted ? (
                  <>
                    <span className="flex items-center gap-1 text-xs text-success bg-success/10 px-2.5 py-1 rounded-full">
                      <CheckCircle className="h-3.5 w-3.5" />Topshirilgan
                    </span>
                    {hw.submission?.score !== null && hw.submission?.score !== undefined && (
                      <span className={`text-sm font-bold ${hw.submission.score >= 70 ? 'text-success' : 'text-destructive'}`}>
                        Baho: {hw.submission.score}
                      </span>
                    )}
                    {hw.submission?.file && (
                      <a href={hw.submission.file} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">Vazifa fayli</a>
                    )}
                  </>
                ) : (
                  <>
                    {isPast(hw.deadline) && (
                      <span className="text-xs text-destructive bg-destructive/10 px-2 py-0.5 rounded-full">Muddati o'tgan</span>
                    )}
                    <Button size="sm" className="rounded-xl gap-2" onClick={() => handleFileSelect(hw.id)}>
                      <Upload className="h-3.5 w-3.5" />Topshirish
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
        {!isLoadingHomeworks && !isLoadingSubmissions && filtered.length === 0 && (
          <div className="text-center py-10 text-muted-foreground text-sm">{t('common.noData')}</div>
        )}
      </div>
    </div>
  );
};

export default StudentHomework;
