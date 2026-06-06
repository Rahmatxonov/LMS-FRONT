import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Play, Calendar, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { studentVideoService } from '@/services';

const StudentVideoLessons: React.FC = () => {
  const { t } = useTranslation();
  const [playingVideo, setPlayingVideo] = useState<any>(null);

  const { data: videos = [], isLoading } = useQuery({
    queryKey: ['student-videos'],
    queryFn: () => studentVideoService.list(),
  });

  const getEmbedUrl = (url: string) => {
    if (!url) return '';
    if (url.includes('youtube.com/watch?v=')) {
      return url.replace('watch?v=', 'embed/').split('&')[0];
    }
    if (url.includes('youtu.be/')) {
      return url.replace('youtu.be/', 'youtube.com/embed/').split('?')[0];
    }
    return url;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">{t('sidebar.videoLessons')}</h1>

      {/* Video player modal */}
      {playingVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 backdrop-blur-sm" onClick={() => setPlayingVideo(null)}>
          <div className="bg-card rounded-2xl shadow-elevated w-full max-w-3xl mx-4 overflow-hidden animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="font-semibold text-foreground">{playingVideo.title}</h3>
              <button onClick={() => setPlayingVideo(null)} className="p-1.5 rounded-xl hover:bg-muted">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              {playingVideo.video_url ? (
                <iframe
                  src={getEmbedUrl(playingVideo.video_url)}
                  className="w-full h-full"
                  allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                />
              ) : playingVideo.video_file ? (
                <video src={playingVideo.video_file} controls className="w-full h-full" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white">Video topilmadi</div>
              )}
            </div>
            <div className="p-4">
              <p className="text-sm text-muted-foreground">{playingVideo.description}</p>
            </div>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-10 text-muted-foreground">Yuklanmoqda...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {videos.map(v => (
            <div key={v.id} className="bg-card rounded-2xl border border-border overflow-hidden shadow-card hover:shadow-elevated transition-shadow group cursor-pointer"
              onClick={() => setPlayingVideo(v)}>
              <div className="aspect-video bg-muted flex items-center justify-center relative">
                <Play className="h-10 w-10 text-primary group-hover:scale-110 transition-transform" />
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-foreground text-sm mb-1">{v.title}</h3>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{v.description}</p>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />{new Date(v.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
          {videos.length === 0 && (
            <div className="col-span-full text-center py-10 text-muted-foreground">{t('common.noData')}</div>
          )}
        </div>
      )}
    </div>
  );
};

export default StudentVideoLessons;
