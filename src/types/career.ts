export type ResumeTemplateId = 'editorial-burgundy' | 'ivory-classic' | 'executive-slate';

export type ResumeSectionKey =
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'achievements'
  | 'languages';

export interface ResumePersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
}

export interface ResumeExperience {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  highlights: string[];
}

export interface ResumeEducation {
  id: string;
  degree: string;
  institution: string;
  location: string;
  startDate: string;
  endDate: string;
  honors: string;
}

export interface ResumeSkill {
  id: string;
  name: string;
  category: string;
  level: 'Core' | 'Proficient' | 'Working';
}

export interface ResumeProject {
  id: string;
  name: string;
  role: string;
  url: string;
  summary: string;
  impact: string;
}

export interface ResumeCertification {
  id: string;
  name: string;
  issuer: string;
  year: string;
  credentialId: string;
}

export interface ResumeAchievement {
  id: string;
  title: string;
  context: string;
  year: string;
}

export interface ResumeLanguage {
  id: string;
  name: string;
  proficiency: 'Native' | 'Fluent' | 'Professional' | 'Conversational';
}

export interface ResumeData {
  id: string;
  title: string;
  template: ResumeTemplateId;
  sectionOrder: ResumeSectionKey[];
  personal: ResumePersonalInfo;
  summary: string;
  experience: ResumeExperience[];
  education: ResumeEducation[];
  skills: ResumeSkill[];
  projects: ResumeProject[];
  certifications: ResumeCertification[];
  achievements: ResumeAchievement[];
  languages: ResumeLanguage[];
  updatedAt: string;
}

export type PortfolioLayoutId = 'bento' | 'editorial' | 'minimal';
export type PortfolioAccentId = 'burgundy' | 'gold' | 'espresso';
export type PortfolioSurfaceId = 'ivory' | 'white' | 'parchment';

export interface PortfolioProject {
  id: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  outcome: string;
  imageUrl: string;
  liveUrl: string;
  featured: boolean;
  tags: string[];
}

export interface PortfolioData {
  displayName: string;
  headline: string;
  bio: string;
  location: string;
  email: string;
  website: string;
  avatarUrl: string;
  layout: PortfolioLayoutId;
  accent: PortfolioAccentId;
  surface: PortfolioSurfaceId;
  showSkills: boolean;
  showAchievements: boolean;
  projects: PortfolioProject[];
  skills: string[];
  achievements: { id: string; title: string; detail: string; year: string }[];
  updatedAt: string;
}

export type InterviewCategory = 'technical' | 'hr' | 'behavioral';

export interface InterviewQuestion {
  id: string;
  category: InterviewCategory;
  roleTrack: string;
  difficulty: 'Foundational' | 'Intermediate' | 'Senior';
  prompt: string;
  guidance: string;
  keySignals: string[];
  isCustom?: boolean;
}

export interface InterviewRubric {
  clarity: number;
  structure: number;
  depth: number;
  relevance: number;
}

export interface InterviewSession {
  id: string;
