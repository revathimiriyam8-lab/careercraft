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
