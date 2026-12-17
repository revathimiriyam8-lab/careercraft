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
            >
              <option value="technical">Technical</option>
              <option value="behavioral">Behavioral</option>
              <option value="hr">HR &amp; Culture</option>
            </select>
            <input
              type="text"
              placeholder="Topic / Role Track"
              value={customTrack}
              onChange={(e) => setCustomTrack(e.target.value)}
              className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
            />
          </div>
          <input
            type="text"
            required
            placeholder="Interview question prompt..."
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
          />
          <input
            type="text"
            placeholder="Evaluation guidance or STAR cues (optional)"
            value={customGuidance}
            onChange={(e) => setCustomGuidance(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
          />
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              className="px-3 py-1.5 text-xs text-[#5B4E51] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
            >
              Save Question
            </button>
          </div>
        </form>
      )}

      {subView === 'practice' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Question Bank */}
          <aside className="xl:col-span-5 bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'technical', 'behavioral', 'hr'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1 text-xs font-medium rounded-md capitalize cursor-pointer ${
                      categoryFilter === cat
                        ? 'bg-[#6B1D2F] text-[#FAF7F2]'
                        : 'bg-[#FAF7F2] text-[#5B4E51] border border-[#E5DDD0]'
                    }`}
                  >
                    {cat === 'hr' ? 'HR' : cat}
                  </button>
                ))}
              </div>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search question bank..."
                className="w-full px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
              />
            </div>

            <div className="divide-y divide-[#E5DDD0] max-h-[600px] overflow-y-auto pr-1">
              {filteredQuestions.length === 0 ? (
                <div className="py-8 text-center space-y-3">
                  <p className="text-xs text-[#5B4E51]">
                    No interview prompts match your current search or category filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryFilter('all');
                      setSearchQuery('');
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-[#6B1D2F] bg-[#FAF7F2] border border-[#E5DDD0] hover:border-[#B6914D] rounded-lg cursor-pointer"
                  >
                    Clear Search &amp; Filters
                  </button>
                </div>
              ) : (
                filteredQuestions.map((q) => {
                  const selected = activeQuestion?.id === q.id;
                  return (
                    <div
                      key={q.id}
                      className={`flex items-start justify-between gap-2 py-3 px-3 rounded-lg transition-colors ${
                        selected ? 'bg-[#F3EDE2]' : 'hover:bg-[#FAF7F2]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => selectQuestion(q)}
                        className="flex-1 text-left cursor-pointer"
                      >
                        <div className="text-[11px] font-medium text-[#8A692E] uppercase tracking-wider">
                          {q.category} · {q.roleTrack} · {q.difficulty}
                          {q.isCustom ? ' · Custom' : ''}
                        </div>
                        <div className="text-sm font-medium text-[#1F181A] mt-1 leading-snug">
                          {q.prompt}
                        </div>
                      </button>
                      {q.isCustom && (
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateWorkspace(
                              (prev) => ({
                                ...prev,
                                customQuestions: prev.customQuestions.filter((x) => x.id !== q.id),
                              }),
                              'Deleted custom interview question'
                            );
                            if (selectedQuestionId === q.id) {
                              setSelectedQuestionId(BUILTIN_INTERVIEW_QUESTIONS[0]?.id || 'tech-1');
                            }
                          }}
                          aria-label="Delete custom question"
                          className="p-1 text-[#6B1D2F] hover:bg-white rounded cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </aside>

          {/* Right: Timed Practice & Rubric */}
          <div className="xl:col-span-7 space-y-5">
            {activeQuestion && (
              <form
                onSubmit={handleSaveSession}
                className="bg-white border border-[#E5DDD0] rounded-xl p-6 space-y-6"
              >
                {/* Prompt + Timer Bar */}
                <div className="space-y-4 border-b border-[#E5DDD0] pb-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A692E]">
                      {activeQuestion.category} · {activeQuestion.roleTrack}
                    </div>

                    {/* Timer Controls */}
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label="Practice timer target"
                        value={targetSeconds}
                        onChange={(e) => {
                          setTargetSeconds(Number(e.target.value));
                          setElapsedSeconds(0);
                          setTimerRunning(false);
                        }}
                        className="px-2.5 py-1.5 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                      >
                        <option value={120}>2 min</option>
                        <option value={180}>3 min</option>
                        <option value={300}>5 min</option>
                        <option value={0}>Untimed</option>
                      </select>

                      <span
                        className={`font-mono text-sm font-semibold tabular-nums px-2.5 py-1 rounded border ${
                          isOvertime
                            ? 'bg-[#6B1D2F]/10 border-[#6B1D2F] text-[#6B1D2F]'
                            : 'bg-[#FAF7F2] border-[#E5DDD0] text-[#1F181A]'
                        }`}
                      >
                        {targetSeconds > 0
                          ? isOvertime
                            ? `+${formatClock(elapsedSeconds - targetSeconds)}`
                            : formatClock(remaining)
                          : formatClock(elapsedSeconds)}
                      </span>

                      <button
                        type="button"
                        onClick={() => setTimerRunning((r) => !r)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
                      >
                        {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        {timerRunning ? 'Pause' : 'Start'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTimerRunning(false);
                          setElapsedSeconds(0);
                        }}
                        aria-label="Reset timer"
                        className="p-1.5 bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h2 className="font-editorial text-2xl font-semibold text-[#1F181A] leading-snug">
                    {activeQuestion.prompt}
                  </h2>

                  <div className="bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg p-3.5 space-y-1.5">
                    <p className="text-xs text-[#5B4E51] leading-relaxed">
                      <span className="font-semibold text-[#1F181A]">Guidance:</span> {activeQuestion.guidance}
                    </p>
                    <p className="text-[11px] text-[#8A692E]">
                      Key Signals: {activeQuestion.keySignals.join(' · ')}
                    </p>
                  </div>
                </div>

                {/* Answer Workspace */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="interview-answer" className="font-semibold text-[#1F181A]">
                      Answer Drafting Workspace
                    </label>
                    <span className="font-mono text-[#5B4E51] tabular-nums">{wordCount} words</span>
                  </div>
                  <textarea
                    id="interview-answer"
                    rows={7}
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    placeholder="Outline or draft your structured response here (Situation, Task, Action, Result or Architecture Trade-offs)..."
                    className="w-full px-3.5 py-3 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg focus:outline-none focus:border-[#6B1D2F]"
                  />
                </div>

                {/* Self-Evaluation Rubric */}
                <div className="space-y-3 pt-2 border-t border-[#E5DDD0]">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#1F181A]">Self-Evaluation Rubric (1–5)</h3>
                    <span className="font-mono text-xs font-semibold text-[#6B1D2F] tabular-nums">
                      Score: {rubric.clarity + rubric.structure + rubric.depth + rubric.relevance} / 20
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(
                      [
                        { key: 'clarity', label: 'Clarity & Conciseness' },
                        { key: 'structure', label: 'Narrative Structure (STAR)' },
                        { key: 'depth', label: 'Technical / Role Depth' },
                        { key: 'relevance', label: 'Outcome Relevance' },
                      ] as { key: keyof InterviewRubric; label: string }[]
                    ).map((dim) => (
                      <div key={dim.key} className="p-3 bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#1F181A]">{dim.label}</span>
                          <span className="font-mono font-semibold text-[#6B1D2F] tabular-nums">
                            {rubric[dim.key]}/5
                          </span>
                        </div>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((score) => (
                            <button
                              key={score}
                              type="button"
                              onClick={() => setRubric((prev) => ({ ...prev, [dim.key]: score }))}
                              className={`flex-1 py-1 text-xs font-mono rounded cursor-pointer ${
                                rubric[dim.key] === score
                                  ? 'bg-[#6B1D2F] text-[#FAF7F2]'
                                  : 'bg-white border border-[#E5DDD0] text-[#5B4E51]'
                              }`}
                            >
                              {score}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={reflectionNotes}
                    onChange={(e) => setReflectionNotes(e.target.value)}
                    placeholder="Reflection note for next attempt (e.g., trim setup by 20s, add exact metric)..."
                    className="w-full px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                  />
                </div>

                {statusMessage && (
                  <div className="text-xs font-medium text-[#6B1D2F] bg-[#FAF7F2] border border-[#B6914D] px-3.5 py-2 rounded-lg">
                    {statusMessage}
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] bg-[#6B1D2F] hover:bg-[#4A111F] rounded-lg cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Save Practice Attempt
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : (
        /* History & Progress Tab */
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E5DDD0] rounded-xl p-4">
            <span className="text-xs font-semibold text-[#5B4E51]">Filter Session History</span>
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'technical', 'behavioral', 'hr'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setHistoryCategoryFilter(cat)}
                  className={`px-3 py-1 text-xs font-medium rounded-md capitalize cursor-pointer ${
                    historyCategoryFilter === cat
                      ? 'bg-[#6B1D2F] text-[#FAF7F2]'
                      : 'bg-[#FAF7F2] text-[#5B4E51] border border-[#E5DDD0]'
                  }`}
                >
                  {cat === 'hr' ? 'HR' : cat}
                </button>
              ))}
            </div>
          </div>

          <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 bg-white border border-[#E5DDD0] rounded-xl p-5">
            <div>
              <div className="text-xs text-[#5B4E51]">Sessions Shown</div>
              <div className="font-editorial text-2xl font-semibold text-[#6B1D2F] tabular-nums">
                {filteredSessionCount}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#5B4E51]">Overall Avg</div>
              <div className="font-mono text-2xl font-semibold tabular-nums">
                {filteredSessionCount ? avgDimensions.overall.toFixed(1) : '—'}/5
              </div>
            </div>
            <div>
              <div className="text-xs text-[#5B4E51]">Clarity Avg</div>
              <div className="font-mono text-2xl font-semibold tabular-nums">
                {filteredSessionCount ? avgDimensions.clarity.toFixed(1) : '—'}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#5B4E51]">Structure Avg</div>
              <div className="font-mono text-2xl font-semibold tabular-nums">
                {filteredSessionCount ? avgDimensions.structure.toFixed(1) : '—'}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#5B4E51]">Depth Avg</div>
              <div className="font-mono text-2xl font-semibold tabular-nums">
                {filteredSessionCount ? avgDimensions.depth.toFixed(1) : '—'}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#5B4E51]">Relevance Avg</div>
              <div className="font-mono text-2xl font-semibold tabular-nums">
                {filteredSessionCount ? avgDimensions.relevance.toFixed(1) : '—'}
              </div>
            </div>
          </section>

          {workspace.interviewSessions.length === 0 ? (
            <div className="bg-white border border-[#E5DDD0] rounded-xl p-10 text-center space-y-3">
              <p className="font-editorial text-xl text-[#1F181A]">No interview sessions recorded yet</p>
              <button
                type="button"
                onClick={() => setSubView('practice')}
                className="px-4 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
              >
                Start First Timed Practice
              </button>
            </div>
          ) : filteredSessions.length === 0 ? (
            <div className="bg-white border border-[#E5DDD0] rounded-xl p-10 text-center space-y-3">
              <p className="font-editorial text-xl text-[#1F181A]">
                No {historyCategoryFilter === 'hr' ? 'HR' : historyCategoryFilter} sessions logged yet
              </p>
              <button
                type="button"
                onClick={() => setHistoryCategoryFilter('all')}
                className="px-4 py-2 text-xs font-semibold text-[#6B1D2F] bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg cursor-pointer"
              >
                Show All Sessions
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSessions.map((sess) => {
                const total =
                  sess.rubric.clarity + sess.rubric.structure + sess.rubric.depth + sess.rubric.relevance;
                return (
                  <article key={sess.id} className="bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="text-xs text-[#8A692E] uppercase font-medium">
                          {sess.category} · {new Date(sess.createdAt).toLocaleDateString()} · Duration{' '}
                          <span className="font-mono tabular-nums">{formatClock(sess.durationSeconds)}</span>
                        </div>
                        <h3 className="font-editorial text-lg font-semibold text-[#1F181A]">
                          {sess.questionPrompt}
                        </h3>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-semibold text-[#6B1D2F] tabular-nums">
                          {total}/20
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateWorkspace(
                              (prev) => ({
                                ...prev,
                                interviewSessions: prev.interviewSessions.filter((s) => s.id !== sess.id),
                              }),
                              'Deleted an interview practice log'
                            )
                          }
                          aria-label="Delete session"
                          className="text-[#6B1D2F] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-[#2C2325] bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg p-3.5 leading-relaxed">
                      {sess.answerText}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B4E51]">
                      <span className="font-mono tabular-nums">
                        Clarity {sess.rubric.clarity} · Structure {sess.rubric.structure} · Depth{' '}
                        {sess.rubric.depth} · Relevance {sess.rubric.relevance}
                      </span>
                      {sess.reflectionNotes && (
                        <span className="italic text-[#1F181A]">Note: {sess.reflectionNotes}</span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
