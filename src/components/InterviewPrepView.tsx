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
    );

    setTimerRunning(false);
    setElapsedSeconds(0);
    setAnswerText('');
    setReflectionNotes('');
    setStatusMessage('Practice session saved to your Interview History.');
  };

  const handleCreateCustomQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPrompt.trim()) return;
    const newQ: InterviewQuestion = {
      id: `custom_${Date.now()}`,
      category: customCategory,
      roleTrack: customTrack.trim() || 'Custom Prompt',
      difficulty: 'Intermediate',
      prompt: customPrompt.trim(),
      guidance: customGuidance.trim() || 'Structure your answer with context, action, and measurable outcome.',
      keySignals: ['Clear framing', 'Specific evidence'],
      isCustom: true,
    };
    onUpdateWorkspace(
      (prev) => ({
        ...prev,
        customQuestions: [newQ, ...prev.customQuestions],
      }),
      `Added custom ${customCategory} interview question`
    );
    setSelectedQuestionId(newQ.id);
    setCustomPrompt('');
    setCustomGuidance('');
    setShowCustomForm(false);
  };

  const remaining = targetSeconds > 0 ? targetSeconds - elapsedSeconds : elapsedSeconds;
  const isOvertime = targetSeconds > 0 && elapsedSeconds > targetSeconds;
  const wordCount = answerText.trim() ? answerText.trim().split(/\s+/).length : 0;

  // Progress averages (across active history filter)
  const filteredSessions = useMemo(() => {
    if (historyCategoryFilter === 'all') return workspace.interviewSessions;
    return workspace.interviewSessions.filter((s) => s.category === historyCategoryFilter);
  }, [workspace.interviewSessions, historyCategoryFilter]);

  const sessionCount = workspace.interviewSessions.length;
  const filteredSessionCount = filteredSessions.length;
  const avgDimensions = useMemo(() => {
    if (filteredSessionCount === 0) return { clarity: 0, structure: 0, depth: 0, relevance: 0, overall: 0 };
    const sums = filteredSessions.reduce(
      (acc, s) => ({
        clarity: acc.clarity + s.rubric.clarity,
        structure: acc.structure + s.rubric.structure,
        depth: acc.depth + s.rubric.depth,
        relevance: acc.relevance + s.rubric.relevance,
      }),
      { clarity: 0, structure: 0, depth: 0, relevance: 0 }
    );
    const clarity = sums.clarity / filteredSessionCount;
    const structure = sums.structure / filteredSessionCount;
    const depth = sums.depth / filteredSessionCount;
    const relevance = sums.relevance / filteredSessionCount;
    return {
      clarity,
      structure,
      depth,
      relevance,
      overall: (clarity + structure + depth + relevance) / 4,
    };
  }, [filteredSessions, filteredSessionCount]);

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <section className="bg-white border border-[#E5DDD0] rounded-xl p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#F3EDE2] rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setSubView('practice')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              subView === 'practice' ? 'bg-white text-[#1F181A] shadow-sm' : 'text-[#5B4E51]'
            }`}
          >
            Practice Studio
          </button>
          <button
            type="button"
            onClick={() => setSubView('history')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer tabular-nums ${
              subView === 'history' ? 'bg-white text-[#1F181A] shadow-sm' : 'text-[#5B4E51]'
            }`}
          >
            History &amp; Progress ({sessionCount})
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowCustomForm(!showCustomForm)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#6B1D2F] bg-[#FAF7F2] border border-[#B6914D] rounded-lg cursor-pointer w-fit"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Custom Question
        </button>
      </section>

      {showCustomForm && (
        <form
          onSubmit={handleCreateCustomQuestion}
          className="bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-3"
        >
          <h3 className="font-editorial text-lg font-semibold">Add Custom Interview Question</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value as InterviewCategory)}
              className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
