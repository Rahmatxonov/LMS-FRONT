import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import {
  LayoutDashboard, Users, GraduationCap, Layers, BookOpen, CreditCard,
  Library, Newspaper, UserCog, Settings, LogOut, ClipboardList, KeyRound,
  Star, FileText, Video, Wallet, ChevronLeft, ChevronRight, Building2, ShieldCheck, CalendarOff, Gamepad2, FileCheck2, Activity,
} from 'lucide-react';
import type { Role } from '@/types';
import type { LucideIcon } from 'lucide-react';

interface NavItem {
  label: string;
  icon: LucideIcon;
  path: string;
}

const navByRole: Record<Role, NavItem[]> = {
  superadmin: [
    { label: 'sidebar.dashboard', icon: LayoutDashboard, path: '/superadmin/dashboard' },
    { label: 'sidebar.branches', icon: Building2, path: '/superadmin/branches' },
    // { label: 'sidebar.admins', icon: ShieldCheck, path: '/superadmin/admins' },
    { label: 'sidebar.staff', icon: UserCog, path: '/superadmin/staff' },
    { label: 'sidebar.groups', icon: Layers, path: '/superadmin/groups' },
    { label: 'sidebar.students', icon: Users, path: '/superadmin/students' },
    { label: 'sidebar.payments', icon: CreditCard, path: '/superadmin/payments' },
    { label: 'sidebar.courses', icon: BookOpen, path: '/superadmin/courses' },
    { label: 'sidebar.library', icon: Library, path: '/superadmin/library' },
    { label: 'sidebar.news', icon: Newspaper, path: '/superadmin/news' },
    { label: 'sidebar.cancellations', icon: CalendarOff, path: '/superadmin/cancellations' },
    { label: 'sidebar.passwords', icon: KeyRound, path: '/superadmin/passwords' },
    { label: 'sidebar.attendance', icon: ClipboardList, path: '/superadmin/attendance' },
    { label: 'sidebar.exams', icon: FileCheck2, path: '/superadmin/exams' },
    { label: 'sidebar.activityLogs', icon: Activity, path: '/superadmin/activity-logs' },
  ],
  admin: [
    { label: 'sidebar.dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { label: 'sidebar.students', icon: Users, path: '/admin/students' },
    { label: 'sidebar.teachers', icon: GraduationCap, path: '/admin/teachers' },
    { label: 'sidebar.groups', icon: Layers, path: '/admin/groups' },
    { label: 'sidebar.courses', icon: BookOpen, path: '/admin/courses' },
    { label: 'sidebar.payments', icon: CreditCard, path: '/admin/payments' },
    { label: 'sidebar.library', icon: Library, path: '/admin/library' },
    { label: 'sidebar.news', icon: Newspaper, path: '/admin/news' },
    { label: 'sidebar.cancellations', icon: CalendarOff, path: '/admin/cancellations' },
    { label: 'sidebar.passwords', icon: KeyRound, path: '/admin/passwords' },
    { label: 'sidebar.attendance', icon: ClipboardList, path: '/admin/attendance' },
    { label: 'sidebar.exams', icon: FileCheck2, path: '/admin/exams' },
  ],
  teacher: [
    { label: 'sidebar.dashboard', icon: LayoutDashboard, path: '/teacher/dashboard' },
    { label: 'sidebar.myGroups', icon: Layers, path: '/teacher/groups' },
    { label: 'sidebar.attendance', icon: ClipboardList, path: '/teacher/attendance' },
    { label: 'sidebar.grades', icon: Star, path: '/teacher/grades' },
    { label: 'sidebar.homework', icon: FileText, path: '/teacher/homework' },
    { label: 'sidebar.uploadLesson', icon: Video, path: '/teacher/upload-lesson' },
    { label: 'sidebar.cancellations', icon: CalendarOff, path: '/teacher/cancellations' },
    { label: 'sidebar.exams', icon: FileCheck2, path: '/teacher/exams' },
    { label: 'sidebar.games', icon: Gamepad2, path: '/games' },
    { label: 'sidebar.library', icon: Library, path: '/teacher/library' },
    { label: 'sidebar.news', icon: Newspaper, path: '/teacher/news' },
  ],
  student: [
    { label: 'sidebar.dashboard', icon: LayoutDashboard, path: '/student/dashboard' },
    { label: 'sidebar.myCourses', icon: BookOpen, path: '/student/courses' },
    { label: 'sidebar.videoLessons', icon: Video, path: '/student/video-lessons' },
    { label: 'sidebar.homework', icon: FileText, path: '/student/homework' },
    { label: 'sidebar.grades', icon: Star, path: '/student/grades' },
    { label: 'sidebar.attendance', icon: ClipboardList, path: '/student/attendance' },
    { label: 'sidebar.payments', icon: Wallet, path: '/student/payments' },
    { label: 'sidebar.exams', icon: FileCheck2, path: '/student/exams' },
    { label: 'sidebar.games', icon: Gamepad2, path: '/student/games' },
    { label: 'sidebar.library', icon: Library, path: '/student/library' },
    { label: 'sidebar.news', icon: Newspaper, path: '/student/news' },
  ],
  accountant: [
    { label: 'sidebar.dashboard', icon: LayoutDashboard, path: '/accountant/dashboard' },
    { label: 'sidebar.studentPayments', icon: CreditCard, path: '/accountant/payments' },
    { label: 'sidebar.salaries', icon: Wallet, path: '/accountant/salaries' },
    { label: 'sidebar.library', icon: Library, path: '/accountant/library' },
    { label: 'sidebar.news', icon: Newspaper, path: '/accountant/news' },
  ],
};

export const AppSidebar: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const [collapsed, setCollapsed] = React.useState(false);

  if (!user) return null;
  const items = navByRole[user.role] || [];

  return (
    <aside className={`hidden md:flex flex-col h-screen sticky top-0 bg-sidebar border-r border-sidebar-border transition-all duration-300 ${collapsed ? 'w-[68px]' : 'w-60'}`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-sidebar-border">
        <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0">L</div>
        {!collapsed && <span className="font-bold text-sidebar-foreground text-lg">LMS Pro</span>}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {items.map(item => {
          const active = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                active ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
              }`}
              title={collapsed ? t(item.label) : undefined}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span>{t(item.label)}</span>}
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="border-t border-sidebar-border p-2 space-y-1">
        {/* Settings */}
        <button onClick={() => navigate('/settings')} className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent/50 transition-colors">
          <Settings className="h-5 w-5 shrink-0" />
          {!collapsed && <span>{t('sidebar.settings')}</span>}
        </button>

        {/* Logout */}
        <button onClick={() => { logout(); navigate('/login'); }} className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm text-destructive hover:bg-destructive/10 transition-colors">
          <LogOut className="h-5 w-5 shrink-0" />
          {!collapsed && <span>{t('sidebar.logout')}</span>}
        </button>

        {/* Collapse */}
        <button onClick={() => setCollapsed(!collapsed)} className="flex items-center justify-center w-full py-2 text-muted-foreground hover:text-foreground transition-colors">
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>
    </aside>
  );
};
