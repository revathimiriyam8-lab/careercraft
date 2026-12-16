import {
  PortfolioData,
  ResumeData,
  ResumeSectionKey,
  UserWorkspaceData,
} from '../types/career';

export const DEFAULT_SECTION_ORDER: ResumeSectionKey[] = [
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'achievements',
  'languages',
];

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function validatePasswordStrength(password: string): { valid: boolean; message?: string } {
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long.' };
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return { valid: false, message: 'Password must include at least one letter and one number.' };
  }
  return { valid: true };
}

export function sanitizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|mailto:)/i.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return '';
}

export function isValidSafeUrlOrEmpty(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return false;
  return sanitizeExternalUrl(trimmed).length > 0;
}

export function sanitizeImageSrc(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,/i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return trimmed;
  }
  return sanitizeExternalUrl(trimmed);
}

export interface ResumeCompletionBreakdown {
  percentage: number;
  completedSections: number;
  totalSections: number;
  missingItems: string[];
}

export function computeResumeCompletion(resume: ResumeData): ResumeCompletionBreakdown {
  const checks: { label: string; done: boolean }[] = [
    {
      label: 'Personal Contact Details',
      done: Boolean(resume.personal.fullName.trim() && resume.personal.jobTitle.trim() && resume.personal.email.trim()),
    },
    {
      label: 'Professional Summary',
      done: resume.summary.trim().length >= 30,
    },
    {
      label: 'Work Experience',
      done: resume.experience.length > 0 && Boolean(resume.experience[0]?.role && resume.experience[0]?.company),
    },
    {
      label: 'Education',
      done: resume.education.length > 0 && Boolean(resume.education[0]?.degree && resume.education[0]?.institution),
    },
    {
      label: 'Skills',
      done: resume.skills.length >= 3,
    },
    {
      label: 'Projects',
      done: resume.projects.length > 0,
    },
    {
      label: 'Certifications or Achievements',
      done: resume.certifications.length > 0 || resume.achievements.length > 0,
    },
    {
      label: 'Languages',
      done: resume.languages.length > 0,
    },
  ];

  const completedSections = checks.filter((c) => c.done).length;
  const totalSections = checks.length;
  const percentage = Math.round((completedSections / totalSections) * 100);
  const missingItems = checks.filter((c) => !c.done).map((c) => c.label);

  return { percentage, completedSections, totalSections, missingItems };
}

export function validateImportedResume(
  payload: unknown,
  options?: { preserveId?: boolean }
): { valid: true; resume: ResumeData } | { valid: false; error: string } {
  if (!payload || typeof payload !== 'object') {
    return { valid: false, error: 'Invalid JSON file: expected a resume object.' };
  }
  const candidate = payload as Partial<ResumeData>;
  if (!candidate.personal || typeof candidate.personal.fullName !== 'string') {
    return { valid: false, error: 'Missing required personal.fullName field in resume JSON.' };
  }
  if (!Array.isArray(candidate.experience) || !Array.isArray(candidate.education)) {
    return { valid: false, error: 'Resume JSON must contain experience and education arrays.' };
