import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { AppSidebar } from '@/components/shared/AppSidebar';
import { BottomNav } from '@/components/shared/BottomNav';
import { TopBar } from '@/components/shared/TopBar';
import type { Role } from '@/types';

interface ProtectedLayoutProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
}

export const ProtectedLayout: React.FC<ProtectedLayoutProps> = ({ children, allowedRoles }) => {
  const { user, token } = useAuthStore();

  if (!user || !token) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to={`/${user.role}/dashboard`} replace />;

  return (
    <div className="flex min-h-screen bg-background w-full">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 p-4 md:p-6 max-w-7xl mx-auto w-full bottom-nav-safe">
          {children}
        </main>
        <BottomNav />
      </div>
    </div>
  );
};
