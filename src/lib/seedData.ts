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
          },
        ],
        education: [
          {
            id: 'edu-adv-1',
            degree: 'M.S. in Human-Computer Interaction',
            institution: 'Carnegie Mellon University',
            location: 'Pittsburgh, PA',
            startDate: '2015',
            endDate: '2017',
            honors: '',
          },
        ],
        skills: [
          { id: 'ska-1', name: 'Product Discovery', category: 'Strategy', level: 'Core' },
          { id: 'ska-2', name: 'Org Design & Hiring', category: 'Leadership', level: 'Core' },
          { id: 'ska-3', name: 'Executive Storytelling', category: 'Leadership', level: 'Core' },
        ],
        projects: [],
        certifications: [],
        achievements: [
          {
            id: 'acha-1',
            title: 'Advised 2 Acquisitions ($45M+ Combined Exit)',
            context: 'Led product diligence and post-merger UX consolidation.',
            year: '2025',
          },
        ],
        languages: [{ id: 'langa-1', name: 'English', proficiency: 'Native' }],
        updatedAt: now,
      },
    ],
    activeResumeId: primaryId,
    portfolio: {
      displayName: 'Elena Vance',
      headline: 'Principal Product Strategist crafting calm, high-precision systems for finance and architecture.',
      bio: 'Over the past nine years, I have led product strategy and design systems for institutional software, translating complex workflows into legible, enduring digital craft.',
      location: 'San Francisco, CA',
      email: 'elena.vance@careercraft.local',
      website: 'https://elenavance.studio',
      avatarUrl: '/src/assets/images/avatar_profile_sample_1797395805621.jpg',
      layout: 'editorial',
      accent: 'burgundy',
      surface: 'ivory',
      showSkills: true,
      showAchievements: true,
      projects: [
        {
          id: 'pproj-1',
          title: 'Elemental Architectural Monograph',
          category: 'Design Systems',
          year: '2026',
          summary: 'Modular spatial documentation & component grammar built for architectural engineering practices.',
          outcome: 'Reduced spec review cycles by 41% across 120 studios.',
          imageUrl: '/src/assets/images/portfolio_case_architecture_1797395804206.jpg',
          liveUrl: 'https://elenavance.studio/elemental',
          featured: true,
          tags: ['Design Systems', 'Typography', 'Research'],
        },
        {
          id: 'pproj-2',
          title: 'Arcadia Institutional Identity & Treasury',
          category: 'Fintech Product',
          year: '2025',
          summary: 'End-to-end editorial identity and reporting workstation for private wealth stewardship.',
          outcome: '42,000 active analysts · 99.4% task completion benchmark.',
          imageUrl: '/src/assets/images/portfolio_case_fintech_1797395802020.jpg',
          liveUrl: 'https://elenavance.studio/arcadia',
          featured: true,
          tags: ['Fintech', 'Brand Craft', 'Product Strategy'],
        },
      ],
      skills: [
        'Product Strategy',
        'Design Systems',
        'Editorial Typography',
        'WCAG AA Accessibility',
        'TypeScript Prototyping',
        'Executive Alignment',
      ],
      achievements: [
        {
          id: 'pach-1',
          title: 'Enterprise Design Craft Keynote',
          detail: 'Main-stage presentation on calm precision in high-density financial products.',
          year: '2025',
        },
        {
          id: 'pach-2',
          title: 'CPACC Accessibility Credential',
          detail: 'Certified by the International Association of Accessibility Professionals.',
          year: '2024',
        },
      ],
      updatedAt: now,
    },
    customQuestions: [],
    interviewSessions: [
      {
        id: 'int-1',
        questionId: 'tech-1',
        questionPrompt:
          'Walk through an architecture or technical decision you owned that required trading off delivery speed against long-term maintainability.',
        category: 'technical',
        answerText:
          'At Atelier Financial, our Q2 release deadline conflicted with rebuilding our table virtualization layer. I proposed shipping a scoped, schema-typed adapter first while isolating the grid interface so we could swap the rendering engine in Q3 without touching downstream product views.',
        durationSeconds: 164,
        targetSeconds: 180,
        rubric: { clarity: 5, structure: 4, depth: 5, relevance: 5 },
        reflectionNotes: 'Strong framing of the adapter boundary. Next time quantify the exact QA hours saved.',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      },
      {
        id: 'int-2',
        questionId: 'beh-1',
