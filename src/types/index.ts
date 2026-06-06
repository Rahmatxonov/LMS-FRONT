export type Role = 'superadmin' | 'admin' | 'teacher' | 'student' | 'accountant';
export type Lang = 'uz' | 'ru' | 'en';

export interface Branch {
  id: string;
  name: string;
  address: string;
  phone?: string;
  createdAt: string;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  email: string;
  phone: string;
  role: Role;
  avatar?: string;
  branchId?: string; // for admin/teacher/accountant/student
  createdAt: string;
}

export interface Student extends User {
  role: 'student';
  passportNumber: string;
  birthYear: number;
  groupId: string;
  group?: Group;
  paymentStatus: 'paid' | 'partial' | 'unpaid';
}

export interface Teacher extends User {
  role: 'teacher';
  subject: string;
  groups: Group[];
  hourlyRate: number;
}

export interface Group {
  id: string;
  name: string;
  branchId: string;
  courseId: string;
  course?: Course;
  teacherId: string;
  teacher?: Teacher;
  students?: Student[];
  schedule: Schedule[];
}

export interface Schedule {
  day: string;
  startTime: string;
  endTime: string;
  room?: string;
}

export interface Course {
  id: string;
  name: { uz: string; ru: string; en: string };
  description: { uz: string; ru: string; en: string };
  duration: number;
  price: number;
}

export interface Attendance {
  id: string;
  studentId: string;
  groupId: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  teacherId: string;
}

export interface Grade {
  id: string;
  studentId: string;
  subject: string;
  score: number;
  examScore?: number;
  teacherId: string;
  groupId: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  studentId: string;
  student?: Student;
  amount: number;
  month: string;
  status: 'paid' | 'pending' | 'overdue';
  paidAt?: string;
  note?: string;
}

export interface Homework {
  id: string;
  groupId: string;
  teacherId: string;
  title: { uz: string; ru: string; en: string };
  description: { uz: string; ru: string; en: string };
  fileUrl?: string;
  dueDate: string;
  submissions?: HomeworkSubmission[];
}

export interface HomeworkSubmission {
  id: string;
  homeworkId: string;
  studentId: string;
  fileUrl: string;
  submittedAt: string;
  grade?: number;
}

export interface VideoLesson {
  id: string;
  groupId: string;
  teacherId: string;
  title: { uz: string; ru: string; en: string };
  videoUrl: string;
  thumbnailUrl?: string;
  duration: number;
  createdAt: string;
}

export interface LibraryItem {
  id: string;
  title: { uz: string; ru: string; en: string };
  description: { uz: string; ru: string; en: string };
  fileUrl: string;
  category: string;
  addedBy: string;
  createdAt: string;
}

export interface NewsItem {
  id: string;
  title: { uz: string; ru: string; en: string };
  content: { uz: string; ru: string; en: string };
  imageUrl?: string;
  publishedAt: string;
  createdBy: string;
}

export interface TeacherSalary {
  id: string;
  teacherId: string;
  teacher?: Teacher;
  month: string;
  totalHours: number;
  groupBreakdown: {
    groupId: string;
    groupName: string;
    hours: number;
    amount: number;
  }[];
  totalAmount: number;
  status: 'paid' | 'pending';
}

export interface Column<T> {
  key: keyof T | string;
  label: string;
  type?: 'text' | 'badge' | 'date' | 'currency' | 'avatar' | 'boolean';
  render?: (value: any, row: T) => React.ReactNode;
  sortable?: boolean;
}

export interface FilterConfig {
  key: string;
  label: string;
  options: { value: string; label: string }[];
}
