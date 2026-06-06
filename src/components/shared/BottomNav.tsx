import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import {
  LayoutDashboard, BookOpen, FileText, Bell, User,
  Layers, ClipboardList, Star, CreditCard, Wallet, Building2, Users as UsersIcon,
} from 'lucide-react';
import type { Role } from '@/types';
import type { LucideIcon } from 'lucide-react';

interface BottomItem {
  label: string;
  icon: LucideIcon;
  path: string;
}

const bottomByRole: Record<Role, BottomItem[]> = {
  superadmin: [
    { label: 'sidebar.dashboard', icon: LayoutDashboard, path: '/superadmin/dashboard' },
    { label: 'sidebar.branches', icon: Building2, path: '/superadmin/branches' },
    { label: 'sidebar.students', icon: UsersIcon, path: '/superadmin/students' },
    { label: 'sidebar.payments', icon: CreditCard, path: '/superadmin/payments' },
    { label: 'sidebar.settings', icon: User, path: '/settings' },
  ],
  admin: [
    { label: 'sidebar.dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { label: 'sidebar.students', icon: BookOpen, path: '/admin/students' },
    { label: 'sidebar.payments', icon: CreditCard, path: '/admin/payments' },
    { label: 'sidebar.news', icon: Bell, path: '/admin/news' },
    { label: 'sidebar.settings', icon: User, path: '/settings' },
  ],
  teacher: [
    { label: 'sidebar.dashboard', icon: LayoutDashboard, path: '/teacher/dashboard' },
    { label: 'sidebar.myGroups', icon: Layers, path: '/teacher/groups' },
    { label: 'sidebar.attendance', icon: ClipboardList, path: '/teacher/attendance' },
    { label: 'sidebar.homework', icon: FileText, path: '/teacher/homework' },
    { label: 'sidebar.settings', icon: User, path: '/settings' },
  ],
  student: [
    { label: 'sidebar.dashboard', icon: LayoutDashboard, path: '/student/dashboard' },
    { label: 'sidebar.myCourses', icon: BookOpen, path: '/student/courses' },
    { label: 'sidebar.homework', icon: FileText, path: '/student/homework' },
    { label: 'sidebar.news', icon: Bell, path: '/student/news' },
    { label: 'sidebar.settings', icon: User, path: '/settings' },
  ],
  accountant: [
    { label: 'sidebar.dashboard', icon: LayoutDashboard, path: '/accountant/dashboard' },
    { label: 'sidebar.studentPayments', icon: CreditCard, path: '/accountant/payments' },
    { label: 'sidebar.salaries', icon: Wallet, path: '/accountant/salaries' },
    { label: 'sidebar.library', icon: BookOpen, path: '/accountant/library' },
    { label: 'sidebar.news', icon: Bell, path: '/accountant/news' },
  ],
};

export const BottomNav: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();

  if (!user) return null;
  const items = bottomByRole[user.role] || [];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass border-t border-border rounded-t-2xl shadow-elevated" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
      <div className="flex items-center justify-around px-2 py-2">
        {items.map(item => {
          const active = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-xl transition-all duration-200 ${
                active ? 'text-bottom-nav-active' : 'text-bottom-nav-inactive'
              }`}
            >
              <item.icon className={`h-5 w-5 ${active ? 'scale-110' : ''} transition-transform`} />
              <span className="text-[10px] font-medium">{t(item.label)}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
