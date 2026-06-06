import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ExamSubmission {
  id: string;
  examId: string;
  studentId: string;
  studentName: string;
  fileName: string;
  fileUrl: string;
  submittedAt: string;
  grade?: number;
  gradedAt?: string;
  feedback?: string;
}

export interface Exam {
  id: string;
  groupId: string;
  title: string;
  description: string;
  imageUrl?: string;
  deadline: string; // ISO date
  maxScore: number;
  createdAt: string;
}

export interface ExamGroupLite {
  id: string;
  name: string;
  studentCount: number;
}

interface ExamState {
  groups: ExamGroupLite[];
  exams: Exam[];
  submissions: ExamSubmission[];
  addExam: (exam: Omit<Exam, 'id' | 'createdAt'>) => void;
  updateExam: (id: string, patch: Partial<Exam>) => void;
  removeExam: (id: string) => void;
  submitExam: (data: Omit<ExamSubmission, 'id' | 'submittedAt' | 'grade' | 'gradedAt'>) => void;
  gradeSubmission: (submissionId: string, grade: number, feedback?: string) => void;
}

const clamp = (n: number, max: number) => Math.max(0, Math.min(max, Math.round(n)));

export const useExamStore = create<ExamState>()(
  persist(
    (set) => ({
      groups: [
        { id: 'g1', name: 'Frontend-5', studentCount: 15 },
        { id: 'g2', name: 'Backend-3', studentCount: 12 },
        { id: 'g3', name: 'Mobile-2', studentCount: 10 },
      ],
      exams: [
        {
          id: 'ex-1',
          groupId: 'g1',
          title: 'React asoslari imtihoni',
          description: 'Komponentlar, props va state bo\'yicha amaliy imtihon',
          imageUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800',
          deadline: '2026-05-15',
          maxScore: 100,
          createdAt: '2026-05-01',
        },
        {
          id: 'ex-2',
          groupId: 'g2',
          title: 'Node.js & Express imtihoni',
          description: 'REST API qurish va MongoDB integratsiyasi',
          imageUrl: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800',
          deadline: '2026-05-20',
          maxScore: 100,
          createdAt: '2026-05-01',
        },
      ],
      submissions: [
        {
          id: 'sub-ex-1',
          examId: 'ex-1',
          studentId: '3',
          studentName: 'Jasur Karimov',
          fileName: 'react-exam.zip',
          fileUrl: '#',
          submittedAt: '2026-05-10T10:00:00.000Z',
          grade: 88,
          gradedAt: '2026-05-11T09:00:00.000Z',
          feedback: 'Yaxshi ish!',
        },
      ],
      addExam: (exam) =>
        set((state) => ({
          exams: [
            ...state.exams,
            { ...exam, id: 'ex-' + Date.now(), createdAt: new Date().toISOString() },
          ],
        })),
      updateExam: (id, patch) =>
        set((state) => ({
          exams: state.exams.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        })),
      removeExam: (id) =>
        set((state) => ({
          exams: state.exams.filter((e) => e.id !== id),
          submissions: state.submissions.filter((s) => s.examId !== id),
        })),
      submitExam: (data) =>
        set((state) => {
          // replace existing submission from same student for the same exam
          const filtered = state.submissions.filter(
            (s) => !(s.examId === data.examId && s.studentId === data.studentId),
          );
          return {
            submissions: [
              ...filtered,
              {
                ...data,
                id: 'sub-' + Date.now(),
                submittedAt: new Date().toISOString(),
              },
            ],
          };
        }),
      gradeSubmission: (submissionId, grade, feedback) =>
        set((state) => ({
          submissions: state.submissions.map((s) => {
            if (s.id !== submissionId) return s;
            const exam = state.exams.find((e) => e.id === s.examId);
            const max = exam?.maxScore ?? 100;
            return {
              ...s,
              grade: clamp(grade, max),
              feedback: feedback ?? s.feedback,
              gradedAt: new Date().toISOString(),
            };
          }),
        })),
    }),
    { name: 'lms_exams_v1' },
  ),
);
