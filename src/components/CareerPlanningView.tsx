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
