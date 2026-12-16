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
  questionId: string;
  questionPrompt: string;
  category: InterviewCategory;
  answerText: string;
  durationSeconds: number;
  targetSeconds: number;
  rubric: InterviewRubric;
  reflectionNotes: string;
  createdAt: string;
}

export interface SkillAssessmentItem {
  id: string;
  name: string;
  category: string;
  currentLevel: number;
  targetLevel: number;
  evidenceNote: string;
  updatedAt: string;
}

export type RoadmapPhase = '0–3 Months' | '3–6 Months' | '6–12 Months' | '1–3 Years';

export interface RoadmapMilestone {
  id: string;
  phase: RoadmapPhase;
  title: string;
  description: string;
  targetDate: string;
  status: 'planned' | 'in_progress' | 'completed';
}

export interface LearningGoal {
  id: string;
  title: string;
  resource: string;
  category: string;
  progress: number;
  targetDate: string;
  status: 'active' | 'completed';
}

export type ApplicationStage = 'saved' | 'applied' | 'screening' | 'interview' | 'offer' | 'archived';

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  location: string;
  compensation: string;
  stage: ApplicationStage;
  appliedDate: string;
  followUpDate: string;
  resumeTitle: string;
  url: string;
  notes: string;
}

export interface CompanyResearchNote {
  id: string;
  company: string;
  industry: string;
  stageOrSize: string;
  missionSummary: string;
  cultureSignals: string;
  keyProducts: string;
  questionsToAsk: string;
  updatedAt: string;
}

export interface NetworkingContact {
  id: string;
  name: string;
  role: string;
  company: string;
  email: string;
  relationship: string;
  lastContacted: string;
  nextAction: string;
  notes: string;
}

export interface DevActivityItem {
  id: string;
  title: string;
  type: 'Course' | 'Workshop' | 'Mentorship' | 'Reading' | 'Conference';
  hours: number;
  date: string;
  takeaway: string;
  status: 'planned' | 'completed';
}

export interface AchievementRecord {
  id: string;
  title: string;
  organization: string;
  date: string;
  impactMetric: string;
  category: string;
  description: string;
}

export interface ActivityLogEntry {
  id: string;
  area: 'Resume' | 'Portfolio' | 'Interview' | 'Planning' | 'Account';
  action: string;
  timestamp: string;
}

export interface PrivacySettings {
  autoLockMinutes: number;
  includeContactInExports: boolean;
  showActivityHistory: boolean;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  salt: string;
  targetRole: string;
  location: string;
  createdAt: string;
  updatedAt: string;
  privacySettings: PrivacySettings;
}

export interface SessionData {
  userId: string;
  email: string;
  fullName: string;
  token: string;
  issuedAt: string;
  expiresAt: string;
}

export interface UserWorkspaceData {
  userId: string;
  resumes: ResumeData[];
  activeResumeId: string;
  portfolio: PortfolioData;
  customQuestions: InterviewQuestion[];
  interviewSessions: InterviewSession[];
  skillAssessments: SkillAssessmentItem[];
  roadmapMilestones: RoadmapMilestone[];
  learningGoals: LearningGoal[];
  applications: JobApplication[];
  companyNotes: CompanyResearchNote[];
  contacts: NetworkingContact[];
  devActivities: DevActivityItem[];
  achievements: AchievementRecord[];
  activityHistory: ActivityLogEntry[];
  updatedAt: string;
}
