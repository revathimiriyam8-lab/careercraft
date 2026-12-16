import { UserProfile, UserWorkspaceData } from '../types/career';
import { DEFAULT_SECTION_ORDER } from './validation';

export const DEMO_ACCOUNT_EMAIL = 'elena.vance@careercraft.local';
export const DEMO_ACCOUNT_PASSWORD = 'CraftUser2026!';

export function createEmptyWorkspace(user: Pick<UserProfile, 'id' | 'fullName' | 'email' | 'targetRole' | 'location'>): UserWorkspaceData {
  const now = new Date().toISOString();
  const resumeId = `res_${Date.now()}`;
  return {
    userId: user.id,
    resumes: [
      {
        id: resumeId,
        title: `${user.fullName} — Primary Resume`,
        template: 'editorial-burgundy',
        sectionOrder: [...DEFAULT_SECTION_ORDER],
        personal: {
          fullName: user.fullName,
          jobTitle: user.targetRole || 'Product & Strategy Professional',
          email: user.email,
          phone: '',
          location: user.location || '',
          website: '',
          linkedin: '',
        },
        summary: '',
        experience: [],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
        achievements: [],
        languages: [],
        updatedAt: now,
      },
    ],
    activeResumeId: resumeId,
    portfolio: {
      displayName: user.fullName,
      headline: user.targetRole || 'Crafting thoughtful digital products and measurable outcomes.',
      bio: '',
      location: user.location || '',
      email: user.email,
      website: '',
      avatarUrl: '',
      layout: 'editorial',
      accent: 'burgundy',
      surface: 'ivory',
      showSkills: true,
      showAchievements: true,
      projects: [],
      skills: [],
      achievements: [],
      updatedAt: now,
    },
    customQuestions: [],
    interviewSessions: [],
    skillAssessments: [],
    roadmapMilestones: [],
    learningGoals: [],
    applications: [],
    companyNotes: [],
    contacts: [],
    devActivities: [],
    achievements: [],
    activityHistory: [
      {
        id: `act_${Date.now()}`,
        area: 'Account',
        action: 'Created local CareerCraft Studio workspace',
        timestamp: now,
      },
    ],
    updatedAt: now,
  };
}

export function createSampleWorkspace(userId: string): UserWorkspaceData {
  const now = new Date().toISOString();
  const primaryId = 'res_elena_principal';
  const conciseId = 'res_elena_advisory';

  return {
    userId,
    resumes: [
      {
        id: primaryId,
        title: 'Principal Product Designer — 2026',
        template: 'editorial-burgundy',
        sectionOrder: [...DEFAULT_SECTION_ORDER],
        personal: {
          fullName: 'Elena Vance',
          jobTitle: 'Principal Product Strategist & Design Systems Lead',
          email: 'elena.vance@careercraft.local',
          phone: '+1 (415) 890-4421',
          location: 'San Francisco, CA',
          website: 'https://elenavance.studio',
          linkedin: 'https://linkedin.com/in/elenavance',
        },
        summary:
          'Product strategist and design systems architect with 9+ years leading cross-functional teams across fintech, enterprise workflows, and editorial digital platforms. Known for aligning executive product vision with rigorous usability metrics and scalable front-end architecture.',
        experience: [
          {
            id: 'exp-1',
            role: 'Principal Product Designer',
            company: 'Atelier Financial Systems',
            location: 'San Francisco, CA',
            startDate: '2023-03',
            endDate: '',
            current: true,
            highlights: [
              'Architected a unified treasury reporting workspace adopted by 42,000 institutional analysts, reducing reconciliation time by 38%.',
              'Established an accessible token-driven component architecture across 4 product squads, cutting UI regression defects by 54%.',
              'Partnered with VP of Product and Engineering to define the 18-month self-serve onboarding roadmap (+22% activation in Q3).',
