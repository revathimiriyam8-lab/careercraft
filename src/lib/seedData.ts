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
            ],
          },
          {
            id: 'exp-2',
            role: 'Senior Product Designer',
            company: 'Meridian Commerce',
            location: 'New York, NY',
            startDate: '2019-06',
            endDate: '2023-02',
            current: false,
            highlights: [
              'Redesigned B2B checkout and multi-currency invoicing flows processing $180M+ in annual merchant volume.',
              'Conducted 60+ structured customer interviews and usability benchmarks to eliminate drop-off across mobile approvals.',
            ],
          },
        ],
        education: [
          {
            id: 'edu-1',
            degree: 'M.S. in Human-Computer Interaction',
            institution: 'Carnegie Mellon University',
            location: 'Pittsburgh, PA',
            startDate: '2015',
            endDate: '2017',
            honors: 'Graduate Merit Fellow',
          },
          {
            id: 'edu-2',
            degree: 'B.A. in Cognitive Science & Architecture',
            institution: 'University of California, Berkeley',
            location: 'Berkeley, CA',
            startDate: '2011',
            endDate: '2015',
            honors: 'Summa Cum Laude',
          },
        ],
        skills: [
          { id: 'sk-1', name: 'Design Systems Architecture', category: 'Craft', level: 'Core' },
          { id: 'sk-2', name: 'Product Strategy & Roadmapping', category: 'Strategy', level: 'Core' },
          { id: 'sk-3', name: 'WCAG AA Accessibility', category: 'Craft', level: 'Core' },
          { id: 'sk-4', name: 'TypeScript & React Prototyping', category: 'Technical', level: 'Proficient' },
          { id: 'sk-5', name: 'Mixed-Methods User Research', category: 'Research', level: 'Core' },
          { id: 'sk-6', name: 'Executive Stakeholder Alignment', category: 'Leadership', level: 'Core' },
        ],
        projects: [
          {
            id: 'proj-1',
            name: 'Meridian Ledger Monograph',
            role: 'Lead Architect',
            url: 'https://elenavance.studio/meridian',
            summary: 'Editorial financial reporting suite balancing dense tabular precision with calm typographic hierarchy.',
            impact: '38% faster analyst reconciliation across 14 enterprise pilots.',
          },
          {
            id: 'proj-2',
            name: 'Elemental Modular Design System',
            role: 'Creator & Maintainer',
            url: 'https://elenavance.studio/elemental',
            summary: 'Multi-brand token library and keyboard-first UI kit supporting strict contrast invariants.',
            impact: 'Adopted across 28 production views in 6 months.',
          },
        ],
        certifications: [
          {
            id: 'cert-1',
            name: 'IAAP Certified Professional in Accessibility Core Competencies (CPACC)',
            issuer: 'IAAP',
            year: '2024',
            credentialId: 'IAAP-88412',
          },
        ],
        achievements: [
          {
            id: 'ach-1',
            title: 'Keynote Speaker — Enterprise Design Craft Summit',
            context: 'Delivered main-stage talk on calm typography in high-density financial tools.',
            year: '2025',
          },
        ],
        languages: [
          { id: 'lang-1', name: 'English', proficiency: 'Native' },
          { id: 'lang-2', name: 'French', proficiency: 'Professional' },
        ],
        updatedAt: now,
      },
      {
        id: conciseId,
        title: 'Product Advisory & Fractional VP — Concise',
        template: 'ivory-classic',
        sectionOrder: ['summary', 'experience', 'achievements', 'skills', 'education', 'projects', 'certifications', 'languages'],
        personal: {
          fullName: 'Elena Vance',
          jobTitle: 'Product Strategy Advisor & Design Executive',
          email: 'elena.vance@careercraft.local',
          phone: '+1 (415) 890-4421',
          location: 'San Francisco, CA',
          website: 'https://elenavance.studio',
          linkedin: 'https://linkedin.com/in/elenavance',
        },
        summary:
          'Advisory partner to Series A–C founders on product positioning, design leadership hiring, and scalable interface architecture.',
        experience: [
          {
            id: 'exp-adv-1',
            role: 'Independent Product Advisor',
            company: 'Vance Advisory Practice',
            location: 'Remote / SF',
            startDate: '2024-01',
            endDate: '',
            current: true,
            highlights: [
              'Guided 5 Series A startups through core workflow redesigns prior to institutional Series B raises.',
              'Built interview rubrics and leveling frameworks used to hire 14 senior product designers.',
            ],
