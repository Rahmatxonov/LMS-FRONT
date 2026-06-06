import React, { useState } from 'react';
import { Bell, X, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';

const iconByType: Record<string, React.ElementType> = {
  lesson_cancelled: AlertCircle,
  lesson_rescheduled: Calendar,
  lesson_completed: CheckCircle2,
  info: Bell,
};

const colorByType: Record<string, string> = {
  lesson_cancelled: 'text-destructive bg-destructive/10',
  lesson_rescheduled: 'text-warning bg-warning/10',
  lesson_completed: 'text-success bg-success/10',
  info: 'text-primary bg-primary/10',
};

export const NotificationBell: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const notifications = useNotificationStore(s => s.notifications);
  const markRead = useNotificationStore(s => s.markRead);
  const markAllRead = useNotificationStore(s => s.markAllRead);

  if (!user) return null;

  // Filter for current user
  const list = notifications
    .filter(n => {
      const groupId = (user as any).groupId;
      return (
        n.recipientUserIds?.includes(user.id) ||
        n.recipientRoles?.includes(user.role) ||
        (groupId && n.recipientGroupId === groupId)
      );
    })
    .slice(0, 30);

  const unreadCount = list.filter(n => !n.read[user.id]).length;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="relative p-2 rounded-xl hover:bg-muted transition-colors text-muted-foreground">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[360px] p-0">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h3 className="font-semibold text-foreground text-sm">{t('notifications.title')}</h3>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => markAllRead(user.id, user.role, (user as any).groupId)}>
              {t('notifications.markAllRead')}
            </Button>
          )}
        </div>
        <div className="max-h-[420px] overflow-y-auto">
          {list.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">{t('notifications.empty')}</div>
          ) : (
            list.map(n => {
              const Icon = iconByType[n.type] || Bell;
              const isRead = !!n.read[user.id];
              return (
                <button
                  key={n.id}
                  onClick={() => {
                    markRead(n.id, user.id);
                    if (n.meta?.kind === 'game_started' && n.meta?.sessionId) {
                      setOpen(false);
                      navigate(`/games/lobby/${n.meta.sessionId}`);
                    }
                  }}
                  className={`w-full text-left px-4 py-3 border-b border-border last:border-0 hover:bg-muted/50 transition-colors flex gap-3 ${!isRead ? 'bg-primary/5' : ''}`}
                >
                  <div className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${colorByType[n.type]}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-foreground truncate">{n.title}</p>
                      {!isRead && <span className="w-2 h-2 rounded-full bg-primary shrink-0" />}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                    <p className="text-[10px] text-muted-foreground/70 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};
