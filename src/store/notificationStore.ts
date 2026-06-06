import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type NotificationType =
  | 'lesson_cancelled'
  | 'lesson_rescheduled'
  | 'lesson_completed'
  | 'info';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  // Targeting: any of these match → user receives it
  recipientUserIds?: string[]; // explicit user ids
  recipientRoles?: string[]; // role-based broadcast (e.g. accountant)
  recipientGroupId?: string; // any user belonging to this group
  read: Record<string, boolean>; // userId -> read flag
  createdAt: string;
  meta?: Record<string, any>;
}

interface NotificationState {
  notifications: AppNotification[];
  add: (n: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => void;
  markRead: (id: string, userId: string) => void;
  markAllRead: (userId: string, role: string, groupId?: string) => void;
  forUser: (userId: string, role: string, groupId?: string) => AppNotification[];
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: [],
      add: n =>
        set(state => ({
          notifications: [
            { ...n, id: 'n_' + Date.now() + Math.random().toString(36).slice(2, 6), createdAt: new Date().toISOString(), read: {} },
            ...state.notifications,
          ],
        })),
      markRead: (id, userId) =>
        set(state => ({
          notifications: state.notifications.map(x =>
            x.id === id ? { ...x, read: { ...x.read, [userId]: true } } : x
          ),
        })),
      markAllRead: (userId, role, groupId) =>
        set(state => ({
          notifications: state.notifications.map(x => {
            const matches =
              x.recipientUserIds?.includes(userId) ||
              x.recipientRoles?.includes(role) ||
              (groupId && x.recipientGroupId === groupId);
            return matches ? { ...x, read: { ...x.read, [userId]: true } } : x;
          }),
        })),
      forUser: (userId, role, groupId) =>
        get().notifications.filter(
          x =>
            x.recipientUserIds?.includes(userId) ||
            x.recipientRoles?.includes(role) ||
            (groupId && x.recipientGroupId === groupId)
        ),
    }),
    { name: 'lms_notifications' }
  )
);
