import React, { useState } from 'react';
import { Check, Download, ExternalLink, Info, Pencil, Plus, Trash2, X } from 'lucide-react';
import { exportApplicationsCsv } from '../lib/exporters';
import { isValidEmail, isValidSafeUrlOrEmpty, sanitizeExternalUrl } from '../lib/validation';
import {
  ApplicationStage,
  JobApplication,
  RoadmapPhase,
  UserWorkspaceData,
} from '../types/career';

interface CareerPlanningViewProps {
  workspace: UserWorkspaceData;
  onUpdateWorkspace: (updater: (prev: UserWorkspaceData) => UserWorkspaceData, logAction?: string) => void;
}

type PlanningSubTab = 'applications' | 'roadmap' | 'skills' | 'research' | 'development';

const SUB_TABS: { id: PlanningSubTab; label: string }[] = [
  { id: 'applications', label: 'Job Applications' },
  { id: 'roadmap', label: 'Roadmap & Goals' },
  { id: 'skills', label: 'Skill Assessment' },
  { id: 'research', label: 'Company & Contacts' },
  { id: 'development', label: 'PD & Achievements' },
];

const STAGES: { key: ApplicationStage; label: string }[] = [
  { key: 'saved', label: 'Saved' },
  { key: 'applied', label: 'Applied' },
  { key: 'screening', label: 'Screening' },
  { key: 'interview', label: 'Interview' },
  { key: 'offer', label: 'Offer' },
  { key: 'archived', label: 'Archived' },
];

export const CareerPlanningView: React.FC<CareerPlanningViewProps> = ({
  workspace,
  onUpdateWorkspace,
}) => {
  const [subTab, setSubTab] = useState<PlanningSubTab>('applications');
  const [stageFilter, setStageFilter] = useState<'all' | ApplicationStage>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Quick Add Forms State
  const [appCompany, setAppCompany] = useState('');
  const [appRole, setAppRole] = useState('');
  const [appLocation, setAppLocation] = useState('');
  const [appComp, setAppComp] = useState('');
  const [appStage, setAppStage] = useState<ApplicationStage>('applied');
  const [appUrl, setAppUrl] = useState('');
  const [appFollowUp, setAppFollowUp] = useState('');
  const [appError, setAppError] = useState('');
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [editAppDraft, setEditAppDraft] = useState<JobApplication | null>(null);

  const [msPhase, setMsPhase] = useState<RoadmapPhase>('0–3 Months');
  const [msTitle, setMsTitle] = useState('');
  const [msDate, setMsDate] = useState('');
  const [msDesc, setMsDesc] = useState('');

  const [goalTitle, setGoalTitle] = useState('');
  const [goalResource, setGoalResource] = useState('');
  const [goalCategory, setGoalCategory] = useState('Craft');

  const [skillName, setSkillName] = useState('');
  const [skillCat, setSkillCat] = useState('Technical');
  const [skillCurr, setSkillCurr] = useState(3);
  const [skillTarget, setSkillTarget] = useState(5);
  const [skillEvidence, setSkillEvidence] = useState('');

  const [compName, setCompName] = useState('');
  const [compIndustry, setCompIndustry] = useState('');
  const [compStage, setCompStage] = useState('');
  const [compProducts, setCompProducts] = useState('');
  const [compCulture, setCompCulture] = useState('');
  const [compMission, setCompMission] = useState('');
  const [compQuestions, setCompQuestions] = useState('');

  const [contactName, setContactName] = useState('');
  const [contactRole, setContactRole] = useState('');
  const [contactCompany, setContactCompany] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactRelationship, setContactRelationship] = useState('Professional Connection');
  const [contactNext, setContactNext] = useState('');
  const [contactNotes, setContactNotes] = useState('');
  const [contactError, setContactError] = useState('');

  const [pdTitle, setPdTitle] = useState('');
  const [pdType, setPdType] = useState<'Course' | 'Workshop' | 'Mentorship' | 'Reading' | 'Conference'>('Course');
  const [pdHours, setPdHours] = useState(4);
  const [pdTakeaway, setPdTakeaway] = useState('');

  const [achTitle, setAchTitle] = useState('');
  const [achOrg, setAchOrg] = useState('');
  const [achMetric, setAchMetric] = useState('');
  const [achDate, setAchDate] = useState('');

  const filteredApps = workspace.applications.filter((a) => {
    if (stageFilter !== 'all' && a.stage !== stageFilter) return false;
    if (
      searchTerm.trim() &&
      !`${a.company} ${a.role} ${a.location}`.toLowerCase().includes(searchTerm.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="bg-white border border-[#E5DDD0] rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 p-1 bg-[#F3EDE2] rounded-lg">
          {SUB_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                subTab === t.id ? 'bg-white text-[#1F181A] shadow-sm' : 'text-[#5B4E51] hover:text-[#1F181A]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <span className="text-[11px] text-[#5B4E51] inline-flex items-center gap-1.5 px-2">
          <Info className="w-3.5 h-3.5 text-[#8A692E] shrink-0" />
          Private local ledger only · No external job portal connections
        </span>
      </div>

      {/* 1. JOB APPLICATION TRACKER */}
      {subTab === 'applications' && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAppError('');
              if (!appCompany.trim() || !appRole.trim()) {
                setAppError('Company and Role Title are required.');
                return;
              }
              if (!isValidSafeUrlOrEmpty(appUrl)) {
                setAppError('Enter a valid posting URL (e.g. https://company.com/careers) or leave blank.');
                return;
              }
              const activeResume =
                workspace.resumes.find((r) => r.id === workspace.activeResumeId) || workspace.resumes[0];
              onUpdateWorkspace(
                (prev) => ({
                  ...prev,
                  applications: [
                    {
                      id: `app_${Date.now()}`,
                      company: appCompany.trim(),
                      role: appRole.trim(),
                      location: appLocation.trim(),
                      compensation: appComp.trim(),
                      stage: appStage,
                      appliedDate: new Date().toISOString().slice(0, 10),
                      followUpDate: appFollowUp,
                      resumeTitle: activeResume?.title || 'Primary Resume',
                      url: appUrl.trim(),
                      notes: '',
                    },
                    ...prev.applications,
                  ],
                }),
                `Added job application for ${appRole.trim()} at ${appCompany.trim()}`
              );
              setAppCompany('');
              setAppRole('');
              setAppLocation('');
              setAppComp('');
              setAppUrl('');
              setAppFollowUp('');
            }}
            className="bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-4"
          >
            <h3 className="font-editorial text-xl font-semibold">Log Job Application</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Company *"
                value={appCompany}
                onChange={(e) => setAppCompany(e.target.value)}
                className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
              />
              <input
                type="text"
                required
                placeholder="Role Title *"
                value={appRole}
                onChange={(e) => setAppRole(e.target.value)}
                className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
              />
              <input
                type="text"
                placeholder="Location"
                value={appLocation}
                onChange={(e) => setAppLocation(e.target.value)}
                className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
              />
              <input
                type="text"
                placeholder="Compensation Range"
                value={appComp}
                onChange={(e) => setAppComp(e.target.value)}
                className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
              />
              <select
                value={appStage}
                onChange={(e) => setAppStage(e.target.value as ApplicationStage)}
                className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
              >
                {STAGES.map((s) => (
                  <option key={s.key} value={s.key}>
                    Stage: {s.label}
                  </option>
                ))}
              </select>
              <input
                type="date"
                aria-label="Follow-up date"
                value={appFollowUp}
                onChange={(e) => setAppFollowUp(e.target.value)}
                className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
              />
              <input
                type="text"
                placeholder="Posting URL (optional)"
                value={appUrl}
                onChange={(e) => setAppUrl(e.target.value)}
                className={`px-3 py-2 text-xs bg-[#FAF7F2] border rounded-lg ${
                  !isValidSafeUrlOrEmpty(appUrl) ? 'border-[#6B1D2F]' : 'border-[#E5DDD0]'
                }`}
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] hover:bg-[#4A111F] rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Application
              </button>
            </div>
            {appError && <p className="text-xs font-medium text-[#6B1D2F]">{appError}</p>}
          </form>

          <section className="bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={stageFilter}
                  onChange={(e) => setStageFilter(e.target.value as 'all' | ApplicationStage)}
                  className="px-3 py-1.5 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                >
                  <option value="all">All Stages ({workspace.applications.length})</option>
                  {STAGES.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label} ({workspace.applications.filter((a) => a.stage === s.key).length})
                    </option>
                  ))}
                </select>
                <input
                  type="search"
                  placeholder="Filter company or role..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="px-3 py-1.5 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                />
              </div>
              <button
                type="button"
                onClick={() => exportApplicationsCsv(workspace.applications)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF7F2] border border-[#E5DDD0] hover:border-[#B6914D] rounded-lg cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </div>

            {filteredApps.length === 0 ? (
              <p className="text-sm text-[#5B4E51] py-6 text-center">
                No matching applications logged yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5DDD0] text-[11px] uppercase tracking-wider text-[#5B4E51]">
                      <th className="py-2.5 pr-4">Company &amp; Role</th>
                      <th className="py-2.5 px-3">Stage</th>
                      <th className="py-2.5 px-3">Follow-Up</th>
                      <th className="py-2.5 px-3">Notes</th>
                      <th className="py-2.5 pl-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5DDD0] text-sm">
                    {filteredApps.map((app) => {
                      const safeUrl = sanitizeExternalUrl(app.url);
                      const isEditing = editingAppId === app.id && editAppDraft;
                      if (isEditing && editAppDraft) {
                        return (
                          <tr key={app.id} className="bg-[#FAF7F2]">
                            <td colSpan={5} className="p-3">
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                                <input
                                  type="text"
                                  placeholder="Company *"
                                  value={editAppDraft.company}
                                  onChange={(e) =>
                                    setEditAppDraft({ ...editAppDraft, company: e.target.value })
                                  }
                                  className="px-2.5 py-1.5 text-xs bg-white border border-[#E5DDD0] rounded"
                                />
                                <input
                                  type="text"
                                  placeholder="Role *"
                                  value={editAppDraft.role}
                                  onChange={(e) =>
                                    setEditAppDraft({ ...editAppDraft, role: e.target.value })
                                  }
                                  className="px-2.5 py-1.5 text-xs bg-white border border-[#E5DDD0] rounded"
                                />
                                <input
                                  type="text"
                                  placeholder="Location"
                                  value={editAppDraft.location}
                                  onChange={(e) =>
                                    setEditAppDraft({ ...editAppDraft, location: e.target.value })
                                  }
                                  className="px-2.5 py-1.5 text-xs bg-white border border-[#E5DDD0] rounded"
                                />
                                <input
                                  type="text"
                                  placeholder="Compensation"
                                  value={editAppDraft.compensation}
                                  onChange={(e) =>
                                    setEditAppDraft({ ...editAppDraft, compensation: e.target.value })
                                  }
                                  className="px-2.5 py-1.5 text-xs bg-white border border-[#E5DDD0] rounded"
                                />
                                <input
                                  type="date"
                                  aria-label="Edit follow-up date"
                                  value={editAppDraft.followUpDate}
                                  onChange={(e) =>
                                    setEditAppDraft({ ...editAppDraft, followUpDate: e.target.value })
                                  }
                                  className="px-2.5 py-1.5 text-xs bg-white border border-[#E5DDD0] rounded"
                                />
                                <input
                                  type="text"
                                  placeholder="Posting URL"
                                  value={editAppDraft.url}
                                  onChange={(e) =>
                                    setEditAppDraft({ ...editAppDraft, url: e.target.value })
                                  }
                                  className="px-2.5 py-1.5 text-xs bg-white border border-[#E5DDD0] rounded"
                                />
                                <input
                                  type="text"
                                  placeholder="Notes"
                                  value={editAppDraft.notes}
                                  onChange={(e) =>
                                    setEditAppDraft({ ...editAppDraft, notes: e.target.value })
                                  }
                                  className="px-2.5 py-1.5 text-xs bg-white border border-[#E5DDD0] rounded"
                                />
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (!editAppDraft.company.trim() || !editAppDraft.role.trim()) {
                                        setAppError('Company and Role Title cannot be empty.');
                                        return;
                                      }
                                      if (!isValidSafeUrlOrEmpty(editAppDraft.url)) {
                                        setAppError('Posting URL is invalid.');
                                        return;
                                      }
                                      setAppError('');
                                      onUpdateWorkspace(
                                        (prev) => ({
                                          ...prev,
                                          applications: prev.applications.map((x) =>
                                            x.id === app.id
                                              ? {
                                                  ...editAppDraft,
                                                  company: editAppDraft.company.trim(),
                                                  role: editAppDraft.role.trim(),
                                                }
                                              : x
                                          ),
                                        }),
                                        `Updated application details for ${editAppDraft.company.trim()}`
                                      );
                                      setEditingAppId(null);
                                      setEditAppDraft(null);
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingAppId(null);
                                      setEditAppDraft(null);
                                      setAppError('');
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-white border border-[#E5DDD0] rounded cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            </td>
                          </tr>
                        );
                      }
                      return (
                        <tr key={app.id} className="hover:bg-[#FAF7F2]/70">
                          <td className="py-3 pr-4">
                            <div className="font-semibold text-[#1F181A] flex items-center gap-1.5">
                              {app.company}
                              {safeUrl && (
                                <a
                                  href={safeUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#6B1D2F]"
                                  aria-label={`Open ${app.company} posting`}
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              )}
                            </div>
                            <div className="text-xs text-[#5B4E51]">
                              {app.role}
                              {app.location ? ` · ${app.location}` : ''}
                              {app.compensation ? ` · ${app.compensation}` : ''}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <select
                              value={app.stage}
                              onChange={(e) =>
                                onUpdateWorkspace(
                                  (prev) => ({
                                    ...prev,
                                    applications: prev.applications.map((x) =>
                                      x.id === app.id
                                        ? { ...x, stage: e.target.value as ApplicationStage }
                                        : x
                                    ),
                                  }),
                                  `Updated ${app.company} stage to ${e.target.value}`
                                )
                              }
                              className="px-2 py-1 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded"
                            >
                              {STAGES.map((s) => (
                                <option key={s.key} value={s.key}>
                                  {s.label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3 px-3 font-mono text-xs tabular-nums text-[#5B4E51]">
                            {app.followUpDate || '—'}
                          </td>
                          <td className="py-3 px-3">
                            <input
                              type="text"
                              value={app.notes}
                              placeholder="Add interview or referral notes..."
                              onChange={(e) =>
                                onUpdateWorkspace((prev) => ({
                                  ...prev,
                                  applications: prev.applications.map((x) =>
                                    x.id === app.id ? { ...x, notes: e.target.value } : x
                                  ),
                                }))
                              }
                              className="w-full min-w-[180px] px-2.5 py-1 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded"
                            />
                          </td>
                          <td className="py-3 pl-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingAppId(app.id);
                                setEditAppDraft({ ...app });
                                setAppError('');
                              }}
                              aria-label="Edit application"
                              className="text-[#5B4E51] hover:text-[#1F181A] p-1 mr-1 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateWorkspace(
                                  (prev) => ({
                                    ...prev,
                                    applications: prev.applications.filter((x) => x.id !== app.id),
                                  }),
                                  `Removed application for ${app.company}`
                                )
                              }
                              aria-label="Delete application"
                              className="text-[#6B1D2F] p-1 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* 2. ROADMAP BUILDER & LEARNING GOALS */}
      {subTab === 'roadmap' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-5">
            <h3 className="font-editorial text-xl font-semibold">Career Roadmap Builder</h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!msTitle.trim()) return;
                onUpdateWorkspace(
                  (prev) => ({
                    ...prev,
                    roadmapMilestones: [
                      ...prev.roadmapMilestones,
                      {
                        id: `rm_${Date.now()}`,
                        phase: msPhase,
                        title: msTitle.trim(),
                        description: msDesc.trim(),
                        targetDate: msDate,
                        status: 'planned',
                      },
                    ],
                  }),
                  `Added roadmap milestone "${msTitle.trim()}"`
                );
                setMsTitle('');
                setMsDesc('');
                setMsDate('');
              }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
            >
              <select
                value={msPhase}
                onChange={(e) => setMsPhase(e.target.value as RoadmapPhase)}
                className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
              >
                <option value="0–3 Months">0–3 Months</option>
                <option value="3–6 Months">3–6 Months</option>
                <option value="6–12 Months">6–12 Months</option>
                <option value="1–3 Years">1–3 Years</option>
              </select>
              <input
                type="date"
                value={msDate}
                onChange={(e) => setMsDate(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
              />
              <input
                type="text"
                required
                placeholder="Milestone Title *"
                value={msTitle}
                onChange={(e) => setMsTitle(e.target.value)}
                className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
              />
              <input
                type="text"
                placeholder="Success criteria or next step"
                value={msDesc}
                onChange={(e) => setMsDesc(e.target.value)}
                className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
              />
              <button
                type="submit"
                className="sm:col-span-2 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
              >
                Add Milestone
              </button>
            </form>

            <div className="divide-y divide-[#E5DDD0]">
              {workspace.roadmapMilestones.length === 0 && (
                <p className="text-xs text-[#5B4E51] py-4 text-center">
                  No roadmap milestones yet. Add a target milestone above to map your 0–3 month through 3-year plan.
                </p>
              )}
              {workspace.roadmapMilestones.map((m) => (
                <div key={m.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-[#8A692E]">
                      {m.phase} {m.targetDate ? `· Target ${m.targetDate}` : ''}
                    </div>
                    <div className="text-sm font-semibold text-[#1F181A]">{m.title}</div>
                    {m.description && <p className="text-xs text-[#5B4E51]">{m.description}</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={m.status}
                      onChange={(e) =>
                        onUpdateWorkspace((prev) => ({
                          ...prev,
                          roadmapMilestones: prev.roadmapMilestones.map((x) =>
                            x.id === m.id
                              ? { ...x, status: e.target.value as 'planned' | 'in_progress' | 'completed' }
                              : x
                          ),
                        }))
                      }
                      className="px-2 py-1 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded"
                    >
                      <option value="planned">Planned</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateWorkspace((prev) => ({
                          ...prev,
                          roadmapMilestones: prev.roadmapMilestones.filter((x) => x.id !== m.id),
                        }))
                      }
                      aria-label="Remove milestone"
                      className="text-[#6B1D2F] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-5">
            <h3 className="font-editorial text-xl font-semibold">Learning Goals</h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!goalTitle.trim()) return;
                onUpdateWorkspace(
                  (prev) => ({
                    ...prev,
                    learningGoals: [
                      ...prev.learningGoals,
                      {
                        id: `lg_${Date.now()}`,
                        title: goalTitle.trim(),
                        resource: goalResource.trim(),
                        category: goalCategory.trim() || 'Craft',
                        progress: 0,
                        targetDate: '',
                        status: 'active',
                      },
                    ],
                  }),
                  `Added learning goal "${goalTitle.trim()}"`
                );
                setGoalTitle('');
                setGoalResource('');
              }}
              className="space-y-2.5 p-4 bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
            >
              <input
                type="text"
                required
                placeholder="Learning Objective *"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Book / Course / Resource"
                  value={goalResource}
                  onChange={(e) => setGoalResource(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Category"
                  value={goalCategory}
                  onChange={(e) => setGoalCategory(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
              >
                Add Learning Goal
              </button>
            </form>

            <div className="space-y-4">
              {workspace.learningGoals.length === 0 && (
                <p className="text-xs text-[#5B4E51] py-4 text-center">
                  No learning goals added yet. Track books, certifications, or structured practice objectives here.
                </p>
              )}
              {workspace.learningGoals.map((g) => (
                <div key={g.id} className="p-3.5 bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-[#1F181A]">{g.title}</div>
                      <div className="text-xs text-[#5B4E51]">
                        {g.category} {g.resource ? `· ${g.resource}` : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateWorkspace((prev) => ({
                          ...prev,
                          learningGoals: prev.learningGoals.filter((x) => x.id !== g.id),
                        }))
                      }
                      aria-label="Delete learning goal"
                      className="text-[#6B1D2F] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={g.progress}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        onUpdateWorkspace((prev) => ({
                          ...prev,
                          learningGoals: prev.learningGoals.map((x) =>
                            x.id === g.id
                              ? { ...x, progress: val, status: val === 100 ? 'completed' : 'active' }
                              : x
                          ),
                        }));
                      }}
                      className="flex-1 accent-[#6B1D2F]"
                    />
                    <span className="font-mono text-xs font-semibold tabular-nums w-10 text-right">
                      {g.progress}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 3. SKILL ASSESSMENT */}
      {subTab === 'skills' && (
        <div className="bg-white border border-[#E5DDD0] rounded-xl p-6 space-y-6">
          <div className="space-y-1">
            <h3 className="font-editorial text-xl font-semibold">Skill Assessment Matrix</h3>
            <p className="text-xs text-[#5B4E51]">
              Evaluate your current competency level (1–5) against your target level to spot growth priorities.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!skillName.trim()) return;
              onUpdateWorkspace(
                (prev) => ({
                  ...prev,
                  skillAssessments: [
                    ...prev.skillAssessments,
                    {
                      id: `sa_${Date.now()}`,
                      name: skillName.trim(),
                      category: skillCat.trim() || 'Core',
                      currentLevel: skillCurr,
                      targetLevel: skillTarget,
                      evidenceNote: skillEvidence.trim(),
                      updatedAt: new Date().toISOString(),
                    },
                  ],
                }),
                `Assessed skill "${skillName.trim()}" (${skillCurr}/5)`
              );
              setSkillName('');
              setSkillEvidence('');
            }}
            className="grid grid-cols-1 md:grid-cols-6 gap-3 p-4 bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
          >
            <input
              type="text"
              required
              placeholder="Competency Name *"
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              className="md:col-span-2 px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
            />
            <input
              type="text"
              placeholder="Category"
              value={skillCat}
              onChange={(e) => setSkillCat(e.target.value)}
              className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
            />
            <select
              value={skillCurr}
              onChange={(e) => setSkillCurr(Number(e.target.value))}
              className="px-2.5 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  Current: {n}/5
                </option>
              ))}
            </select>
            <select
              value={skillTarget}
              onChange={(e) => setSkillTarget(Number(e.target.value))}
              className="px-2.5 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  Target: {n}/5
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
            >
              Add Skill
            </button>
            <input
              type="text"
              placeholder="Evidence or practice plan note (optional)"
              value={skillEvidence}
              onChange={(e) => setSkillEvidence(e.target.value)}
              className="md:col-span-6 px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
            />
          </form>

          <div className="divide-y divide-[#E5DDD0]">
            {workspace.skillAssessments.length === 0 && (
              <p className="text-xs text-[#5B4E51] py-6 text-center">
                No competencies assessed yet. Add a skill above to track current vs. target proficiency gaps.
              </p>
            )}
            {workspace.skillAssessments.map((s) => {
              const gap = Math.max(0, s.targetLevel - s.currentLevel);
              return (
                <div key={s.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-[#1F181A]">
                      {s.name} <span className="text-xs font-normal text-[#8A692E]">· {s.category}</span>
                    </div>
                    {s.evidenceNote && <p className="text-xs text-[#5B4E51]">{s.evidenceNote}</p>}
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span>Current:</span>
                      <select
                        value={s.currentLevel}
                        onChange={(e) =>
                          onUpdateWorkspace((prev) => ({
                            ...prev,
                            skillAssessments: prev.skillAssessments.map((x) =>
                              x.id === s.id ? { ...x, currentLevel: Number(e.target.value) } : x
                            ),
                          }))
                        }
                        className="px-2 py-1 bg-[#FAF7F2] border border-[#E5DDD0] rounded font-mono"
                      >
                        {[1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                      <span>/ Target {s.targetLevel}</span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#6B1D2F] tabular-nums">
                      Gap: {gap}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateWorkspace((prev) => ({
                          ...prev,
                          skillAssessments: prev.skillAssessments.filter((x) => x.id !== s.id),
                        }))
                      }
                      aria-label="Remove skill"
                      className="text-[#6B1D2F] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. COMPANY RESEARCH & NETWORKING CONTACTS */}
      {subTab === 'research' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Company Research */}
          <section className="bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-5">
            <h3 className="font-editorial text-xl font-semibold">Company Research Notes</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!compName.trim()) return;
                onUpdateWorkspace(
                  (prev) => ({
                    ...prev,
                    companyNotes: [
                      {
                        id: `cn_${Date.now()}`,
                        company: compName.trim(),
                        industry: compIndustry.trim(),
                        stageOrSize: compStage.trim(),
                        missionSummary: compMission.trim(),
                        cultureSignals: compCulture.trim(),
                        keyProducts: compProducts.trim(),
                        questionsToAsk: compQuestions.trim(),
                        updatedAt: new Date().toISOString(),
                      },
                      ...prev.companyNotes,
                    ],
                  }),
                  `Saved company research for ${compName.trim()}`
                );
                setCompName('');
                setCompIndustry('');
                setCompStage('');
                setCompCulture('');
                setCompProducts('');
                setCompMission('');
                setCompQuestions('');
              }}
              className="space-y-2.5 p-4 bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Company Name *"
                  value={compName}
                  onChange={(e) => setCompName(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Industry"
                  value={compIndustry}
                  onChange={(e) => setCompIndustry(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Stage / Size"
                  value={compStage}
                  onChange={(e) => setCompStage(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Mission & strategic positioning..."
                value={compMission}
                onChange={(e) => setCompMission(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Key Products / Initiatives"
                  value={compProducts}
                  onChange={(e) => setCompProducts(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Culture & team signals"
                  value={compCulture}
                  onChange={(e) => setCompCulture(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                />
              </div>
              <input
                type="text"
                placeholder="Questions to ask interviewers"
                value={compQuestions}
                onChange={(e) => setCompQuestions(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
              />
              <button
                type="submit"
                className="w-full py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
              >
                Save Company Dossier
              </button>
            </form>

            <div className="space-y-3">
              {workspace.companyNotes.length === 0 && (
                <p className="text-xs text-[#5B4E51] py-4 text-center">
                  No company dossiers saved yet. Capture target company notes and interviewer questions above.
                </p>
              )}
              {workspace.companyNotes.map((cn) => (
                <div key={cn.id} className="p-4 bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-semibold text-sm text-[#1F181A]">
                      {cn.company}{' '}
                      <span className="text-xs font-normal text-[#8A692E]">
                        {[cn.industry, cn.stageOrSize].filter(Boolean).length > 0
                          ? `· ${[cn.industry, cn.stageOrSize].filter(Boolean).join(' · ')}`
                          : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateWorkspace((prev) => ({
                          ...prev,
                          companyNotes: prev.companyNotes.filter((x) => x.id !== cn.id),
                        }))
                      }
                      aria-label="Delete note"
                      className="text-[#6B1D2F] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {cn.missionSummary && <p className="text-xs text-[#2C2325]">{cn.missionSummary}</p>}
                  {cn.keyProducts && (
                    <p className="text-xs text-[#5B4E51]">
                      <span className="font-medium text-[#1F181A]">Products:</span> {cn.keyProducts}
                    </p>
                  )}
                  {cn.cultureSignals && (
                    <p className="text-xs text-[#5B4E51]">
                      <span className="font-medium text-[#1F181A]">Culture:</span> {cn.cultureSignals}
                    </p>
                  )}
                  {cn.questionsToAsk && (
                    <p className="text-xs text-[#6B1D2F]">Ask: {cn.questionsToAsk}</p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Networking Contacts */}
          <section className="bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-5">
            <h3 className="font-editorial text-xl font-semibold">Networking Contact Manager</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setContactError('');
                if (!contactName.trim()) return;
                if (contactEmail.trim() && !isValidEmail(contactEmail)) {
                  setContactError('Enter a valid contact email address or leave blank.');
                  return;
                }
                onUpdateWorkspace(
                  (prev) => ({
                    ...prev,
                    contacts: [
                      {
                        id: `con_${Date.now()}`,
                        name: contactName.trim(),
                        role: contactRole.trim(),
                        company: contactCompany.trim(),
                        email: contactEmail.trim(),
                        relationship: contactRelationship.trim() || 'Professional Connection',
                        lastContacted: new Date().toISOString().slice(0, 10),
                        nextAction: contactNext.trim(),
                        notes: contactNotes.trim(),
                      },
                      ...prev.contacts,
                    ],
                  }),
                  `Added networking contact ${contactName.trim()}`
                );
                setContactName('');
                setContactRole('');
                setContactCompany('');
                setContactEmail('');
                setContactRelationship('Professional Connection');
                setContactNext('');
                setContactNotes('');
              }}
              className="space-y-2.5 p-4 bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Contact Name *"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Role"
                  value={contactRole}
                  onChange={(e) => setContactRole(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Company"
                  value={contactCompany}
                  onChange={(e) => setContactCompany(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="email"
                  placeholder="Email (optional)"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Relationship (e.g. Mentor, Former Peer)"
                  value={contactRelationship}
                  onChange={(e) => setContactRelationship(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                />
              </div>
              <input
                type="text"
                placeholder="Next outreach action (e.g. Share portfolio link)"
                value={contactNext}
                onChange={(e) => setContactNext(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
              />
              <input
                type="text"
                placeholder="Context or conversation notes (optional)"
                value={contactNotes}
                onChange={(e) => setContactNotes(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
              />
              {contactError && <p className="text-xs font-medium text-[#6B1D2F]">{contactError}</p>}
              <button
                type="submit"
                className="w-full py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
              >
                Add Contact
              </button>
            </form>

            <div className="divide-y divide-[#E5DDD0]">
              {workspace.contacts.length === 0 && (
                <p className="text-xs text-[#5B4E51] py-4 text-center">
                  No networking contacts added yet. Record mentors, peers, and outreach follow-ups above.
                </p>
              )}
              {workspace.contacts.map((c) => (
                <div key={c.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-sm font-semibold text-[#1F181A]">
                      {c.name}{' '}
                      <span className="text-xs font-normal text-[#5B4E51]">
                        {[c.role, c.company].filter(Boolean).length > 0
                          ? `· ${[c.role, c.company].filter(Boolean).join(' at ')}`
                          : ''}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#8A692E]">
                      {[c.relationship, c.email].filter(Boolean).join(' · ')}
                    </div>
                    {c.nextAction && <div className="text-xs text-[#6B1D2F]">Next: {c.nextAction}</div>}
                    {c.notes && <div className="text-xs text-[#5B4E51]">{c.notes}</div>}
                    <div className="font-mono text-[11px] text-[#5B4E51] tabular-nums">
                      Last Contacted: {c.lastContacted || '—'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateWorkspace(
                          (prev) => ({
                            ...prev,
                            contacts: prev.contacts.map((x) =>
                              x.id === c.id
                                ? { ...x, lastContacted: new Date().toISOString().slice(0, 10) }
                                : x
                            ),
                          }),
                          `Logged touchpoint with ${c.name}`
                        )
                      }
                      className="px-2 py-1 text-[11px] font-medium bg-[#FAF7F2] border border-[#E5DDD0] hover:border-[#B6914D] rounded cursor-pointer whitespace-nowrap"
                    >
                      Contacted Today
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateWorkspace((prev) => ({
                          ...prev,
                          contacts: prev.contacts.filter((x) => x.id !== c.id),
                        }))
                      }
                      aria-label="Delete contact"
                      className="text-[#6B1D2F] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 5. PROFESSIONAL DEVELOPMENT PLANNER & ACHIEVEMENT TRACKER */}
      {subTab === 'development' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Professional Development Planner */}
          <section className="bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-semibold">Professional Development Planner</h3>
              <span className="font-mono text-xs text-[#6B1D2F] tabular-nums">
                {workspace.devActivities.reduce((sum, d) => sum + d.hours, 0)} hrs total
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!pdTitle.trim()) return;
                onUpdateWorkspace(
                  (prev) => ({
                    ...prev,
                    devActivities: [
                      {
                        id: `dev_${Date.now()}`,
                        title: pdTitle.trim(),
                        type: pdType,
                        hours: pdHours,
                        date: new Date().toISOString().slice(0, 10),
                        takeaway: pdTakeaway.trim(),
                        status: 'planned',
                      },
                      ...prev.devActivities,
                    ],
                  }),
                  `Planned PD activity "${pdTitle.trim()}"`
                );
                setPdTitle('');
                setPdTakeaway('');
              }}
              className="space-y-2.5 p-4 bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
            >
              <input
                type="text"
                required
                placeholder="Course, Workshop, Conference, or Mentorship *"
                value={pdTitle}
                onChange={(e) => setPdTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={pdType}
                  onChange={(e) =>
                    setPdType(e.target.value as 'Course' | 'Workshop' | 'Mentorship' | 'Reading' | 'Conference')
                  }
                  className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                >
                  <option value="Course">Course</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Mentorship">Mentorship</option>
                  <option value="Reading">Reading</option>
                  <option value="Conference">Conference</option>
                </select>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={pdHours}
                  onChange={(e) => setPdHours(Math.max(1, Number(e.target.value) || 1))}
                  placeholder="Hours"
                  className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                />
              </div>
              <input
                type="text"
                placeholder="Key takeaway or target skill"
                value={pdTakeaway}
                onChange={(e) => setPdTakeaway(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
              />
              <button
                type="submit"
                className="w-full py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
              >
                Add Development Activity
              </button>
            </form>

            <div className="divide-y divide-[#E5DDD0]">
              {workspace.devActivities.length === 0 && (
                <p className="text-xs text-[#5B4E51] py-4 text-center">
                  No professional development activities logged yet.
                </p>
              )}
              {workspace.devActivities.map((d) => (
                <div key={d.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-xs text-[#8A692E] font-medium">
                      {d.type} · <span className="font-mono tabular-nums">{d.hours}h</span> · {d.date}
                    </div>
                    <div className="text-sm font-semibold text-[#1F181A]">{d.title}</div>
                    {d.takeaway && <p className="text-xs text-[#5B4E51]">{d.takeaway}</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateWorkspace((prev) => ({
                          ...prev,
                          devActivities: prev.devActivities.map((x) =>
                            x.id === d.id
                              ? { ...x, status: x.status === 'completed' ? 'planned' : 'completed' }
                              : x
                          ),
                        }))
                      }
                      className={`px-2 py-1 text-[11px] font-medium rounded border cursor-pointer capitalize ${
                        d.status === 'completed'
                          ? 'bg-[#6B1D2F] text-[#FAF7F2] border-[#6B1D2F]'
                          : 'bg-[#FAF7F2] text-[#5B4E51] border-[#E5DDD0]'
                      }`}
                    >
                      {d.status}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateWorkspace((prev) => ({
                          ...prev,
                          devActivities: prev.devActivities.filter((x) => x.id !== d.id),
                        }))
                      }
                      aria-label="Delete PD activity"
                      className="text-[#6B1D2F] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Formal Achievement Tracker */}
          <section className="bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-5">
            <h3 className="font-editorial text-xl font-semibold">Achievement Tracker</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!achTitle.trim()) return;
                onUpdateWorkspace(
                  (prev) => ({
                    ...prev,
                    achievements: [
                      {
                        id: `achv_${Date.now()}`,
                        title: achTitle.trim(),
                        organization: achOrg.trim(),
                        date: achDate.trim() || new Date().toISOString().slice(0, 7),
                        impactMetric: achMetric.trim(),
                        category: 'Career Milestone',
                        description: '',
                      },
                      ...prev.achievements,
                    ],
                  }),
                  `Logged achievement "${achTitle.trim()}"`
                );
                setAchTitle('');
                setAchOrg('');
                setAchMetric('');
                setAchDate('');
              }}
              className="space-y-2.5 p-4 bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
            >
              <input
                type="text"
                required
                placeholder="Achievement Title *"
                value={achTitle}
                onChange={(e) => setAchTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Organization / Context"
                  value={achOrg}
                  onChange={(e) => setAchOrg(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Date (YYYY-MM)"
                  value={achDate}
                  onChange={(e) => setAchDate(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                />
              </div>
              <input
                type="text"
                placeholder="Quantified Impact Metric"
                value={achMetric}
                onChange={(e) => setAchMetric(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
              />
              <button
                type="submit"
                className="w-full py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
              >
                Log Achievement
              </button>
            </form>

            <div className="divide-y divide-[#E5DDD0]">
              {workspace.achievements.length === 0 && (
                <p className="text-xs text-[#5B4E51] py-4 text-center">
                  No career achievements logged yet. Record awards, promotions, and measurable wins above.
                </p>
              )}
              {workspace.achievements.map((a) => (
                <div key={a.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-xs text-[#8A692E] font-mono tabular-nums">
                      {a.date} {a.organization ? `· ${a.organization}` : ''}
                    </div>
                    <div className="text-sm font-semibold text-[#1F181A]">{a.title}</div>
                    {a.impactMetric && (
                      <div className="text-xs font-medium text-[#6B1D2F]">{a.impactMetric}</div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateWorkspace((prev) => ({
                        ...prev,
                        achievements: prev.achievements.filter((x) => x.id !== a.id),
                      }))
                    }
                    aria-label="Delete achievement"
                    className="text-[#6B1D2F] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
