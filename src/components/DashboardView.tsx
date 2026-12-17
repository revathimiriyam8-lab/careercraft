import React from 'react';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { computeResumeCompletion } from '../lib/validation';
import { ApplicationStage, UserProfile, UserWorkspaceData } from '../types/career';
import { WorkspaceTab } from './AppShell';

interface DashboardViewProps {
  user: UserProfile;
  workspace: UserWorkspaceData;
  onNavigate: (tab: WorkspaceTab) => void;
}

const STAGE_ORDER: { key: ApplicationStage; label: string }[] = [
  { key: 'saved', label: 'Saved' },
  { key: 'applied', label: 'Applied' },
  { key: 'screening', label: 'Screening' },
  { key: 'interview', label: 'Interview' },
  { key: 'offer', label: 'Offer' },
];

export const DashboardView: React.FC<DashboardViewProps> = ({ user, workspace, onNavigate }) => {
  const activeResume =
    workspace.resumes.find((r) => r.id === workspace.activeResumeId) || workspace.resumes[0];
  const resumeCompletion = activeResume
    ? computeResumeCompletion(activeResume)
    : { percentage: 0, completedSections: 0, totalSections: 8, missingItems: ['Create your first resume'] };

  const avgInterviewScore =
    workspace.interviewSessions.length > 0
      ? (
          workspace.interviewSessions.reduce(
            (sum, s) => sum + (s.rubric.clarity + s.rubric.structure + s.rubric.depth + s.rubric.relevance) / 4,
            0
          ) / workspace.interviewSessions.length
        ).toFixed(1)
      : '—';

  const activeGoals = workspace.learningGoals.filter((g) => g.status === 'active');
  const activeMilestones = workspace.roadmapMilestones.filter((m) => m.status !== 'completed');

  const upcomingFollowUps = workspace.applications
    .filter((a) => a.stage !== 'archived' && a.followUpDate)
    .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate))
    .slice(0, 3);

  return (
    <div className="space-y-8">
      {/* 1. Career Overview Header */}
      <section className="bg-white border border-[#E5DDD0] rounded-xl p-6 md:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8A692E]">
            Career Overview
          </p>
          <h2 className="font-editorial text-2xl md:text-3xl font-semibold text-[#1F181A]">
            Welcome back, {user.fullName}
          </h2>
          <p className="text-sm text-[#5B4E51]">
            Target Focus: <span className="font-medium text-[#1F181A]">{user.targetRole || 'Not specified'}</span>
            {user.location ? ` · ${user.location}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('resume')}
            className="px-4 py-2 text-sm font-medium text-[#FAF7F2] bg-[#6B1D2F] hover:bg-[#4A111F] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            Edit Active Resume
          </button>
          <button
            type="button"
            onClick={() => onNavigate('interview')}
            className="px-4 py-2 text-sm font-medium text-[#1F181A] bg-[#FAF7F2] border border-[#E5DDD0] hover:border-[#B6914D] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            Start Practice Session
          </button>
        </div>
      </section>

      {/* Primary KPI Strip */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {/* 2. Resume Completion Status */}
        <div className="bg-white border border-[#E5DDD0] rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[#5B4E51]">Resume Completion</div>
            <div className="font-editorial text-3xl font-semibold text-[#6B1D2F] tabular-nums">
              {resumeCompletion.percentage}%
            </div>
            <p className="text-xs text-[#5B4E51] truncate">
              {activeResume ? activeResume.title : 'No resume created'} ·{' '}
              <span className="tabular-nums">
                {resumeCompletion.completedSections}/{resumeCompletion.totalSections} sections
              </span>
            </p>
          </div>
          <div className="space-y-2">
            <div className="h-1.5 w-full bg-[#F3EDE2] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#6B1D2F] rounded-full transition-all"
                style={{ width: `${resumeCompletion.percentage}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => onNavigate('resume')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B1D2F] hover:underline cursor-pointer"
            >
              {resumeCompletion.missingItems.length > 0
                ? `Next: ${resumeCompletion.missingItems[0]}`
                : 'All core sections complete'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 3. Portfolio Progress */}
        <div className="bg-white border border-[#E5DDD0] rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[#5B4E51]">Portfolio Progress</div>
            <div className="font-editorial text-3xl font-semibold text-[#1F181A] tabular-nums">
              {workspace.portfolio.projects.length} Projects
            </div>
            <p className="text-xs text-[#5B4E51] capitalize">
              Layout: {workspace.portfolio.layout} · Accent: {workspace.portfolio.accent}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('portfolio')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B1D2F] hover:underline cursor-pointer"
          >
            Customize &amp; Preview Portfolio
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 4. Interview Practice */}
        <div className="bg-white border border-[#E5DDD0] rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[#5B4E51]">Interview Practice</div>
            <div className="font-editorial text-3xl font-semibold text-[#1F181A] tabular-nums">
              {workspace.interviewSessions.length} Logged
            </div>
            <p className="text-xs text-[#5B4E51] tabular-nums">
              Average Self-Evaluation: {avgInterviewScore} / 5.0
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('interview')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B1D2F] hover:underline cursor-pointer"
          >
            Open Timed Practice Studio
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 5. Application Pipeline */}
        <div className="bg-white border border-[#E5DDD0] rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[#5B4E51]">Active Applications</div>
            <div className="font-editorial text-3xl font-semibold text-[#1F181A] tabular-nums">
              {workspace.applications.filter((a) => a.stage !== 'archived').length} Tracked
            </div>
            <p className="text-xs text-[#5B4E51] tabular-nums">
              {workspace.applications.filter((a) => a.stage === 'interview').length} in Interview ·{' '}
              {workspace.applications.filter((a) => a.stage === 'offer').length} Offer
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('planning')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B1D2F] hover:underline cursor-pointer"
          >
            Manage Application Ledger
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Main 2-Column Analytical & Planning Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Application Pipeline + Skills Development */}
        <div className="lg:col-span-7 space-y-6">
          {/* Application Tracker Breakdown */}
          <section className="bg-white border border-[#E5DDD0] rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-editorial text-xl font-semibold text-[#1F181A]">Application Tracker</h3>
                <p className="text-xs text-[#5B4E51]">Local pipeline breakdown across active opportunities</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('planning')}
                className="text-xs font-semibold text-[#6B1D2F] hover:underline cursor-pointer"
              >
                Open Tracker
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2 border-y border-[#E5DDD0] py-4">
              {STAGE_ORDER.map((st) => {
                const count = workspace.applications.filter((a) => a.stage === st.key).length;
                return (
                  <div key={st.key} className="text-center">
                    <div className="font-mono text-xl font-semibold text-[#1F181A] tabular-nums">{count}</div>
                    <div className="text-[11px] text-[#5B4E51] mt-0.5">{st.label}</div>
                  </div>
                );
              })}
            </div>

            {upcomingFollowUps.length > 0 ? (
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-[#5B4E51]">Upcoming Follow-Ups</div>
                <div className="divide-y divide-[#E5DDD0]">
                  {upcomingFollowUps.map((app) => (
                    <div key={app.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                      <div className="min-w-0">
                        <div className="font-medium text-[#1F181A] truncate">
                          {app.role} · {app.company}
                        </div>
                        <div className="text-xs text-[#5B4E51] capitalize">{app.stage}</div>
                      </div>
                      <div className="font-mono text-xs text-[#6B1D2F] tabular-nums shrink-0 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {app.followUpDate}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#5B4E51]">
                No follow-up dates scheduled yet. Add an application in Career Planning to track outreach dates.
              </p>
            )}
          </section>

          {/* 6. Skills Development */}
          <section className="bg-white border border-[#E5DDD0] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-editorial text-xl font-semibold text-[#1F181A]">Skills Development</h3>
                <p className="text-xs text-[#5B4E51]">Current vs. target proficiency from your skill matrix</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('planning')}
                className="text-xs font-semibold text-[#6B1D2F] hover:underline cursor-pointer"
              >
                Assess Skills
              </button>
            </div>

            {workspace.skillAssessments.length > 0 ? (
              <div className="space-y-3.5">
                {workspace.skillAssessments.slice(0, 5).map((sk) => {
                  const pct = Math.round((sk.currentLevel / 5) * 100);
                  const targetPct = Math.round((sk.targetLevel / 5) * 100);
                  return (
                    <div key={sk.id} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-medium text-[#1F181A]">
                          {sk.name} <span className="text-[#5B4E51]">· {sk.category}</span>
                        </span>
                        <span className="font-mono tabular-nums text-[#5B4E51]">
                          {sk.currentLevel}/5 → Target {sk.targetLevel}/5
                        </span>
                      </div>
                      <div className="relative h-2 bg-[#F3EDE2] rounded-full overflow-hidden">
                        <div
                          className="absolute inset-y-0 left-0 bg-[#D6B97D]/60 rounded-full"
                          style={{ width: `${targetPct}%` }}
                        />
                        <div
                          className="relative h-full bg-[#6B1D2F] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#5B4E51]">
                No skills assessed yet. Visit Career Planning → Skill Assessment to benchmark your competencies.
              </p>
            )}
          </section>
        </div>

        {/* Right Column: Career Goals + Activity History */}
        <div className="lg:col-span-5 space-y-6">
          {/* 7. Career Goals & Milestones */}
          <section className="bg-white border border-[#E5DDD0] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-editorial text-xl font-semibold text-[#1F181A]">Career Goals &amp; Roadmap</h3>
                <p className="text-xs text-[#5B4E51]">Active milestones and study objectives</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('planning')}
                className="text-xs font-semibold text-[#6B1D2F] hover:underline cursor-pointer"
              >
                View Roadmap
              </button>
            </div>

            {activeMilestones.length === 0 && activeGoals.length === 0 ? (
              <p className="text-xs text-[#5B4E51]">
                No active milestones or learning goals. Create your 3–12 month roadmap in Career Planning.
              </p>
            ) : (
              <div className="space-y-4">
                {activeMilestones.slice(0, 3).map((ms) => (
                  <div key={ms.id} className="pb-3 border-b border-[#E5DDD0] last:border-b-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#8A692E] font-medium">
                      <span>{ms.phase}</span>
                      <span className="font-mono tabular-nums">{ms.targetDate || 'Ongoing'}</span>
                    </div>
                    <div className="text-sm font-medium text-[#1F181A]">{ms.title}</div>
                    <div className="text-xs text-[#5B4E51] capitalize">
                      Status: {ms.status.replace('_', ' ')}
                    </div>
                  </div>
                ))}

                {activeGoals.slice(0, 2).map((goal) => (
                  <div key={goal.id} className="pt-1 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#1F181A] truncate">{goal.title}</span>
                      <span className="font-mono tabular-nums text-[#6B1D2F]">{goal.progress}%</span>
                    </div>
                    <div className="h-1.5 bg-[#F3EDE2] rounded-full overflow-hidden">
                      <div className="h-full bg-[#8A692E] rounded-full" style={{ width: `${goal.progress}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 8. Activity History */}
          <section className="bg-white border border-[#E5DDD0] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-editorial text-xl font-semibold text-[#1F181A]">Activity History</h3>
                <p className="text-xs text-[#5B4E51]">Recent studio updates stored locally</p>
              </div>
              <CheckCircle2 className="w-4 h-4 text-[#8A692E]" />
            </div>

            {!user.privacySettings.showActivityHistory ? (
              <p className="text-xs text-[#5B4E51]">
                Activity history display is paused in Account &amp; Privacy Settings.
              </p>
            ) : workspace.activityHistory.length === 0 ? (
              <p className="text-xs text-[#5B4E51]">Your recent edits and practice logs will appear here.</p>
            ) : (
              <ul className="divide-y divide-[#E5DDD0]">
                {workspace.activityHistory.slice(0, 6).map((entry) => (
                  <li key={entry.id} className="py-2.5 space-y-0.5">
                    <div className="text-sm text-[#1F181A]">{entry.action}</div>
                    <div className="text-[11px] text-[#5B4E51] font-mono tabular-nums">
                      {entry.area} · {new Date(entry.timestamp).toLocaleDateString()}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
