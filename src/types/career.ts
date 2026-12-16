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
