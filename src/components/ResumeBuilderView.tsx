import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Download,
  FileJson,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { exportResumeAsJson, exportResumeAsPdf } from '../lib/exporters';
import {
  computeResumeCompletion,
  DEFAULT_SECTION_ORDER,
  isValidEmail,
  isValidSafeUrlOrEmpty,
  validateImportedResume,
} from '../lib/validation';
import {
  ResumeData,
  ResumeSectionKey,
  ResumeTemplateId,
  UserWorkspaceData,
} from '../types/career';
import { ResumeSheetPreview } from './ResumeSheetPreview';

interface ResumeBuilderViewProps {
  workspace: UserWorkspaceData;
  includeContactInExports: boolean;
  onUpdateWorkspace: (updater: (prev: UserWorkspaceData) => UserWorkspaceData, logAction?: string) => void;
}

type EditorTab =
  | 'personal'
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'achievements'
  | 'languages'
  | 'order';

const EDITOR_TABS: { id: EditorTab; label: string }[] = [
  { id: 'personal', label: 'Personal' },
  { id: 'summary', label: 'Summary' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'languages', label: 'Languages' },
  { id: 'order', label: 'Section Order' },
];

const SECTION_NAMES: Record<ResumeSectionKey, string> = {
  summary: 'Professional Summary',
  experience: 'Work Experience',
  education: 'Education',
  skills: 'Skills & Capabilities',
  projects: 'Projects',
  certifications: 'Certifications',
  achievements: 'Achievements',
  languages: 'Languages',
};

export const ResumeBuilderView: React.FC<ResumeBuilderViewProps> = ({
  workspace,
  includeContactInExports,
  onUpdateWorkspace,
}) => {
  const [activeTab, setActiveTab] = useState<EditorTab>('personal');
  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('edit');
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeResume =
    workspace.resumes.find((r) => r.id === workspace.activeResumeId) || workspace.resumes[0];

  const updateActiveResume = (updater: (r: ResumeData) => ResumeData) => {
    if (!activeResume) return;
    onUpdateWorkspace((prev) => ({
      ...prev,
      resumes: prev.resumes.map((r) =>
        r.id === activeResume.id ? { ...updater(r), updatedAt: new Date().toISOString() } : r
      ),
    }));
  };

  const handleCreateNew = () => {
    const id = `res_${Date.now()}`;
    const newResume: ResumeData = {
      id,
      title: `Tailored Resume ${workspace.resumes.length + 1}`,
      template: 'editorial-burgundy',
      sectionOrder: [...DEFAULT_SECTION_ORDER],
      personal: {
        fullName: activeResume?.personal.fullName || '',
        jobTitle: activeResume?.personal.jobTitle || '',
        email: activeResume?.personal.email || '',
        phone: activeResume?.personal.phone || '',
        location: activeResume?.personal.location || '',
        website: activeResume?.personal.website || '',
        linkedin: activeResume?.personal.linkedin || '',
      },
      summary: '',
      experience: [],
      education: [],
      skills: [],
      projects: [],
      certifications: [],
      achievements: [],
      languages: [],
      updatedAt: new Date().toISOString(),
    };
    onUpdateWorkspace(
      (prev) => ({
        ...prev,
        resumes: [...prev.resumes, newResume],
        activeResumeId: id,
      }),
      `Created new resume "${newResume.title}"`
    );
    setStatusMessage({ type: 'ok', text: `Created "${newResume.title}".` });
  };

  const handleDuplicate = () => {
    if (!activeResume) return;
    const id = `res_${Date.now()}`;
    const copy: ResumeData = {
      ...JSON.parse(JSON.stringify(activeResume)),
      id,
      title: `${activeResume.title} (Copy)`,
      updatedAt: new Date().toISOString(),
    };
    onUpdateWorkspace(
      (prev) => ({
        ...prev,
        resumes: [...prev.resumes, copy],
        activeResumeId: id,
      }),
      `Duplicated resume "${activeResume.title}"`
    );
    setStatusMessage({ type: 'ok', text: `Duplicated as "${copy.title}".` });
  };

  const handleDelete = () => {
    if (!activeResume || workspace.resumes.length <= 1) {
      setStatusMessage({ type: 'error', text: 'Keep at least one resume in your studio.' });
      return;
    }
    const remaining = workspace.resumes.filter((r) => r.id !== activeResume.id);
    onUpdateWorkspace(
      (prev) => ({
        ...prev,
        resumes: remaining,
        activeResumeId: remaining[0].id,
      }),
      `Deleted resume "${activeResume.title}"`
    );
    setStatusMessage({ type: 'ok', text: `Deleted "${activeResume.title}".` });
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const result = validateImportedResume(parsed);
        if (!result.valid) {
          setStatusMessage({ type: 'error', text: result.error });
          return;
        }
        onUpdateWorkspace(
          (prev) => ({
            ...prev,
            resumes: [...prev.resumes, result.resume],
            activeResumeId: result.resume.id,
          }),
          `Imported resume "${result.resume.title}" from JSON`
        );
        setStatusMessage({ type: 'ok', text: `Imported "${result.resume.title}" successfully.` });
      } catch {
        setStatusMessage({ type: 'error', text: 'Could not parse JSON file. Ensure it is valid JSON.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    if (!activeResume) return;
    const target = index + direction;
    if (target < 0 || target >= activeResume.sectionOrder.length) return;
    const next = [...activeResume.sectionOrder];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    updateActiveResume((r) => ({ ...r, sectionOrder: next }));
  };

  if (!activeResume) {
    return (
      <div className="bg-white border border-[#E5DDD0] rounded-xl p-10 text-center space-y-4">
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleImportJson}
          className="hidden"
        />
        <h2 className="font-editorial text-2xl font-semibold text-[#1F181A]">No resumes in your studio yet</h2>
        <p className="text-sm text-[#5B4E51] max-w-md mx-auto">
          Start a structured resume from scratch or import an existing CareerCraft JSON resume file.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={handleCreateNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] hover:bg-[#4A111F] rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Create First Resume
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#FAF7F2] border border-[#E5DDD0] hover:border-[#B6914D] rounded-lg cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Import Resume JSON
          </button>
        </div>
      </div>
    );
  }

  const completion = computeResumeCompletion(activeResume);
  const emailInvalid = activeResume.personal.email.trim() !== '' && !isValidEmail(activeResume.personal.email);
  const websiteInvalid = !isValidSafeUrlOrEmpty(activeResume.personal.website);
  const linkedinInvalid = !isValidSafeUrlOrEmpty(activeResume.personal.linkedin);

  return (
    <div className="space-y-6">
      {/* Studio Toolbar */}
      <section className="bg-white border border-[#E5DDD0] rounded-xl p-4 md:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="resume-selector" className="sr-only">
              Select Saved Resume
            </label>
            <select
              id="resume-selector"
              value={activeResume.id}
              onChange={(e) =>
                onUpdateWorkspace((prev) => ({ ...prev, activeResumeId: e.target.value }))
              }
              className="px-3 py-2 text-sm font-semibold bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg text-[#1F181A]"
            >
              {workspace.resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleCreateNew}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#FAF7F2] border border-[#E5DDD0] hover:border-[#B6914D] rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New
          </button>
          <button
            type="button"
            onClick={handleDuplicate}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#FAF7F2] border border-[#E5DDD0] hover:border-[#B6914D] rounded-lg cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Duplicate
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#6B1D2F] bg-[#FAF7F2] border border-[#E5DDD0] hover:border-[#6B1D2F] rounded-lg cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
          <span className="font-mono text-xs text-[#5B4E51] tabular-nums pl-1">
            Completion: {completion.percentage}%
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportJson}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1F181A] bg-white border border-[#E5DDD0] hover:border-[#B6914D] rounded-lg cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Import JSON
          </button>
          <button
            type="button"
            onClick={() => {
              exportResumeAsJson(activeResume);
              setStatusMessage({ type: 'ok', text: 'Exported resume JSON file.' });
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1F181A] bg-white border border-[#E5DDD0] hover:border-[#B6914D] rounded-lg cursor-pointer"
          >
            <FileJson className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => {
              if (!activeResume.personal.fullName.trim()) {
                setStatusMessage({
                  type: 'error',
                  text: 'Please enter your Full Name under Personal Details before exporting a PDF.',
                });
                setActiveTab('personal');
                return;
              }
              if (emailInvalid || websiteInvalid || linkedinInvalid) {
                setStatusMessage({
                  type: 'error',
                  text: 'Fix invalid email or URL fields under Personal Details before exporting.',
                });
                setActiveTab('personal');
                return;
              }
              exportResumeAsPdf(activeResume, includeContactInExports);
              onUpdateWorkspace((p) => p, `Exported "${activeResume.title}" as PDF`);
              setStatusMessage({ type: 'ok', text: 'Generated PDF download.' });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] hover:bg-[#4A111F] rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export PDF
          </button>
        </div>
      </section>

      {statusMessage && (
        <div
          role="status"
          className={`px-4 py-2.5 rounded-lg text-xs font-medium border flex items-center justify-between gap-3 ${
            statusMessage.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-[#6B1D2F]/8 border-[#6B1D2F]/30 text-[#6B1D2F]'
          }`}
        >
          <span>{statusMessage.text}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Mobile Edit / Preview Switcher */}
      <div className="xl:hidden flex gap-1 p-1 bg-[#F3EDE2] rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setMobilePane('edit')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
            mobilePane === 'edit' ? 'bg-white text-[#1F181A]' : 'text-[#5B4E51]'
          }`}
        >
          Editor
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('preview')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
            mobilePane === 'preview' ? 'bg-white text-[#1F181A]' : 'text-[#5B4E51]'
          }`}
        >
          Live Preview
        </button>
      </div>

      {/* Main Split Editor + Live Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Editor Pane */}
        <div className={`xl:col-span-6 space-y-5 ${mobilePane === 'preview' ? 'hidden xl:block' : ''}`}>
          {/* Resume Title & Template Switcher */}
          <div className="bg-white border border-[#E5DDD0] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="resume-title" className="block text-xs font-semibold text-[#1F181A] mb-1">
                Resume Draft Name
              </label>
              <input
                id="resume-title"
                type="text"
                value={activeResume.title}
                onChange={(e) => updateActiveResume((r) => ({ ...r, title: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg focus:outline-none focus:border-[#6B1D2F]"
              />
            </div>
            <div>
              <label htmlFor="resume-template" className="block text-xs font-semibold text-[#1F181A] mb-1">
                Template Style
              </label>
              <select
                id="resume-template"
                value={activeResume.template}
                onChange={(e) =>
                  updateActiveResume((r) => ({
                    ...r,
                    template: e.target.value as ResumeTemplateId,
                  }))
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg focus:outline-none focus:border-[#6B1D2F]"
              >
                <option value="editorial-burgundy">Editorial Burgundy</option>
                <option value="ivory-classic">Ivory Classic</option>
                <option value="executive-slate">Executive Slate</option>
              </select>
            </div>
          </div>

          {/* Section Tabs */}
          <div className="flex flex-wrap gap-1.5 p-1.5 bg-[#F3EDE2] border border-[#E5DDD0] rounded-xl">
            {EDITOR_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#6B1D2F] text-[#FAF7F2]'
                    : 'text-[#5B4E51] hover:text-[#1F181A] hover:bg-white/60'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Panel */}
          <div className="bg-white border border-[#E5DDD0] rounded-xl p-5 md:p-6 space-y-5">
            {activeTab === 'personal' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={activeResume.personal.fullName}
                    onChange={(e) =>
                      updateActiveResume((r) => ({
                        ...r,
                        personal: { ...r.personal, fullName: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Headline / Target Title *</label>
                  <input
                    type="text"
                    value={activeResume.personal.jobTitle}
                    onChange={(e) =>
                      updateActiveResume((r) => ({
                        ...r,
                        personal: { ...r.personal, jobTitle: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Email *</label>
                  <input
                    type="email"
                    value={activeResume.personal.email}
                    onChange={(e) =>
                      updateActiveResume((r) => ({
                        ...r,
                        personal: { ...r.personal, email: e.target.value },
                      }))
                    }
                    className={`w-full px-3 py-2 text-sm bg-[#FAF7F2] border rounded-lg ${
                      emailInvalid ? 'border-[#6B1D2F]' : 'border-[#E5DDD0]'
                    }`}
                  />
                  {emailInvalid && <p className="text-[11px] text-[#6B1D2F] mt-1">Enter a valid email address.</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Phone</label>
                  <input
                    type="text"
                    value={activeResume.personal.phone}
                    onChange={(e) =>
                      updateActiveResume((r) => ({
                        ...r,
                        personal: { ...r.personal, phone: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Location</label>
                  <input
                    type="text"
                    value={activeResume.personal.location}
                    onChange={(e) =>
                      updateActiveResume((r) => ({
                        ...r,
                        personal: { ...r.personal, location: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Portfolio / Website</label>
                  <input
                    type="text"
                    value={activeResume.personal.website}
                    onChange={(e) =>
                      updateActiveResume((r) => ({
                        ...r,
                        personal: { ...r.personal, website: e.target.value },
                      }))
                    }
                    className={`w-full px-3 py-2 text-sm bg-[#FAF7F2] border rounded-lg ${
                      websiteInvalid ? 'border-[#6B1D2F]' : 'border-[#E5DDD0]'
                    }`}
                  />
                  {websiteInvalid && <p className="text-[11px] text-[#6B1D2F] mt-1">Enter a valid URL (e.g. https://...).</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">LinkedIn / Profile URL</label>
                  <input
                    type="text"
                    value={activeResume.personal.linkedin}
                    onChange={(e) =>
                      updateActiveResume((r) => ({
                        ...r,
                        personal: { ...r.personal, linkedin: e.target.value },
                      }))
                    }
                    className={`w-full px-3 py-2 text-sm bg-[#FAF7F2] border rounded-lg ${
                      linkedinInvalid ? 'border-[#6B1D2F]' : 'border-[#E5DDD0]'
                    }`}
                  />
                  {linkedinInvalid && (
                    <p className="text-[11px] text-[#6B1D2F] mt-1">Enter a valid URL (e.g. https://linkedin.com/in/...).</p>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'summary' && (
              <div className="space-y-2">
                <label htmlFor="resume-summary" className="block text-xs font-semibold">
                  Professional Summary (3–4 focused sentences)
                </label>
                <textarea
                  id="resume-summary"
                  rows={6}
                  value={activeResume.summary}
                  onChange={(e) => updateActiveResume((r) => ({ ...r, summary: e.target.value }))}
                  placeholder="Summarize your core domain strengths, leadership scope, and measurable impact..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg focus:outline-none focus:border-[#6B1D2F]"
                />
                <p className="font-mono text-[11px] text-[#5B4E51] tabular-nums">
                  {activeResume.summary.trim().length} characters
                </p>
              </div>
            )}

            {activeTab === 'experience' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Work Experience ({activeResume.experience.length})</h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveResume((r) => ({
                        ...r,
                        experience: [
                          ...r.experience,
                          {
                            id: `exp_${Date.now()}`,
                            role: '',
                            company: '',
                            location: '',
                            startDate: '',
                            endDate: '',
                            current: false,
                            highlights: [''],
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Role
                  </button>
                </div>

                {activeResume.experience.length === 0 && (
                  <p className="text-xs text-[#5B4E51] bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg p-4">
                    No roles added yet. Click Add Role to document your positions and measurable outcomes.
                  </p>
                )}

                {activeResume.experience.map((exp, idx) => (
                  <div key={exp.id} className="p-4 bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#6B1D2F]">Role #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveResume((r) => ({
                            ...r,
                            experience: r.experience.filter((item) => item.id !== exp.id),
                          }))
                        }
                        className="text-xs text-[#6B1D2F] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Role Title"
                        value={exp.role}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            experience: r.experience.map((x) =>
                              x.id === exp.id ? { ...x, role: e.target.value } : x
                            ),
                          }))
                        }
                        className="px-3 py-2 text-sm bg-white border border-[#E5DDD0] rounded-lg"
                      />
                      <input
                        type="text"
                        placeholder="Company Name"
                        value={exp.company}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            experience: r.experience.map((x) =>
                              x.id === exp.id ? { ...x, company: e.target.value } : x
                            ),
                          }))
                        }
                        className="px-3 py-2 text-sm bg-white border border-[#E5DDD0] rounded-lg"
                      />
                      <input
                        type="text"
                        placeholder="Location"
                        value={exp.location}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            experience: r.experience.map((x) =>
                              x.id === exp.id ? { ...x, location: e.target.value } : x
                            ),
                          }))
                        }
                        className="px-3 py-2 text-sm bg-white border border-[#E5DDD0] rounded-lg"
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Start (YYYY-MM)"
                          value={exp.startDate}
                          onChange={(e) =>
                            updateActiveResume((r) => ({
                              ...r,
                              experience: r.experience.map((x) =>
                                x.id === exp.id ? { ...x, startDate: e.target.value } : x
                              ),
                            }))
                          }
                          className="w-1/2 px-2.5 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                        />
                        <input
                          type="text"
                          placeholder="End"
                          disabled={exp.current}
                          value={exp.current ? 'Present' : exp.endDate}
                          onChange={(e) =>
                            updateActiveResume((r) => ({
                              ...r,
                              experience: r.experience.map((x) =>
                                x.id === exp.id ? { ...x, endDate: e.target.value } : x
                              ),
                            }))
                          }
                          className="w-1/2 px-2.5 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg disabled:opacity-60"
                        />
                      </div>
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs text-[#5B4E51]">
                      <input
                        type="checkbox"
                        checked={exp.current}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            experience: r.experience.map((x) =>
                              x.id === exp.id ? { ...x, current: e.target.checked } : x
                            ),
                          }))
                        }
                      />
                      I currently work in this role
                    </label>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#5B4E51]">
                        Achievement Bullets (one per line)
                      </label>
                      <textarea
                        rows={4}
                        value={exp.highlights.join('\n')}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            experience: r.experience.map((x) =>
                              x.id === exp.id ? { ...x, highlights: e.target.value.split('\n') } : x
                            ),
                          }))
                        }
                        placeholder="Quantify measurable outcomes on each line..."
                        className="w-full px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'education' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Education ({activeResume.education.length})</h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveResume((r) => ({
                        ...r,
                        education: [
                          ...r.education,
                          {
                            id: `edu_${Date.now()}`,
                            degree: '',
                            institution: '',
                            location: '',
                            startDate: '',
                            endDate: '',
                            honors: '',
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Degree
                  </button>
                </div>
                {activeResume.education.length === 0 && (
                  <p className="text-xs text-[#5B4E51] bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg p-4">
                    No education entries yet. Add degrees, fellowships, or academic credentials.
                  </p>
                )}
                {activeResume.education.map((edu) => (
                  <div key={edu.id} className="p-4 bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg space-y-3">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveResume((r) => ({
                            ...r,
                            education: r.education.filter((x) => x.id !== edu.id),
                          }))
                        }
                        className="text-xs text-[#6B1D2F] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Degree / Program"
                        value={edu.degree}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            education: r.education.map((x) =>
                              x.id === edu.id ? { ...x, degree: e.target.value } : x
                            ),
                          }))
                        }
                        className="px-3 py-2 text-sm bg-white border border-[#E5DDD0] rounded-lg"
                      />
                      <input
                        type="text"
                        placeholder="Institution"
                        value={edu.institution}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            education: r.education.map((x) =>
                              x.id === edu.id ? { ...x, institution: e.target.value } : x
                            ),
                          }))
                        }
                        className="px-3 py-2 text-sm bg-white border border-[#E5DDD0] rounded-lg"
                      />
                      <input
                        type="text"
                        placeholder="Location"
                        value={edu.location}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            education: r.education.map((x) =>
                              x.id === edu.id ? { ...x, location: e.target.value } : x
                            ),
                          }))
                        }
                        className="px-3 py-2 text-sm bg-white border border-[#E5DDD0] rounded-lg"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Start Year"
                          value={edu.startDate}
                          onChange={(e) =>
                            updateActiveResume((r) => ({
                              ...r,
                              education: r.education.map((x) =>
                                x.id === edu.id ? { ...x, startDate: e.target.value } : x
                              ),
                            }))
                          }
                          className="w-1/2 px-2.5 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                        />
                        <input
                          type="text"
                          placeholder="End Year"
                          value={edu.endDate}
                          onChange={(e) =>
                            updateActiveResume((r) => ({
                              ...r,
                              education: r.education.map((x) =>
                                x.id === edu.id ? { ...x, endDate: e.target.value } : x
                              ),
                            }))
                          }
                          className="w-1/2 px-2.5 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Honors / Thesis (optional)"
                        value={edu.honors}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            education: r.education.map((x) =>
                              x.id === edu.id ? { ...x, honors: e.target.value } : x
                            ),
                          }))
                        }
                        className="sm:col-span-2 px-3 py-2 text-sm bg-white border border-[#E5DDD0] rounded-lg"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Skills ({activeResume.skills.length})</h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveResume((r) => ({
                        ...r,
                        skills: [
                          ...r.skills,
                          { id: `sk_${Date.now()}`, name: '', category: 'Core', level: 'Core' },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Skill
                  </button>
                </div>
                <div className="space-y-2.5">
                  {activeResume.skills.length === 0 && (
                    <p className="text-xs text-[#5B4E51] bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg p-4">
                      No skills listed yet. Add at least three core competencies to strengthen your resume score.
                    </p>
                  )}
                  {activeResume.skills.map((sk) => (
                    <div key={sk.id} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Skill name"
                        value={sk.name}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            skills: r.skills.map((x) => (x.id === sk.id ? { ...x, name: e.target.value } : x)),
                          }))
                        }
                        className="col-span-5 px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                      />
                      <input
                        type="text"
                        placeholder="Category"
                        value={sk.category}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            skills: r.skills.map((x) =>
                              x.id === sk.id ? { ...x, category: e.target.value } : x
                            ),
                          }))
                        }
                        className="col-span-3 px-2.5 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                      />
                      <select
                        value={sk.level}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            skills: r.skills.map((x) =>
                              x.id === sk.id
                                ? { ...x, level: e.target.value as 'Core' | 'Proficient' | 'Working' }
                                : x
                            ),
                          }))
                        }
                        className="col-span-3 px-2 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                      >
                        <option value="Core">Core</option>
                        <option value="Proficient">Proficient</option>
                        <option value="Working">Working</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveResume((r) => ({
                            ...r,
                            skills: r.skills.filter((x) => x.id !== sk.id),
                          }))
                        }
                        aria-label="Remove skill"
                        className="col-span-1 flex justify-center text-[#6B1D2F] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'projects' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Projects ({activeResume.projects.length})</h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveResume((r) => ({
                        ...r,
                        projects: [
                          ...r.projects,
                          { id: `prj_${Date.now()}`, name: '', role: '', url: '', summary: '', impact: '' },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Project
                  </button>
                </div>
                {activeResume.projects.length === 0 && (
                  <p className="text-xs text-[#5B4E51] bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg p-4">
                    No projects added yet. Highlight key launches, architectures, or case studies.
                  </p>
                )}
                {activeResume.projects.map((p) => {
                  const projectUrlInvalid = !isValidSafeUrlOrEmpty(p.url);
                  return (
                  <div key={p.id} className="p-4 bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg space-y-2.5">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveResume((r) => ({
                            ...r,
                            projects: r.projects.filter((x) => x.id !== p.id),
                          }))
                        }
                        className="text-xs text-[#6B1D2F] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        placeholder="Project Name"
                        value={p.name}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            projects: r.projects.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x)),
                          }))
                        }
                        className="px-3 py-2 text-sm bg-white border border-[#E5DDD0] rounded-lg"
                      />
                      <input
                        type="text"
                        placeholder="Your Role"
                        value={p.role}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            projects: r.projects.map((x) => (x.id === p.id ? { ...x, role: e.target.value } : x)),
                          }))
                        }
                        className="px-3 py-2 text-sm bg-white border border-[#E5DDD0] rounded-lg"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        placeholder="URL (optional)"
                        value={p.url}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            projects: r.projects.map((x) => (x.id === p.id ? { ...x, url: e.target.value } : x)),
                          }))
                        }
                        className={`w-full px-3 py-2 text-xs bg-white border rounded-lg ${
                          projectUrlInvalid ? 'border-[#6B1D2F]' : 'border-[#E5DDD0]'
                        }`}
                      />
                      {projectUrlInvalid && (
                        <p className="text-[11px] text-[#6B1D2F] mt-1">Enter a valid URL (e.g. https://...).</p>
                      )}
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Concise summary"
                      value={p.summary}
                      onChange={(e) =>
                        updateActiveResume((r) => ({
                          ...r,
                          projects: r.projects.map((x) => (x.id === p.id ? { ...x, summary: e.target.value } : x)),
                        }))
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Quantified Outcome / Impact"
                      value={p.impact}
                      onChange={(e) =>
                        updateActiveResume((r) => ({
                          ...r,
                          projects: r.projects.map((x) => (x.id === p.id ? { ...x, impact: e.target.value } : x)),
                        }))
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                    />
                  </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'certifications' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Certifications ({activeResume.certifications.length})</h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveResume((r) => ({
                        ...r,
                        certifications: [
                          ...r.certifications,
                          { id: `cert_${Date.now()}`, name: '', issuer: '', year: '', credentialId: '' },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Certification
                  </button>
                </div>
                {activeResume.certifications.length === 0 && (
                  <p className="text-xs text-[#5B4E51] bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg p-4">
                    No certifications added yet. Record licenses, credentials, or professional designations.
                  </p>
                )}
                {activeResume.certifications.map((c) => (
                  <div key={c.id} className="p-4 bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder="Certification Name"
                      value={c.name}
                      onChange={(e) =>
                        updateActiveResume((r) => ({
                          ...r,
                          certifications: r.certifications.map((x) =>
                            x.id === c.id ? { ...x, name: e.target.value } : x
                          ),
                        }))
                      }
                      className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Issuing Body"
                      value={c.issuer}
                      onChange={(e) =>
                        updateActiveResume((r) => ({
                          ...r,
                          certifications: r.certifications.map((x) =>
                            x.id === c.id ? { ...x, issuer: e.target.value } : x
                          ),
                        }))
                      }
                      className="px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Year"
                        value={c.year}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            certifications: r.certifications.map((x) =>
                              x.id === c.id ? { ...x, year: e.target.value } : x
                            ),
                          }))
                        }
                        className="w-1/2 px-2.5 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                      />
                      <input
                        type="text"
                        placeholder="Credential ID"
                        value={c.credentialId}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            certifications: r.certifications.map((x) =>
                              x.id === c.id ? { ...x, credentialId: e.target.value } : x
                            ),
                          }))
                        }
                        className="w-1/2 px-2.5 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveResume((r) => ({
                          ...r,
                          certifications: r.certifications.filter((x) => x.id !== c.id),
                        }))
                      }
                      className="sm:col-span-2 text-right text-xs text-[#6B1D2F] hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'achievements' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Achievements ({activeResume.achievements.length})</h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveResume((r) => ({
                        ...r,
                        achievements: [
                          ...r.achievements,
                          { id: `ach_${Date.now()}`, title: '', context: '', year: '' },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Achievement
                  </button>
                </div>
                {activeResume.achievements.length === 0 && (
                  <p className="text-xs text-[#5B4E51] bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg p-4">
                    No achievements listed yet. Highlight awards, patents, publications, or speaking engagements.
                  </p>
                )}
                {activeResume.achievements.map((a) => (
                  <div key={a.id} className="p-4 bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg space-y-2.5">
                    <div className="grid grid-cols-4 gap-2">
                      <input
                        type="text"
                        placeholder="Achievement Title"
                        value={a.title}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            achievements: r.achievements.map((x) =>
                              x.id === a.id ? { ...x, title: e.target.value } : x
                            ),
                          }))
                        }
                        className="col-span-3 px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                      />
                      <input
                        type="text"
                        placeholder="Year"
                        value={a.year}
                        onChange={(e) =>
                          updateActiveResume((r) => ({
                            ...r,
                            achievements: r.achievements.map((x) =>
                              x.id === a.id ? { ...x, year: e.target.value } : x
                            ),
                          }))
                        }
                        className="col-span-1 px-2.5 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Context & Impact"
                      value={a.context}
                      onChange={(e) =>
                        updateActiveResume((r) => ({
                          ...r,
                          achievements: r.achievements.map((x) =>
                            x.id === a.id ? { ...x, context: e.target.value } : x
                          ),
                        }))
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-[#E5DDD0] rounded-lg"
                    />
                    <div className="text-right">
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveResume((r) => ({
                            ...r,
                            achievements: r.achievements.filter((x) => x.id !== a.id),
                          }))
                        }
                        className="text-xs text-[#6B1D2F] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'languages' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Languages ({activeResume.languages.length})</h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveResume((r) => ({
                        ...r,
                        languages: [
                          ...r.languages,
                          { id: `lang_${Date.now()}`, name: '', proficiency: 'Professional' },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Language
                  </button>
                </div>
                {activeResume.languages.length === 0 && (
                  <p className="text-xs text-[#5B4E51] bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg p-4">
                    No languages added yet. Add spoken or working languages and proficiency levels.
                  </p>
                )}
                {activeResume.languages.map((lang) => (
                  <div key={lang.id} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Language"
                      value={lang.name}
                      onChange={(e) =>
                        updateActiveResume((r) => ({
                          ...r,
                          languages: r.languages.map((x) =>
                            x.id === lang.id ? { ...x, name: e.target.value } : x
                          ),
                        }))
                      }
                      className="col-span-6 px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                    />
                    <select
                      value={lang.proficiency}
                      onChange={(e) =>
                        updateActiveResume((r) => ({
                          ...r,
                          languages: r.languages.map((x) =>
                            x.id === lang.id
                              ? {
                                  ...x,
                                  proficiency: e.target.value as
                                    | 'Native'
                                    | 'Fluent'
                                    | 'Professional'
                                    | 'Conversational',
                                }
                              : x
                          ),
                        }))
                      }
                      className="col-span-5 px-2.5 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                    >
                      <option value="Native">Native</option>
                      <option value="Fluent">Fluent</option>
                      <option value="Professional">Professional</option>
                      <option value="Conversational">Conversational</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveResume((r) => ({
                          ...r,
                          languages: r.languages.filter((x) => x.id !== lang.id),
                        }))
                      }
                      aria-label="Remove language"
                      className="col-span-1 flex justify-center text-[#6B1D2F] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'order' && (
              <div className="space-y-3">
                <p className="text-xs text-[#5B4E51]">
                  Reorder how sections appear in both the Live Preview and exported PDF.
                </p>
                <div className="divide-y divide-[#E5DDD0] border border-[#E5DDD0] rounded-lg">
                  {activeResume.sectionOrder.map((key, idx) => (
                    <div key={key} className="px-4 py-2.5 flex items-center justify-between bg-[#FAF7F2]">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs text-[#8A692E] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-sm font-medium text-[#1F181A]">{SECTION_NAMES[key]}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveSection(idx, -1)}
                          aria-label={`Move ${SECTION_NAMES[key]} up`}
                          className="p-1.5 rounded bg-white border border-[#E5DDD0] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === activeResume.sectionOrder.length - 1}
                          onClick={() => moveSection(idx, 1)}
                          aria-label={`Move ${SECTION_NAMES[key]} down`}
                          className="p-1.5 rounded bg-white border border-[#E5DDD0] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live Preview Pane */}
        <div className={`xl:col-span-6 ${mobilePane === 'edit' ? 'hidden xl:block' : ''}`}>
          <div className="xl:sticky xl:top-24 space-y-2">
            <div className="flex items-center justify-between text-xs text-[#5B4E51]">
              <span className="font-medium">Live Resume Preview</span>
              {!includeContactInExports && (
                <span className="text-[#6B1D2F]">Contact details hidden in exports (Privacy Setting)</span>
              )}
            </div>
            <ResumeSheetPreview resume={activeResume} includeContact={includeContactInExports} />
          </div>
        </div>
      </div>
    </div>
  );
};
