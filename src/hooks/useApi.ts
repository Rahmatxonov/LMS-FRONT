import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  branchService,
  courseService,
  groupService,
  lessonDayService,
  staffService,
  studentService,
  attendanceService,
  libraryService,
  newsService,
  salaryService,
  notificationService,
  rescheduleService,
  teacherHomeworkService,
  teacherSubmissionService,
  teacherExamService,
  teacherVideoService,
  studentExamResultService
} from '@/services';

// Helper to map numeric id to string
const mapId = <T extends { id: number }>(item: T) => ({
  ...item,
  id: String(item.id),
});

const mapIds = <T extends { id: number }>(items: T[]) => items.map(mapId);

const toTimeInputValue = (value?: string | null) => value ? value.slice(0, 5) : '';

// --- Branches ---
export function useBranches(enabled = true) {
  return useQuery({
    queryKey: ['branches'],
    queryFn: async () => {
      const data = await branchService.list();
      return mapIds(data);
    },
    enabled,
  });
}

export function useCreateBranch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: branchService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['branches'] });
      toast.success("Filial muvaffaqiyatli yaratildi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Filial yaratishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useUpdateBranch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => 
      branchService.patch(Number(id), payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['branches'] });
      toast.success("Filial muvaffaqiyatli yangilandi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Filialni yangilashda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useDeleteBranch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => branchService.remove(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['branches'] });
      toast.success("Filial muvaffaqiyatli o'chirildi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Filialni o'chirishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

// --- Courses ---
export function useCourses() {
  return useQuery({
    queryKey: ['courses'],
    queryFn: async () => {
      const data = await courseService.list();
      return mapIds(data).map(c => ({
        ...c,
        duration: c.duration_month,
        syllabus: c.syllabus_file,
      }));
    },
  });
}

export function useCreateCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) => {
      const formatted = {
        name: payload.name,
        duration_month: Number(payload.duration),
        price: String(payload.price),
        syllabus_file: payload.syllabus_file || null,
      };
      return courseService.create(formatted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast.success("Kurs muvaffaqiyatli yaratildi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Kurs yaratishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useUpdateCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => {
      const formatted: any = {
        name: payload.name,
        duration_month: Number(payload.duration),
        price: String(payload.price),
      };
      if (payload.syllabus_file instanceof File) {
        formatted.syllabus_file = payload.syllabus_file;
      }
      return courseService.patch(Number(id), formatted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast.success("Kurs muvaffaqiyatli yangilandi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Kursni yangilashda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useDeleteCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => courseService.remove(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast.success("Kurs muvaffaqiyatli o'chirildi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Kursni o'chirishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

// --- Staff ---
export function useStaff(params?: Record<string, unknown>, enabled = true) {
  return useQuery({
    queryKey: ['staff', params],
    queryFn: async () => {
      const data = await staffService.list(params);
      return mapIds(data).map(s => ({
        ...s,
        userId: String(s.user),
        firstName: s.first_name || '',
        lastName: s.last_name || '',
        email: s.email || '',
        branchId: s.branches && s.branches.length > 0 ? String(s.branches[0]) : '',
        role: s.role === 1 ? 'superadmin' : s.role === 2 ? 'admin' : s.role === 3 ? 'accountant' : 'teacher',
        phone: s.phone || '',
        salary_type: s.salary_type || 'percent',
        salary_percentage: s.salary_percentage || 0,
        fixed_salary: s.fixed_salary || 0,
        courseId: s.course ? String(s.course) : '',
        subject: s.course_name || '',
      }));
    },
    enabled,
  });
}

export function useCreateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) => {
      const roleMap: Record<string, number> = { superadmin: 1, admin: 2, accountant: 3, teacher: 4 };
      const formatted = {
        first_name: payload.firstName,
        last_name: payload.lastName,
        email: payload.email,
        phone: payload.phone || '',
        password: payload.password || 'staff123',
        role: roleMap[payload.role] || 4,
        branches: [Number(payload.branchId)],
        course: payload.role === 'teacher' ? Number(payload.courseId) : null,
        salary_type: payload.role === 'teacher' ? 'percent' : 'fixed',
        salary_percentage: payload.salary_percentage ? Number(payload.salary_percentage) : 0,
        fixed_salary: payload.fixed_salary ? Number(payload.fixed_salary) : 0.00
      };
      return staffService.create(formatted as any);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      toast.success("Xodim muvaffaqiyatli yaratildi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Xodim yaratishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useUpdateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => {
      const roleMap: Record<string, number> = { superadmin: 1, admin: 2, accountant: 3, teacher: 4 };
      const formatted = {
        first_name: payload.firstName,
        last_name: payload.lastName,
        email: payload.email,
        phone: payload.phone || '',
        role: roleMap[payload.role] || 4,
        branches: [Number(payload.branchId)],
        course: payload.role === 'teacher' ? Number(payload.courseId) : null,
        salary_type: payload.role === 'teacher' ? 'percent' : 'fixed',
        salary_percentage: payload.salary_percentage ? Number(payload.salary_percentage) : 0,
        fixed_salary: payload.fixed_salary ? Number(payload.fixed_salary) : 0.00
      };
      return staffService.patch(Number(id), formatted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      toast.success("Xodim muvaffaqiyatli yangilandi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Xodimni tahrirlashda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useDeleteStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => staffService.remove(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      toast.success("Xodim muvaffaqiyatli o'chirildi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Xodimni o'chirishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

// --- Groups ---
export function useGroups(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ['groups', params],
    queryFn: async () => {
      const data = await groupService.list(params);
      return mapIds(data).map(g => ({
        ...g,
        branchId: String(g.branch),
        courseId: String(g.course),
        teacherId: String(g.teacher),
        start_time: toTimeInputValue(g.start_time),
        end_time: toTimeInputValue(g.end_time),
        lessonDayIds: g.lesson_days.map(String),
        lessonDayDetails: g.lesson_day_details || [],
        courseName: g.course_name || '',
        teacherName: g.teacher_name || '',
        studentCount: g.students_count || 0,
      }));
    },
  });
}

export function useLessonDays() {
  return useQuery({
    queryKey: ['lesson-days'],
    queryFn: async () => {
      const data = await lessonDayService.list();
      return mapIds(data);
    },
  });
}

export function useCreateGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) => {
      const formatted = {
        name: payload.name,
        branch: Number(payload.branchId),
        course: Number(payload.courseId),
        teacher: Number(payload.teacherId),
        start_time: payload.start_time || null,
        end_time: payload.end_time || null,
        lesson_days: (payload.lessonDayIds || []).map(Number),
      };
      return groupService.create(formatted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      toast.success("Guruh muvaffaqiyatli yaratildi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Guruh yaratishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useUpdateGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => {
      const formatted = {
        name: payload.name,
        branch: Number(payload.branchId),
        course: Number(payload.courseId),
        teacher: Number(payload.teacherId),
        start_time: payload.start_time || null,
        end_time: payload.end_time || null,
        lesson_days: (payload.lessonDayIds || []).map(Number),
      };
      return groupService.patch(Number(id), formatted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      toast.success("Guruh muvaffaqiyatli yangilandi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Guruhni tahrirlashda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useDeleteGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => groupService.remove(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      toast.success("Guruh muvaffaqiyatli o'chirildi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Guruhni o'chirishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

// --- Students ---
export function useStudents(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ['students', params],
    queryFn: async () => {
      const data = await studentService.list(params);
      return mapIds(data).map(s => ({
        ...s,
        firstName: s.first_name || '',
        lastName: s.last_name || '',
        middleName: s.middle_name || '',
        groupId: String(s.group),
        paymentStatus: Number(s.debt || 0) <= 0 ? 'paid' : 'unpaid',
        phone: s.phone || '',
        email: s.email || '',
        pnfl: s.pnfl || '',
        totalPaid: Number(s.total_paid || 0),
        debt: Number(s.debt || 0),
      }));
    },
  });
}

export function useCreateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) => {
      const formatted = {
        first_name: payload.firstName,
        last_name: payload.lastName,
        email: payload.email,
        pnfl: payload.pnfl,
        phone: payload.phone,
        group: Number(payload.groupId),
      };
      return studentService.create(formatted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success("O'quvchi muvaffaqiyatli qo'shildi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "O'quvchi qo'shishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useUpdateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => {
      const formatted = {
        first_name: payload.firstName,
        last_name: payload.lastName,
        email: payload.email,
        pnfl: payload.pnfl,
        phone: payload.phone,
        group: Number(payload.groupId),
        payment_status: payload.paymentStatus === 'paid',
      };
      return studentService.patch(Number(id), formatted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success("O'quvchi ma'lumotlari yangilandi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "O'quvchi tahrirlashda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useDeleteStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => studentService.remove(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success("O'quvchi muvaffaqiyatli o'chirildi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "O'quvchi o'chirishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

// --- Payments ---
export function useStudentPayments(studentId: string) {
  return useQuery({
    queryKey: ['student-payments', studentId],
    queryFn: async () => {
      if (!studentId) return [];
      const data = await studentService.getPayments(Number(studentId));
      return mapIds(data);
    },
    enabled: !!studentId,
  });
}

export function useMakePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ studentId, payload }: { studentId: string; payload: any }) => 
      studentService.makePayment(Number(studentId), payload),
    onSuccess: (_, { studentId }) => {
      queryClient.invalidateQueries({ queryKey: ['student-payments', studentId] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success("To'lov muvaffaqiyatli amalga oshirildi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "To'lovni amalga oshirishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

// --- Attendances ---
export function useAttendances(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ['attendances', params],
    queryFn: async () => {
      const data = await attendanceService.list(params);
      return mapIds(data).map((att: any) => ({
        ...att,
        studentId: String(att.student),
        groupId: String(att.group),
        // Support both old is_present and new status field
        status: att.status ?? (att.is_present ? 'present' : 'absent'),
        excuseReason: att.excuse_reason || null,
      }));
    },
  });
}

export function useCreateAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) => {
      const formatted: any = {
        student: Number(payload.studentId),
        group: Number(payload.groupId),
        date: payload.date,
        status: payload.status || 'absent',
      };
      if (payload.status === 'excused' && payload.excuseReason) {
        formatted.excuse_reason = payload.excuseReason;
      }
      return attendanceService.create(formatted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendances'] });
    },
    onError: (err: any) => {
      const msg = err.response?.data?.detail || err.response?.data?.excuse_reason?.[0] || err.response?.data?.error || "Yo'qlama qilishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useUpdateAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => {
      const formatted: any = {
        student: Number(payload.studentId),
        group: Number(payload.groupId),
        date: payload.date,
        status: payload.status || 'absent',
      };
      if (payload.status === 'excused' && payload.excuseReason) {
        formatted.excuse_reason = payload.excuseReason;
      } else {
        formatted.excuse_reason = null;
      }
      return attendanceService.patch(Number(id), formatted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendances'] });
    },
    onError: (err: any) => {
      const msg = err.response?.data?.detail || err.response?.data?.excuse_reason?.[0] || err.response?.data?.error || "Yo'qlamani yangilashda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useDeleteAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => attendanceService.remove(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendances'] });
    },
    onError: (err: any) => {
      const msg = err.response?.data?.detail || err.response?.data?.error || "O'chirishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

// --- Auth Utilities ---
import { authService } from '@/services/authService';

export function useAdminResetPassword() {
  return useMutation({
    mutationFn: (payload: { user_id: number; new_password: string }) => authService.adminResetPassword(payload),
    onSuccess: () => {
      toast.success("Parol muvaffaqiyatli tiklandi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Parolni tiklashda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

// --- News ---
export function useNews() {
  return useQuery({
    queryKey: ['news'],
    queryFn: async () => {
      const data = await newsService.list();
      return mapIds(data).map(n => ({
        ...n,
        title: { uz: n.title, ru: n.title, en: n.title },
        content: { uz: n.description, ru: n.description, en: n.description },
        imageUrl: n.image || '',
        publishedAt: n.created_at || new Date().toISOString(),
      }));
    },
  });
}

export function useCreateNews() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) => {
      const formatted = {
        title: typeof payload.title === 'object' ? payload.title.uz : payload.title,
        description: typeof payload.content === 'object' ? payload.content.uz : (payload.description || payload.content),
        image: payload.image || null,
      };
      return newsService.create(formatted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['news'] });
      toast.success("Yangilik muvaffaqiyatli chop etildi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Yangilik yaratishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useUpdateNews() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => {
      const formatted: any = {
        title: typeof payload.title === 'object' ? payload.title.uz : payload.title,
        description: typeof payload.content === 'object' ? payload.content.uz : (payload.description || payload.content),
      };
      if (payload.image instanceof File) {
        formatted.image = payload.image;
      }
      return newsService.patch(Number(id), formatted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['news'] });
      toast.success("Yangilik muvaffaqiyatli yangilandi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Yangilik tahrirlashda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useDeleteNews() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => newsService.remove(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['news'] });
      toast.success("Yangilik muvaffaqiyatli o'chirildi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Yangilikni o'chirishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

// --- Library ---
export function useLibrary() {
  return useQuery({
    queryKey: ['library'],
    queryFn: async () => {
      const data = await libraryService.list();
      return mapIds(data).map(item => ({
        ...item,
        title: { uz: item.title, ru: item.title, en: item.title },
        description: { uz: item.course_name || '', ru: item.course_name || '', en: item.course_name || '' },
        fileUrl: item.pdf_file || '',
      }));
    },
  });
}

export function useCreateLibrary() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) => {
      const formatted = {
        title: typeof payload.title === 'object' ? payload.title.uz : payload.title,
        course: Number(payload.courseId || payload.course),
        pdf_file: payload.file || null,
      };
      return libraryService.create(formatted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
      toast.success("Kitob muvaffaqiyatli qo'shildi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Kutubxonaga qo'shishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useUpdateLibrary() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => {
      const formatted: any = {
        title: typeof payload.title === 'object' ? payload.title.uz : payload.title,
        course: Number(payload.courseId || payload.course),
      };
      if (payload.file instanceof File) {
        formatted.pdf_file = payload.file;
      }
      return libraryService.patch(Number(id), formatted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
      toast.success("Kitob muvaffaqiyatli yangilandi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Kitobni yangilashda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useDeleteLibrary() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => libraryService.remove(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
      toast.success("Kitob muvaffaqiyatli o'chirildi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Kitobni o'chirishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

// --- Salaries ---
export function useSalaries(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ['salaries', params],
    queryFn: async () => {
      const data = await salaryService.list(params);
      return mapIds(data).map(sal => ({
        ...sal,
        teacherId: String(sal.staff_member),
        totalAmount: Number(sal.calculated_salary),
        month: `${sal.year}-${String(sal.month).padStart(2, '0')}`,
      }));
    },
  });
}

export function useCalculateSalary() {
  return useMutation({
    mutationFn: salaryService.calculate,
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Oylikni hisoblashda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useSaveSalaryReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: salaryService.saveReport,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salaries'] });
      toast.success("Oylik hisoboti muvaffaqiyatli tasdiqlandi va saqlandi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Oylik hisobotini saqlashda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function usePaySalary() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => salaryService.pay(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salaries'] });
      toast.success("Maosh berilganligi muvaffaqiyatli tasdiqlandi");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Maoshni tasdiqlashda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

// --- Notifications ---
export function useNotifications(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ['notifications', params],
    queryFn: async () => {
      const data = await notificationService.list(params);
      return mapIds(data);
    },
  });
}

// --- Reschedules ---
export function useReschedules() {
  return useQuery({
    queryKey: ['reschedules'],
    queryFn: async () => {
      const data = await rescheduleService.list();
      return mapIds(data).map(r => ({
        ...r,
        groupId: String(r.group),
        groupName: r.group_name || 'Guruh',
        teacherName: r.teacher_name || 'Ustoz',
        date: r.original_date,
        rescheduledTo: r.new_date || '',
        hours: 2,
        status: r.status === 'missed' ? 'cancelled' : r.status === 'moved' ? 'rescheduled' : 'completed',
      }));
    },
  });
}

export function useCreateReschedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) => {
      const formatted = {
        group: Number(payload.groupId),
        original_date: payload.date,
        new_date: payload.rescheduledTo || undefined,
        reason: payload.reason,
        status: payload.status === 'cancelled' ? 'missed' : payload.status === 'rescheduled' ? 'moved' : 'done' as const,
      };
      return rescheduleService.create(formatted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reschedules'] });
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Dars qoldirishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useUpdateReschedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => {
      const formatted = {
        group: Number(payload.groupId),
        original_date: payload.date,
        new_date: payload.rescheduledTo || undefined,
        reason: payload.reason,
        status: payload.status === 'completed' ? 'done' : payload.status === 'rescheduled' ? 'moved' : 'missed' as const,
      };
      return rescheduleService.patch(Number(id), formatted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reschedules'] });
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Tahrirlashda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

export function useDeleteReschedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => rescheduleService.remove(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reschedules'] });
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.response?.data?.detail || "O'chirishda xatolik yuz berdi";
      toast.error(msg);
    }
  });
}

// --- Teacher homework / submissions ---
export function useTeacherHomeworks(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ['teacher-homeworks', params],
    queryFn: async () => {
      const data = await teacherHomeworkService.list(params);
      return mapIds(data).map(item => ({
        ...item,
        groupId: String(item.group),
        dueDate: item.deadline,
        fileUrl: item.file || '',
      }));
    },
  });
}

export function useCreateTeacherHomework() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: teacherHomeworkService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-homeworks'] });
      toast.success("Uy ishi muvaffaqiyatli yaratildi");
    },
    onError: (err: any) => toast.error(err.response?.data?.detail || "Uy ishi yaratishda xatolik yuz berdi"),
  });
}

export function useUpdateTeacherHomework() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => teacherHomeworkService.patch(Number(id), payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-homeworks'] });
      toast.success("Uy ishi yangilandi");
    },
    onError: (err: any) => toast.error(err.response?.data?.detail || "Uy ishi tahrirlashda xatolik yuz berdi"),
  });
}

export function useDeleteTeacherHomework() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => teacherHomeworkService.remove(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-homeworks'] });
      toast.success("Uy ishi o'chirildi");
    },
    onError: (err: any) => toast.error(err.response?.data?.detail || "Uy ishini o'chirishda xatolik yuz berdi"),
  });
}

export function useTeacherSubmissions(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ['teacher-submissions', params],
    queryFn: async () => {
      const data = await teacherSubmissionService.list(params);
      return mapIds(data).map(item => ({
        ...item,
        homeworkId: String(item.homework),
        studentId: String(item.student),
        studentName: (item as any).student_name || (item as any).student_full_name || `#${item.student}`,
        fileUrl: item.file || '',
        fileName: item.file ? String(item.file).split('/').pop() : 'Fayl',
        submittedAt: item.submitted_at,
        grade: item.score ?? undefined,
        feedback: item.teacher_comment || '',
      }));
    },
  });
}

export function useGradeTeacherSubmission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, score, teacher_comment }: { id: string; score: number; teacher_comment?: string }) =>
      teacherSubmissionService.patch(Number(id), { score, teacher_comment }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-submissions'] });
      toast.success("Baho saqlandi");
    },
    onError: (err: any) => toast.error(err.response?.data?.detail || "Bahoni saqlashda xatolik yuz berdi"),
  });
}

// --- Teacher exams / results ---
export function useTeacherExams(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ['teacher-exams', params],
    queryFn: async () => {
      const data = await teacherExamService.list(params);
      return mapIds(data).map(item => ({
        ...item,
        groupId: String(item.group),
        deadline: item.deadline,
        maxScore: item.max_score,
        fileUrl: item.file || '',
      }));
    },
  });
}

export function useCreateTeacherExam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: teacherExamService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-exams'] });
      toast.success("Imtihon yaratildi");
    },
    onError: (err: any) => toast.error(err.response?.data?.detail || "Imtihon yaratishda xatolik yuz berdi"),
  });
}

export function useUpdateTeacherExam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => teacherExamService.patch(Number(id), payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-exams'] });
      toast.success("Imtihon yangilandi");
    },
    onError: (err: any) => toast.error(err.response?.data?.detail || "Imtihon tahrirlashda xatolik yuz berdi"),
  });
}

export function useDeleteTeacherExam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => teacherExamService.remove(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-exams'] });
      toast.success("Imtihon o'chirildi");
    },
    onError: (err: any) => toast.error(err.response?.data?.detail || "Imtihonni o'chirishda xatolik yuz berdi"),
  });
}

export function useExamResults(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ['exam-results', params],
    queryFn: async () => {
      const data = await studentExamResultService.list(params);
      return mapIds(data).map(item => ({
        ...item,
        examId: String(item.exam),
        studentId: String(item.student),
        studentName: (item as any).student_name || (item as any).student_full_name || `#${item.student}`,
        fileUrl: item.file || '',
        fileName: item.file ? String(item.file).split('/').pop() : 'Fayl',
        submittedAt: item.submitted_at,
        grade: item.score ?? undefined,
        feedback: item.teacher_comment || '',
      }));
    },
  });
}

export function useGradeExamResult() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, score, teacher_comment }: { id: string; score: number; teacher_comment?: string }) =>
      studentExamResultService.patch(Number(id), { score, teacher_comment } as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exam-results'] });
      toast.success("Imtihon bahosi saqlandi");
    },
    onError: (err: any) => toast.error(err.response?.data?.detail || "Imtihon bahosini saqlashda xatolik yuz berdi"),
  });
}

// --- Teacher videos ---
export function useTeacherVideos(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ['teacher-videos', params],
    queryFn: async () => {
      const data = await teacherVideoService.list(params);
      return mapIds(data).map(item => ({
        ...item,
        groupId: String(item.group),
        videoUrl: item.video_url || item.video_file || '',
      }));
    },
  });
}

export function useCreateTeacherVideo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: teacherVideoService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-videos'] });
      toast.success("Video dars yuklandi");
    },
    onError: (err: any) => toast.error(err.response?.data?.detail || "Video dars yuklashda xatolik yuz berdi"),
  });
}

export function useUpdateTeacherVideo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => teacherVideoService.patch(Number(id), payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-videos'] });
      toast.success("Video dars yangilandi");
    },
    onError: (err: any) => toast.error(err.response?.data?.detail || "Video dars tahrirlashda xatolik yuz berdi"),
  });
}

export function useDeleteTeacherVideo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => teacherVideoService.remove(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-videos'] });
      toast.success("Video dars o'chirildi");
    },
    onError: (err: any) => toast.error(err.response?.data?.detail || "Video darsni o'chirishda xatolik yuz berdi"),
  });
}
