import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface TeacherGroupLite {
  id: string;
  name: string;
}

export interface HomeworkSubmission {
  id: string;
  studentId: string;
  studentName: string;
  fileName: string;
  fileUrl: string;
  submittedAt: string;
  grade?: number;
  gradedAt?: string;
}

export interface HomeworkTask {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  createdAt: string;
  groupId: string;
  totalStudents: number;
  submissions: HomeworkSubmission[];
}

interface TeacherHomeworkState {
  groups: TeacherGroupLite[];
  tasks: HomeworkTask[];
  setSubmissionGrade: (taskId: string, submissionId: string, grade: number) => void;
}

const clampGrade = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

export const useTeacherHomeworkStore = create<TeacherHomeworkState>()(
  persist(
    set => ({
      groups: [
        { id: 'g1', name: 'Frontend-5' },
        { id: 'g2', name: 'Backend-3' },
      ],
      tasks: [
        {
          id: 'hw-1',
          title: 'React Hooks amaliyot',
          description: "useState va useEffect bo'yicha 5 ta vazifa bajaring",
          dueDate: '2026-04-20',
          createdAt: '2026-04-15',
          groupId: 'g1',
          totalStudents: 5,
          submissions: [
            {
              id: 'sub-1',
              studentId: 'st-1',
              studentName: 'Jasur Karimov',
              fileName: 'hooks-task.zip',
              fileUrl: 'https://example.com/files/hooks-task.zip',
              submittedAt: '2026-04-19T10:20:00.000Z',
              grade: 85,
              gradedAt: '2026-04-19T12:00:00.000Z',
            },
            {
              id: 'sub-2',
              studentId: 'st-2',
              studentName: 'Dilnoza Tosheva',
              fileName: 'homework1.zip',
              fileUrl: 'https://example.com/files/homework1.zip',
              submittedAt: '2026-04-20T08:35:00.000Z',
            },
            {
              id: 'sub-3',
              studentId: 'st-3',
              studentName: 'Bobur Aliyev',
              fileName: 'react-hooks.zip',
              fileUrl: 'https://example.com/files/react-hooks.zip',
              submittedAt: '2026-04-18T14:10:00.000Z',
              grade: 92,
              gradedAt: '2026-04-18T16:00:00.000Z',
            },
          ],
        },
        {
          id: 'hw-2',
          title: 'REST API yaratish',
          description: 'CRUD API yozing Express.js bilan',
          dueDate: '2026-05-04',
          createdAt: '2026-04-30',
          groupId: 'g2',
          totalStudents: 4,
          submissions: [
            {
              id: 'sub-4',
              studentId: 'st-6',
              studentName: 'Akbar Tursunov',
              fileName: 'api-project.zip',
              fileUrl: 'https://example.com/files/api-project.zip',
              submittedAt: '2026-05-02T09:20:00.000Z',
              grade: 78,
              gradedAt: '2026-05-02T11:00:00.000Z',
            },
            {
              id: 'sub-5',
              studentId: 'st-8',
              studentName: 'Sardor Yusupov',
              fileName: 'rest-api.zip',
              fileUrl: 'https://example.com/files/rest-api.zip',
              submittedAt: '2026-05-03T13:15:00.000Z',
              grade: 88,
              gradedAt: '2026-05-03T15:40:00.000Z',
            },
          ],
        },
      ],
      setSubmissionGrade: (taskId, submissionId, grade) =>
        set(state => ({
          tasks: state.tasks.map(task => {
            if (task.id !== taskId) return task;
            return {
              ...task,
              submissions: task.submissions.map(submission => {
                if (submission.id !== submissionId) return submission;
                return {
                  ...submission,
                  grade: clampGrade(grade),
                  gradedAt: new Date().toISOString(),
                };
              }),
            };
          }),
        })),
    }),
    { name: 'lms_teacher_homework_v1' },
  ),
);
