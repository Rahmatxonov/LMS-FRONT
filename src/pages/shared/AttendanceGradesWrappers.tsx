import React from 'react';
import { useAuthStore } from '@/store/authStore';
import TeacherAttendance from '@/pages/teacher/Attendance';

export const AdminAttendance: React.FC = () => {
  const { user } = useAuthStore();
  return <TeacherAttendance branchId={user?.role === 'admin' ? undefined : user?.branchId} />;
};

export const SuperadminAttendance: React.FC = () => <TeacherAttendance />;
