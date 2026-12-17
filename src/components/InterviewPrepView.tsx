import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { BUILTIN_INTERVIEW_QUESTIONS } from '../lib/interviewBank';
import {
  InterviewCategory,
  InterviewQuestion,
  InterviewRubric,
  InterviewSession,
  UserWorkspaceData,
} from '../types/career';

interface InterviewPrepViewProps {
  workspace: UserWorkspaceData;
  onUpdateWorkspace: (updater: (prev: UserWorkspaceData) => UserWorkspaceData, logAction?: string) => void;
}

function formatClock(seconds: number): string {
  const mins = Math.floor(Math.max(0, seconds) / 60);
  const secs = Math.max(0, seconds) % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const InterviewPrepView: React.FC<InterviewPrepViewProps> = ({
  workspace,
  onUpdateWorkspace,
}) => {
  const [subView, setSubView] = useState<'practice' | 'history'>('practice');
  const [categoryFilter, setCategoryFilter] = useState<'all' | InterviewCategory>('all');
  const [historyCategoryFilter, setHistoryCategoryFilter] = useState<'all' | InterviewCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const allQuestions = useMemo(
    () => [...workspace.customQuestions, ...BUILTIN_INTERVIEW_QUESTIONS],
    [workspace.customQuestions]
  );

  const filteredQuestions = useMemo(() => {
    return allQuestions.filter((q) => {
      if (categoryFilter !== 'all' && q.category !== categoryFilter) return false;
      if (
        searchQuery.trim() &&
        !`${q.prompt} ${q.roleTrack}`.toLowerCase().includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [allQuestions, categoryFilter, searchQuery]);

  const [selectedQuestionId, setSelectedQuestionId] = useState<string>(allQuestions[0]?.id || 'tech-1');
  const activeQuestion =
    allQuestions.find((q) => q.id === selectedQuestionId) || filteredQuestions[0] || allQuestions[0];

  // Timer & Practice state
  const [targetSeconds, setTargetSeconds] = useState<number>(180);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [answerText, setAnswerText] = useState<string>('');
  const [reflectionNotes, setReflectionNotes] = useState<string>('');
  const [rubric, setRubric] = useState<InterviewRubric>({
    clarity: 4,
    structure: 4,
    depth: 4,
    relevance: 4,
  });
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Custom question creator
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customCategory, setCustomCategory] = useState<InterviewCategory>('technical');
  const [customTrack, setCustomTrack] = useState('Role Specific');
  const [customPrompt, setCustomPrompt] = useState('');
  const [customGuidance, setCustomGuidance] = useState('');

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const selectQuestion = (q: InterviewQuestion) => {
    setSelectedQuestionId(q.id);
    setTimerRunning(false);
    setElapsedSeconds(0);
    setStatusMessage('');
  };

  const handleSaveSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuestion) return;
    if (!answerText.trim()) {
      setStatusMessage('Please write your response in the workspace before saving.');
      return;
    }

    const session: InterviewSession = {
      id: `int_${Date.now()}`,
      questionId: activeQuestion.id,
      questionPrompt: activeQuestion.prompt,
      category: activeQuestion.category,
      answerText: answerText.trim(),
      durationSeconds: elapsedSeconds,
      targetSeconds,
      rubric: { ...rubric },
      reflectionNotes: reflectionNotes.trim(),
      createdAt: new Date().toISOString(),
    };

    const total = rubric.clarity + rubric.structure + rubric.depth + rubric.relevance;
    onUpdateWorkspace(
      (prev) => ({
        ...prev,
        interviewSessions: [session, ...prev.interviewSessions],
      }),
      `Logged ${activeQuestion.category} interview practice (${total}/20 rubric)`
