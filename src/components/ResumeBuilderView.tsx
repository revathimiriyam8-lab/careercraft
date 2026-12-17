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
