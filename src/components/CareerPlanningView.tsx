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
