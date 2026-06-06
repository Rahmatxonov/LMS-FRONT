import React, { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Video, Upload, Link, File, X, ChevronLeft, Users, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCreateTeacherVideo, useGroups, useTeacherVideos, useUpdateTeacherVideo, useDeleteTeacherVideo } from '@/hooks/useApi';

const TeacherUploadLesson: React.FC = () => {
  const { t } = useTranslation();
  const { data: groups = [], isLoading: isGroupsLoading } = useGroups();
  const { data: videos = [], isLoading: isVideosLoading } = useTeacherVideos();
  const createVideo = useCreateTeacherVideo();
  const updateVideo = useUpdateTeacherVideo();
  const deleteVideo = useDeleteTeacherVideo();

  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [uploadType, setUploadType] = useState<'file' | 'url'>('url');
  const [videoUrl, setVideoUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [editingVideo, setEditingVideo] = useState<any>(null);

  const videosByGroup = useMemo(() => {
    const map: Record<string, any[]> = {};
    groups.forEach((group: any) => {
      map[group.id] = videos.filter((video: any) => video.groupId === group.id);
    });
    return map;
  }, [groups, videos]);

  const groupVideos = selectedGroup ? videosByGroup[selectedGroup] || [] : [];

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setVideoUrl('');
    setSelectedFile(null);
    setEditingVideo(null);
  };

  const handleEdit = (video: any) => {
    setEditingVideo(video);
    setTitle(video.title);
    setDescription(video.description);
    if (video.video_url) {
      setUploadType('url');
      setVideoUrl(video.video_url);
    } else {
      setUploadType('file');
      setSelectedFile(null);
    }
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    if (confirm("Haqiqatan ham ushbu videoni o'chirmoqchimisiz?")) {
      await deleteVideo.mutateAsync(id);
    }
  };

  const handleSubmit = async () => {
    if (!selectedGroup || !title.trim()) return;
    
    if (editingVideo) {
      await updateVideo.mutateAsync({
        id: editingVideo.id,
        payload: {
          group: Number(selectedGroup),
          title: title.trim(),
          description: description.trim(),
          video_url: uploadType === 'url' ? videoUrl.trim() : null,
          video_file: uploadType === 'file' && selectedFile ? selectedFile : undefined,
        }
      });
    } else {
      await createVideo.mutateAsync({
        group: Number(selectedGroup),
        title: title.trim(),
        description: description.trim(),
        video_url: uploadType === 'url' ? videoUrl.trim() : null,
        video_file: uploadType === 'file' ? selectedFile : null,
      });
    }
    resetForm();
  };

  if (!selectedGroup) {
    return (
      <div className="space-y-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">{t('sidebar.uploadLesson')}</h1>
        {isGroupsLoading || isVideosLoading ? (
          <div className="text-sm text-muted-foreground">{t('common.loading')}...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {groups.map((group: any) => (
              <button key={group.id} onClick={() => setSelectedGroup(group.id)}
                className="bg-card rounded-2xl border border-border p-5 shadow-card hover:shadow-elevated hover:border-primary/30 transition-all text-left">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-primary/10 p-2.5"><Users className="h-5 w-5 text-primary" /></div>
                  <div>
                    <h3 className="font-semibold text-foreground">{group.name}</h3>
                    <p className="text-xs text-muted-foreground">{(videosByGroup[group.id] || []).length} ta video</p>
                  </div>
                </div>
              </button>
            ))}
            {groups.length === 0 && <p className="text-sm text-muted-foreground">{t('common.noData')}</p>}
          </div>
        )}
      </div>
    );
  }

  const group = groups.find((item: any) => item.id === selectedGroup);
  const canSubmit = !!title.trim() && (uploadType === 'url' ? !!videoUrl.trim() : (editingVideo ? true : !!selectedFile));

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setSelectedGroup(null)} className="rounded-xl">
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold text-foreground">{group?.name} - {t('sidebar.uploadLesson')}</h1>
      </div>

      <div className="bg-card rounded-2xl border border-border p-6 shadow-card space-y-5">
        <div className="flex justify-between items-center">
          <h2 className="font-bold text-lg">{editingVideo ? "Videoni tahrirlash" : "Yangi video qo'shish"}</h2>
          {editingVideo && (
            <Button variant="ghost" size="sm" onClick={resetForm} className="h-8">Bekor qilish</Button>
          )}
        </div>
        <div>
          <label className="text-sm font-medium text-foreground mb-1.5 block">Dars nomi</label>
          <input value={title} onChange={e => setTitle(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-border bg-background text-sm outline-none focus:border-primary" />
        </div>
        <div>
          <label className="text-sm font-medium text-foreground mb-1.5 block">Tavsif</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm outline-none focus:border-primary resize-none" />
        </div>
        <div>
          <label className="text-sm font-medium text-foreground mb-1.5 block">Video turi</label>
          <div className="flex gap-2">
            <button onClick={() => setUploadType('url')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium ${uploadType === 'url' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
              <Link className="h-4 w-4" /> URL
            </button>
            <button onClick={() => setUploadType('file')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium ${uploadType === 'file' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
              <Upload className="h-4 w-4" /> Fayl
            </button>
          </div>
        </div>
        {uploadType === 'url' ? (
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">Video URL</label>
            <input type="url" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-border bg-background text-sm outline-none focus:border-primary" />
          </div>
        ) : (
          <div>
            <input type="file" ref={fileRef} accept="video/*" className="hidden" onChange={e => setSelectedFile(e.target.files?.[0] || null)} />
            {selectedFile ? (
              <div className="flex items-center gap-3 p-3 bg-muted rounded-xl">
                <File className="h-5 w-5 text-primary" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{selectedFile.name}</p>
                  <p className="text-xs text-muted-foreground">{(selectedFile.size / (1024 * 1024)).toFixed(1)} MB</p>
                </div>
                <button onClick={() => setSelectedFile(null)} className="p-1 rounded-lg hover:bg-background">
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            ) : (
              <button onClick={() => fileRef.current?.click()} className="w-full border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/30">
                <Video className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">
                  {editingVideo && editingVideo.video_file ? "Yangi fayl yuklash (ixtiyoriy)" : "Video faylni tanlang"}
                </p>
              </button>
            )}
          </div>
        )}
        <Button className="w-full rounded-xl gap-2" disabled={!canSubmit || createVideo.isPending || updateVideo.isPending} onClick={handleSubmit}>
          {editingVideo ? <Pencil className="h-4 w-4" /> : <Upload className="h-4 w-4" />}
          {editingVideo ? "Yangilash" : "Yuklash"}
        </Button>
      </div>

      <div className="space-y-3">
        <h3 className="font-semibold text-foreground mt-8 mb-2">Guruh videolari</h3>
        {groupVideos.map((video: any) => (
          <div key={video.id} className="bg-card rounded-2xl border border-border p-4 shadow-card flex items-center justify-between gap-3 flex-wrap">
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-foreground truncate">{video.title}</h3>
              <p className="text-xs text-muted-foreground truncate">{video.description || '-'}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {video.videoUrl && (
                <a href={video.videoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:bg-primary/10 px-2 py-1.5 rounded-lg transition-colors">
                  <ExternalLink className="h-3.5 w-3.5" /> Ochish
                </a>
              )}
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => handleEdit(video)}>
                <Pencil className="h-4 w-4 text-muted-foreground" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-destructive hover:bg-destructive/10" onClick={() => handleDelete(video.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
        {groupVideos.length === 0 && (
          <div className="text-center py-6 text-muted-foreground text-sm">Videolar mavjud emas</div>
        )}
      </div>
    </div>
  );
};

export default TeacherUploadLesson;
