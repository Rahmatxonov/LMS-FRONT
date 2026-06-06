import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GroupRow } from './groupStore';

export type GameMode = 'quiz_blitz' | 'true_false';
export type SessionStatus = 'waiting' | 'active' | 'finished';
export type TopicQuestionType = 'multiple_choice' | 'true_false';

export interface GameTopic {
  id: string;
  name: string;
}

export interface TopicQuestion {
  id: string;
  topicId: string;
  text: string;
  imageUrl: string;
  options: [string, string, string, string];
  correctAnswer: number;
  timeLimitSec?: number;
  questionType: TopicQuestionType;
}

export interface ArenaPlayer {
  studentId: string;
  studentName: string;
  score: number;
  answeredQuestionIds: string[];
}

export interface ArenaSession {
  id: string;
  mode: GameMode;
  topicId: string;
  topicName: string;
  groupId: string;
  groupName: string;
  teacherId: string;
  teacherName: string;
  status: SessionStatus;
  currentQuestionIndex: number;
  questionStartedAt: string | null;
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  players: ArenaPlayer[];
}

interface GameArenaState {
  topics: GameTopic[];
  questions: TopicQuestion[];
  sessions: ArenaSession[];
  createTopic: (name: string) => void;
  updateTopic: (id: string, name: string) => void;
  deleteTopic: (id: string) => void;
  addQuestion: (question: Omit<TopicQuestion, 'id'>) => void;
  updateQuestion: (id: string, question: Omit<TopicQuestion, 'id'>) => void;
  deleteQuestion: (id: string) => void;
  getTopicQuestions: (topicId: string) => TopicQuestion[];
  getTopicQuestionsByMode: (topicId: string, mode: GameMode) => TopicQuestion[];
  createSession: (payload: {
    mode: GameMode;
    topicId: string;
    group: GroupRow;
    teacherId: string;
    teacherName: string;
  }) => string;
  startSession: (sessionId: string) => void;
  finishSession: (sessionId: string) => void;
  nextQuestion: (sessionId: string) => void;
  joinSession: (sessionId: string, studentId: string, studentName: string) => void;
  answerQuestion: (sessionId: string, studentId: string, questionId: string, answerIndex: number) => void;
}

export const useGameArenaStore = create<GameArenaState>()(
  persist(
    (set, get) => ({
      topics: [
        { id: 'topic-math', name: 'Matematika' },
        { id: 'topic-english', name: 'English' },
      ],
      questions: [
        {
          id: 'q-1',
          topicId: 'topic-math',
          text: '2 + 3 nechaga teng?',
          imageUrl: '',
          options: ['4', '5', '6', '7'],
          correctAnswer: 1,
          timeLimitSec: 20,
          questionType: 'multiple_choice',
        },
        {
          id: 'q-2',
          topicId: 'topic-english',
          text: '"He ___ to school."',
          imageUrl: '',
          options: ['go', 'goes', 'going', 'gone'],
          correctAnswer: 1,
          timeLimitSec: 20,
          questionType: 'multiple_choice',
        },
      ],
      sessions: [],
      getTopicQuestionsByMode: (topicId, mode) => {
        const topicQuestions = get().questions.filter(q => q.topicId === topicId);
        if (mode === 'true_false') {
          return topicQuestions.filter(q => (q.questionType ?? 'multiple_choice') === 'true_false');
        }
        return topicQuestions.filter(q => (q.questionType ?? 'multiple_choice') !== 'true_false');
      },
      createTopic: name => set(state => ({ topics: [...state.topics, { id: `topic-${Date.now()}`, name: name.trim() }] })),
      updateTopic: (id, name) => set(state => ({ topics: state.topics.map(t => t.id === id ? { ...t, name: name.trim() } : t) })),
      deleteTopic: id => set(state => ({
        topics: state.topics.filter(t => t.id !== id),
        questions: state.questions.filter(q => q.topicId !== id),
      })),
      addQuestion: question => set(state => ({ questions: [...state.questions, { ...question, id: `question-${Date.now()}` }] })),
      updateQuestion: (id, question) =>
        set(state => ({ questions: state.questions.map(q => q.id === id ? { ...question, id } : q) })),
      deleteQuestion: id => set(state => ({ questions: state.questions.filter(q => q.id !== id) })),
      getTopicQuestions: topicId => get().questions.filter(q => q.topicId === topicId),
      createSession: payload => {
        const topic = get().topics.find(t => t.id === payload.topicId);
        if (!topic) return '';
        const topicQuestions = get().getTopicQuestionsByMode(payload.topicId, payload.mode);
        if (topicQuestions.length === 0) return '';
        const newId = `session-${Date.now()}`;
        set(state => ({
          sessions: [
            {
              id: newId,
              mode: payload.mode,
              topicId: payload.topicId,
              topicName: topic.name,
              groupId: payload.group.id,
              groupName: payload.group.name,
              teacherId: payload.teacherId,
              teacherName: payload.teacherName,
              status: 'waiting',
              currentQuestionIndex: 0,
              questionStartedAt: null,
              createdAt: new Date().toISOString(),
              startedAt: null,
              finishedAt: null,
              players: [],
            },
            ...state.sessions,
          ],
        }));
        return newId;
      },
      startSession: sessionId =>
        set(state => ({
          sessions: state.sessions.map(session =>
            session.id === sessionId
              ? {
                  ...session,
                  status: 'active',
                  startedAt: new Date().toISOString(),
                  questionStartedAt: new Date().toISOString(),
                  currentQuestionIndex: 0,
                }
              : session,
          ),
        })),
      finishSession: sessionId =>
        set(state => ({
          sessions: state.sessions.map(session =>
            session.id === sessionId
              ? { ...session, status: 'finished', finishedAt: new Date().toISOString() }
              : session,
          ),
        })),
      nextQuestion: sessionId => {
        const { sessions, getTopicQuestionsByMode } = get();
        const session = sessions.find(x => x.id === sessionId);
        if (!session) return;
        const topicQuestions = getTopicQuestionsByMode(session.topicId, session.mode);
        const maxIndex = topicQuestions.length - 1;
        if (session.currentQuestionIndex >= maxIndex) {
          get().finishSession(sessionId);
          return;
        }
        set(state => ({
          sessions: state.sessions.map(item =>
            item.id === sessionId
              ? {
                  ...item,
                  currentQuestionIndex: item.currentQuestionIndex + 1,
                  questionStartedAt: new Date().toISOString(),
                }
              : item,
          ),
        }));
      },
      joinSession: (sessionId, studentId, studentName) =>
        set(state => ({
          sessions: state.sessions.map(session => {
            if (session.id !== sessionId) return session;
            if (session.players.some(player => player.studentId === studentId)) return session;
            return {
              ...session,
              players: [
                ...session.players,
                { studentId, studentName, score: 0, answeredQuestionIds: [] },
              ],
            };
          }),
        })),
      answerQuestion: (sessionId, studentId, questionId, answerIndex) =>
        set(state => {
          const session = state.sessions.find(x => x.id === sessionId);
          if (!session || session.status !== 'active') return state;
          const topicQuestions = state.questions.filter(
            q =>
              q.topicId === session.topicId &&
              ((q.questionType ?? 'multiple_choice') === (session.mode === 'true_false' ? 'true_false' : 'multiple_choice')),
          );
          const question = topicQuestions[session.currentQuestionIndex];
          if (!question || question.id !== questionId) return state;
          return {
            sessions: state.sessions.map(item => {
              if (item.id !== sessionId) return item;
              return {
                ...item,
                players: item.players.map(player => {
                  if (player.studentId !== studentId) return player;
                  if (player.answeredQuestionIds.includes(questionId)) return player;
                  const base = answerIndex === question.correctAnswer ? 100 : 0;
                  return {
                    ...player,
                    score: player.score + base,
                    answeredQuestionIds: [...player.answeredQuestionIds, questionId],
                  };
                }),
              };
            }),
          };
        }),
    }),
    { name: 'lms_game_arena_v2' },
  ),
);
