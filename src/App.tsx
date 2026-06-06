import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import '@/lib/i18n';

import { ProtectedLayout } from "@/components/shared/ProtectedLayout";
import LoginPage from "@/pages/auth/LoginPage";
import NotFound from "@/pages/NotFound";

// Superadmin
import SuperadminDashboard from "@/pages/superadmin/Dashboard";
import Branches from "@/pages/superadmin/Branches";
import ActivityLogs from "@/pages/superadmin/ActivityLogs";
// import SuperadminAdmins from "@/pages/superadmin/Admins";

// Admin
import AdminDashboard from "@/pages/admin/Dashboard";
import AdminStudents from "@/pages/admin/Students";
import AdminTeachers from "@/pages/admin/Teachers";
import AdminGroups from "@/pages/admin/Groups";
import AdminCourses from "@/pages/admin/Courses";
import AdminPayments from "@/pages/admin/Payments";
import AdminStaff from "@/pages/admin/Staff";
import AdminCancellations from "@/pages/admin/LessonCancellations";
import ResetPasswords from "@/pages/admin/ResetPasswords";

// Teacher
import TeacherDashboard from "@/pages/teacher/Dashboard";
import TeacherGroups from "@/pages/teacher/MyGroups";
import TeacherAttendance from "@/pages/teacher/Attendance";
import TeacherGrades from "@/pages/teacher/Grades";
import TeacherHomework from "@/pages/teacher/Homework";
import TeacherUploadLesson from "@/pages/teacher/UploadLesson";
import TeacherCancellations from "@/pages/teacher/Cancellations";
import TeacherExams from "@/pages/teacher/Exams";

// Student
import StudentDashboard from "@/pages/student/Dashboard";
import StudentCourses from "@/pages/student/MyCourses";
import StudentVideoLessons from "@/pages/student/VideoLessons";
import StudentHomework from "@/pages/student/Homework";
import StudentGrades from "@/pages/student/Grades";
import StudentAttendance from "@/pages/student/Attendance";
import StudentPayments from "@/pages/student/Payments";
import StudentExams from "@/pages/student/Exams";
import { AdminAttendance, SuperadminAttendance } from "@/pages/shared/AttendanceGradesWrappers";

// Accountant
import AccountantDashboard from "@/pages/accountant/Dashboard";
import AccountantPayments from "@/pages/accountant/StudentPayments";
import TeacherSalaries from "@/pages/accountant/TeacherSalaries";

// Shared
import LibraryPage from "@/pages/shared/LibraryPage";
import NewsPage from "@/pages/shared/NewsPage";
import SettingsPage from "@/pages/settings/Settings";

// Games
import QuizzesList from "@/pages/games/QuizzesList";
import StudentGames from "@/pages/games/StudentGames";
import GamesArena from "@/pages/games/GamesArena";
import TopicsList from "@/pages/games/TopicsList";
import TopicQuestions from "@/pages/games/TopicQuestions";



const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Superadmin */}
          <Route path="/superadmin/dashboard" element={<ProtectedLayout allowedRoles={['superadmin']}><SuperadminDashboard /></ProtectedLayout>} />
          <Route path="/superadmin/branches" element={<ProtectedLayout allowedRoles={['superadmin']}><Branches /></ProtectedLayout>} />
          {/* <Route path="/superadmin/admins" element={<ProtectedLayout allowedRoles={['superadmin']}><SuperadminAdmins /></ProtectedLayout>} /> */}
          <Route path="/superadmin/staff" element={<ProtectedLayout allowedRoles={['superadmin']}><AdminStaff /></ProtectedLayout>} />
          <Route path="/superadmin/groups" element={<ProtectedLayout allowedRoles={['superadmin']}><AdminGroups /></ProtectedLayout>} />
          <Route path="/superadmin/students" element={<ProtectedLayout allowedRoles={['superadmin']}><AdminStudents /></ProtectedLayout>} />
          <Route path="/superadmin/payments" element={<ProtectedLayout allowedRoles={['superadmin']}><AdminPayments /></ProtectedLayout>} />
          <Route path="/superadmin/courses" element={<ProtectedLayout allowedRoles={['superadmin']}><AdminCourses /></ProtectedLayout>} />
          <Route path="/superadmin/passwords" element={<ProtectedLayout allowedRoles={['superadmin']}><ResetPasswords /></ProtectedLayout>} />
          <Route path="/superadmin/library" element={<ProtectedLayout allowedRoles={['superadmin']}><LibraryPage /></ProtectedLayout>} />
          <Route path="/superadmin/news" element={<ProtectedLayout allowedRoles={['superadmin']}><NewsPage /></ProtectedLayout>} />
          <Route path="/superadmin/activity-logs" element={<ProtectedLayout allowedRoles={['superadmin']}><ActivityLogs /></ProtectedLayout>} />

          {/* Admin */}
          <Route path="/admin/dashboard" element={<ProtectedLayout allowedRoles={['admin']}><AdminDashboard /></ProtectedLayout>} />
          <Route path="/admin/students" element={<ProtectedLayout allowedRoles={['admin']}><AdminStudents /></ProtectedLayout>} />
          <Route path="/admin/teachers" element={<ProtectedLayout allowedRoles={['admin']}><AdminTeachers /></ProtectedLayout>} />
          <Route path="/admin/groups" element={<ProtectedLayout allowedRoles={['admin']}><AdminGroups /></ProtectedLayout>} />
          <Route path="/admin/courses" element={<ProtectedLayout allowedRoles={['admin']}><AdminCourses /></ProtectedLayout>} />
          <Route path="/admin/payments" element={<ProtectedLayout allowedRoles={['admin']}><AdminPayments /></ProtectedLayout>} />
          <Route path="/admin/library" element={<ProtectedLayout allowedRoles={['admin']}><LibraryPage /></ProtectedLayout>} />
          <Route path="/admin/news" element={<ProtectedLayout allowedRoles={['admin']}><NewsPage /></ProtectedLayout>} />
          <Route path="/admin/staff" element={<ProtectedLayout allowedRoles={['admin']}><Navigate to="/admin/dashboard" replace /></ProtectedLayout>} />
          <Route path="/admin/cancellations" element={<ProtectedLayout allowedRoles={['admin']}><AdminCancellations /></ProtectedLayout>} />
          <Route path="/superadmin/cancellations" element={<ProtectedLayout allowedRoles={['superadmin']}><AdminCancellations /></ProtectedLayout>} />
          <Route path="/admin/passwords" element={<ProtectedLayout allowedRoles={['admin']}><ResetPasswords /></ProtectedLayout>} />
          <Route path="/admin/exams" element={<ProtectedLayout allowedRoles={['admin']}><TeacherExams readOnly /></ProtectedLayout>} />
          <Route path="/superadmin/exams" element={<ProtectedLayout allowedRoles={['superadmin']}><TeacherExams readOnly /></ProtectedLayout>} />
          <Route path="/admin/attendance" element={<ProtectedLayout allowedRoles={['admin']}><AdminAttendance /></ProtectedLayout>} />
          <Route path="/superadmin/attendance" element={<ProtectedLayout allowedRoles={['superadmin']}><SuperadminAttendance /></ProtectedLayout>} />
          <Route path="/student/attendance" element={<ProtectedLayout allowedRoles={['student']}><StudentAttendance /></ProtectedLayout>} />

          {/* Teacher */}
          <Route path="/teacher/dashboard" element={<ProtectedLayout allowedRoles={['teacher']}><TeacherDashboard /></ProtectedLayout>} />
          <Route path="/teacher/groups" element={<ProtectedLayout allowedRoles={['teacher']}><TeacherGroups /></ProtectedLayout>} />
          <Route path="/teacher/attendance" element={<ProtectedLayout allowedRoles={['teacher']}><TeacherAttendance /></ProtectedLayout>} />
          <Route path="/teacher/grades" element={<ProtectedLayout allowedRoles={['teacher']}><TeacherGrades /></ProtectedLayout>} />
          <Route path="/teacher/homework" element={<ProtectedLayout allowedRoles={['teacher']}><TeacherHomework /></ProtectedLayout>} />
          <Route path="/teacher/upload-lesson" element={<ProtectedLayout allowedRoles={['teacher']}><TeacherUploadLesson /></ProtectedLayout>} />
          <Route path="/teacher/cancellations" element={<ProtectedLayout allowedRoles={['teacher']}><TeacherCancellations /></ProtectedLayout>} />
          <Route path="/teacher/exams" element={<ProtectedLayout allowedRoles={['teacher']}><TeacherExams /></ProtectedLayout>} />
          <Route path="/student/exams" element={<ProtectedLayout allowedRoles={['student']}><StudentExams /></ProtectedLayout>} />
          <Route path="/teacher/library" element={<ProtectedLayout allowedRoles={['teacher']}><LibraryPage /></ProtectedLayout>} />
          <Route path="/teacher/news" element={<ProtectedLayout allowedRoles={['teacher']}><NewsPage /></ProtectedLayout>} />

          {/* Student */}
          <Route path="/student/dashboard" element={<ProtectedLayout allowedRoles={['student']}><StudentDashboard /></ProtectedLayout>} />
          <Route path="/student/courses" element={<ProtectedLayout allowedRoles={['student']}><StudentCourses /></ProtectedLayout>} />
          <Route path="/student/video-lessons" element={<ProtectedLayout allowedRoles={['student']}><StudentVideoLessons /></ProtectedLayout>} />
          <Route path="/student/homework" element={<ProtectedLayout allowedRoles={['student']}><StudentHomework /></ProtectedLayout>} />
          <Route path="/student/grades" element={<ProtectedLayout allowedRoles={['student']}><StudentGrades /></ProtectedLayout>} />
          <Route path="/student/payments" element={<ProtectedLayout allowedRoles={['student']}><StudentPayments /></ProtectedLayout>} />
          <Route path="/student/library" element={<ProtectedLayout allowedRoles={['student']}><LibraryPage /></ProtectedLayout>} />
          <Route path="/student/news" element={<ProtectedLayout allowedRoles={['student']}><NewsPage /></ProtectedLayout>} />

          {/* Accountant */}
          <Route path="/accountant/dashboard" element={<ProtectedLayout allowedRoles={['accountant']}><AccountantDashboard /></ProtectedLayout>} />
          <Route path="/accountant/payments" element={<ProtectedLayout allowedRoles={['accountant']}><AccountantPayments /></ProtectedLayout>} />
          <Route path="/accountant/salaries" element={<ProtectedLayout allowedRoles={['accountant']}><TeacherSalaries /></ProtectedLayout>} />
          <Route path="/accountant/library" element={<ProtectedLayout allowedRoles={['accountant']}><LibraryPage /></ProtectedLayout>} />
          <Route path="/accountant/news" element={<ProtectedLayout allowedRoles={['accountant']}><NewsPage /></ProtectedLayout>} />

          {/* Games */}
          <Route path="/games" element={<ProtectedLayout allowedRoles={['teacher']}><QuizzesList /></ProtectedLayout>} />
          <Route path="/games/arena/:sessionId" element={<ProtectedLayout allowedRoles={['teacher','student']}><GamesArena /></ProtectedLayout>} />
          <Route path="/games/topics" element={<ProtectedLayout allowedRoles={['teacher']}><TopicsList /></ProtectedLayout>} />
          <Route path="/games/topics/:topicId" element={<ProtectedLayout allowedRoles={['teacher']}><TopicQuestions /></ProtectedLayout>} />
          <Route path="/student/games" element={<ProtectedLayout allowedRoles={['student']}><StudentGames /></ProtectedLayout>} />

          {/* Settings (all roles) */}
          <Route path="/settings" element={<ProtectedLayout><SettingsPage /></ProtectedLayout>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
