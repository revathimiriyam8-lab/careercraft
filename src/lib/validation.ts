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
  }

  const validOrder = Array.isArray(candidate.sectionOrder)
    ? candidate.sectionOrder.filter((k): k is ResumeSectionKey => DEFAULT_SECTION_ORDER.includes(k as ResumeSectionKey))
    : [];
  const mergedOrder = Array.from(new Set([...validOrder, ...DEFAULT_SECTION_ORDER]));

  const normalizedId =
    options?.preserveId && typeof candidate.id === 'string' && candidate.id.trim()
      ? candidate.id.trim()
      : `res_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  const normalized: ResumeData = {
    id: normalizedId,
    title: typeof candidate.title === 'string' && candidate.title.trim() ? candidate.title.trim() : `${candidate.personal.fullName || 'Untitled'} (Imported)`,
    template:
      candidate.template === 'editorial-burgundy' ||
      candidate.template === 'ivory-classic' ||
      candidate.template === 'executive-slate'
        ? candidate.template
        : 'editorial-burgundy',
    sectionOrder: mergedOrder,
    personal: {
      fullName: candidate.personal.fullName ?? '',
      jobTitle: candidate.personal.jobTitle ?? '',
      email: candidate.personal.email ?? '',
      phone: candidate.personal.phone ?? '',
      location: candidate.personal.location ?? '',
      website: candidate.personal.website ?? '',
      linkedin: candidate.personal.linkedin ?? '',
    },
    summary: typeof candidate.summary === 'string' ? candidate.summary : '',
    experience: candidate.experience,
    education: candidate.education,
    skills: Array.isArray(candidate.skills) ? candidate.skills : [],
    projects: Array.isArray(candidate.projects) ? candidate.projects : [],
    certifications: Array.isArray(candidate.certifications) ? candidate.certifications : [],
    achievements: Array.isArray(candidate.achievements) ? candidate.achievements : [],
    languages: Array.isArray(candidate.languages) ? candidate.languages : [],
    updatedAt: typeof candidate.updatedAt === 'string' && candidate.updatedAt ? candidate.updatedAt : new Date().toISOString(),
  };

  return { valid: true, resume: normalized };
}

export function validateImportedPortfolio(payload: unknown): { valid: true; portfolio: PortfolioData } | { valid: false; error: string } {
  if (!payload || typeof payload !== 'object') {
    return { valid: false, error: 'Invalid JSON file: expected a portfolio object.' };
  }
  const p = payload as Partial<PortfolioData>;
  if (typeof p.displayName !== 'string' || !Array.isArray(p.projects)) {
    return { valid: false, error: 'Portfolio JSON must include displayName and a projects array.' };
  }
  return {
    valid: true,
    portfolio: {
      displayName: p.displayName,
      headline: typeof p.headline === 'string' ? p.headline : '',
      bio: typeof p.bio === 'string' ? p.bio : '',
      location: typeof p.location === 'string' ? p.location : '',
      email: typeof p.email === 'string' ? p.email : '',
      website: typeof p.website === 'string' ? p.website : '',
      avatarUrl: typeof p.avatarUrl === 'string' ? p.avatarUrl : '',
      layout: p.layout === 'bento' || p.layout === 'editorial' || p.layout === 'minimal' ? p.layout : 'editorial',
      accent: p.accent === 'burgundy' || p.accent === 'gold' || p.accent === 'espresso' ? p.accent : 'burgundy',
      surface: p.surface === 'ivory' || p.surface === 'white' || p.surface === 'parchment' ? p.surface : 'ivory',
      showSkills: typeof p.showSkills === 'boolean' ? p.showSkills : true,
      showAchievements: typeof p.showAchievements === 'boolean' ? p.showAchievements : true,
      projects: p.projects,
      skills: Array.isArray(p.skills) ? p.skills : [],
      achievements: Array.isArray(p.achievements) ? p.achievements : [],
      updatedAt: new Date().toISOString(),
    },
  };
}

export function validateImportedWorkspace(payload: unknown, userId: string): { valid: true; workspace: UserWorkspaceData } | { valid: false; error: string } {
  if (!payload || typeof payload !== 'object') {
    return { valid: false, error: 'Invalid workspace backup JSON.' };
  }
  const w = payload as Partial<UserWorkspaceData>;
  if (!Array.isArray(w.resumes) || !w.portfolio) {
    return { valid: false, error: 'Backup JSON is missing required resumes or portfolio records.' };
  }

  const normalizedResumes: ResumeData[] = [];
  for (let i = 0; i < w.resumes.length; i++) {
    const resResult = validateImportedResume(w.resumes[i], { preserveId: true });
    if (!resResult.valid) {
      return { valid: false, error: `Invalid resume entry #${i + 1} in backup: ${resResult.error}` };
    }
    normalizedResumes.push(resResult.resume);
  }

  const portfolioResult = validateImportedPortfolio(w.portfolio);
  if (!portfolioResult.valid) {
    return { valid: false, error: `Invalid portfolio in backup: ${portfolioResult.error}` };
  }

  const activeId =
    typeof w.activeResumeId === 'string' && normalizedResumes.some((r) => r.id === w.activeResumeId)
      ? w.activeResumeId
      : normalizedResumes[0]?.id || '';

  return {
    valid: true,
    workspace: {
      userId,
      resumes: normalizedResumes,
      activeResumeId: activeId,
      portfolio: portfolioResult.portfolio,
      customQuestions: Array.isArray(w.customQuestions) ? w.customQuestions : [],
      interviewSessions: Array.isArray(w.interviewSessions) ? w.interviewSessions : [],
      skillAssessments: Array.isArray(w.skillAssessments) ? w.skillAssessments : [],
      roadmapMilestones: Array.isArray(w.roadmapMilestones) ? w.roadmapMilestones : [],
      learningGoals: Array.isArray(w.learningGoals) ? w.learningGoals : [],
      applications: Array.isArray(w.applications) ? w.applications : [],
      companyNotes: Array.isArray(w.companyNotes) ? w.companyNotes : [],
      contacts: Array.isArray(w.contacts) ? w.contacts : [],
      devActivities: Array.isArray(w.devActivities) ? w.devActivities : [],
      achievements: Array.isArray(w.achievements) ? w.achievements : [],
      activityHistory: Array.isArray(w.activityHistory) ? w.activityHistory : [],
      updatedAt: new Date().toISOString(),
    },
  };
}
