import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import { createSampleWorkspace } from '../lib/seedData';
import { ResumeTemplateId } from '../types/career';
import { ResumeSheetPreview } from './ResumeSheetPreview';

interface LandingPageProps {
  onOpenAuth: (mode: 'login' | 'register') => void;
  onQuickDemo: () => void;
}

const FAQ_ITEMS = [
  {
    q: 'Where are my resumes, portfolio, and career notes stored?',
    a: 'All records are stored locally inside your browser using IndexedDB and LocalStorage. No external cloud database, third-party API, or remote server receives your career data.',
  },
  {
    q: 'What are the limitations of local authentication?',
    a: 'Local accounts exist strictly on this browser and device. Clearing browser site data deletes local accounts and workspaces, and passwords cannot be reset via email—so we recommend exporting regular JSON backups from Account Settings.',
  },
  {
    q: 'What formats can I export from CareerCraft?',
    a: 'You can export publication-ready Resume PDFs, Resume JSON files (for re-importing and editing), Portfolio Monographs as PDF, standalone Portfolio HTML websites, Job Application CSV spreadsheets, and full Workspace JSON backups.',
  },
  {
    q: 'Does CareerCraft connect to external job boards?',
    a: 'No. The Job Application Tracker, Company Research Notebook, and Networking Contact Manager are private personal ledgers that you manage intentionally without external scraping or unverified portal feeds.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenAuth, onQuickDemo }) => {
  const [previewTemplate, setPreviewTemplate] = useState<ResumeTemplateId>('editorial-burgundy');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [case1Failed, setCase1Failed] = useState(false);
  const [case2Failed, setCase2Failed] = useState(false);

  const sampleResume = useMemo(() => {
    const sample = createSampleWorkspace('landing-preview');
    const base = sample.resumes[0];
    return {
      ...base,
      template: previewTemplate,
      experience: base.experience.slice(0, 1),
      projects: base.projects.slice(0, 1),
    };
  }, [previewTemplate]);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F181A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#E5DDD0]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-editorial text-xl font-bold tracking-tight text-[#6B1D2F] whitespace-nowrap shrink-0"
          >
            CareerCraft
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5B4E51]">
            <a href="#resumes" className="hover:text-[#1F181A] transition-colors whitespace-nowrap shrink-0">
              Resumes
            </a>
            <a href="#portfolio" className="hover:text-[#1F181A] transition-colors whitespace-nowrap shrink-0">
              Portfolio
            </a>
            <a href="#interviews" className="hover:text-[#1F181A] transition-colors whitespace-nowrap shrink-0">
              Interviews
            </a>
            <a href="#planning" className="hover:text-[#1F181A] transition-colors whitespace-nowrap shrink-0">
              Planning
            </a>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="hover:text-[#6B1D2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Login
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="md:hidden px-3 py-2 text-sm font-medium text-[#6B1D2F] hover:bg-[#F3EDE2] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-4 py-2 text-sm font-medium text-[#FAF7F2] bg-[#6B1D2F] hover:bg-[#4A111F] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Split */}
        <section className="max-w-[1200px] mx-auto px-6 pt-12 pb-10 lg:pt-16 lg:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8 py-2">
              <div className="space-y-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A692E]">
                  Career Development Studio
                </p>
                <h1
                  className="font-editorial font-semibold text-[#1F181A] leading-[1.08]"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)', textWrap: 'balance' }}
                >
                  Build Your Career. Showcase Your Potential.
                </h1>
                <p className="text-base md:text-lg text-[#5B4E51] leading-relaxed max-w-xl">
                  Craft structured resumes with PDF export, curate bespoke portfolio monographs, rehearse timed technical and behavioral interviews, and organize every stage of your career plan—privately inside your browser.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#FAF7F2] bg-[#6B1D2F] hover:bg-[#4A111F] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="px-6 py-3 text-sm font-semibold text-[#1F181A] bg-white border border-[#E5DDD0] hover:border-[#B6914D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={onQuickDemo}
                    className="px-4 py-3 text-sm font-medium text-[#6B1D2F] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open Sample Studio
                  </button>
                </div>
                <p className="text-xs text-[#5B4E51] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#8A692E] shrink-0" />
                  <span>Stored locally in IndexedDB and LocalStorage. No external servers, API keys, or tracking.</span>
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-[#E5DDD0] bg-[#F3EDE2]">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_career_atelier_1797395804929.jpg"
                    alt="CareerCraft executive desk with bound ivory portfolio, burgundy leather binder, and brass pen"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full min-h-[300px] flex flex-col items-center justify-center p-8 text-center bg-[#4A111F] text-[#FAF7F2]">
                    <p className="font-editorial text-2xl">CareerCraft Atelier</p>
                    <p className="text-sm text-[#D6B97D] mt-2">Resume, Portfolio &amp; Career Architecture</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-column summary strip below hero split */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 border-y border-[#E5DDD0] divide-y lg:divide-y-0 lg:divide-x divide-[#E5DDD0]">
            {[
              { metric: '3 Templates', label: 'Live Resume Layouts & PDF Export' },
              { metric: '3 Layouts', label: 'Portfolio Themes & HTML Export' },
              { metric: '18+ Prompts', label: 'Timed Technical, HR & Behavioral Bank' },
              { metric: '100% Local', label: 'IndexedDB Persistence & JSON Backup' },
            ].map((item) => (
              <div key={item.metric} className="py-5 px-4 lg:px-6">
                <div className="font-editorial text-2xl font-semibold text-[#6B1D2F] tabular-nums">{item.metric}</div>
                <div className="text-xs text-[#5B4E51] mt-1">{item.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Resume Previews Section */}
        <section id="resumes" className="bg-[#F3EDE2]/65 border-y border-[#E5DDD0] py-16">
          <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A692E]">
                  01. Resume Studio
                </p>
                <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-[#1F181A]" style={{ textWrap: 'balance' }}>
                  Structured authoring with instant PDF &amp; JSON export.
                </h2>
                <p className="text-sm md:text-base text-[#5B4E51] leading-relaxed">
                  Author personal details, summaries, work history, education, skills, projects, certifications, achievements, and languages. Reorder sections freely, preview across three editorial templates, and import saved JSON drafts anytime.
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-[#5B4E51]">Preview Resume Template</p>
                <div className="inline-flex flex-wrap gap-1.5 p-1 bg-white border border-[#E5DDD0] rounded-lg">
                  {(
                    [
                      { id: 'editorial-burgundy', label: 'Editorial Burgundy' },
                      { id: 'ivory-classic', label: 'Ivory Classic' },
                      { id: 'executive-slate', label: 'Executive Slate' },
                    ] as { id: ResumeTemplateId; label: string }[]
                  ).map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setPreviewTemplate(tpl.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        previewTemplate === tpl.id
                          ? 'bg-[#6B1D2F] text-[#FAF7F2]'
                          : 'text-[#5B4E51] hover:text-[#1F181A]'
                      }`}
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="px-5 py-2.5 text-sm font-medium text-[#6B1D2F] bg-white border border-[#B6914D] hover:bg-[#FAF7F2] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Create Your Resume
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <ResumeSheetPreview resume={sampleResume} compact />
            </div>
          </div>
        </section>

        {/* Portfolio Demonstrations */}
        <section id="portfolio" className="max-w-[1200px] mx-auto px-6 py-16 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A692E]">
                02. Portfolio Showcase
              </p>
              <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-[#1F181A]" style={{ textWrap: 'balance' }}>
                Curate case studies, metrics, and standalone web exports.
              </h2>
            </div>
            <p className="text-sm text-[#5B4E51] max-w-md">
              Upload local project imagery, switch between Bento, Editorial, or Minimalist grids, and export your portfolio as an HTML site, PDF monograph, or JSON archive.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <article className="bg-white border border-[#E5DDD0] rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#F3EDE2] overflow-hidden">
                {!case1Failed ? (
                  <img
                    src="/src/assets/images/portfolio_case_architecture_1797395804206.jpg"
                    alt="Elemental architectural design monograph spread"
                    referrerPolicy="no-referrer"
                    onError={() => setCase1Failed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#F3EDE2] text-[#6B1D2F] font-editorial text-xl">
                    Elemental Design Monograph
                  </div>
                )}
              </div>
              <div className="p-6 space-y-2.5 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="text-xs text-[#8A692E] font-medium">
                    Design Systems <span aria-hidden="true">·</span> 2026 <span aria-hidden="true">·</span> Editorial Layout
                  </div>
                  <h3 className="font-editorial text-2xl font-semibold text-[#1F181A]">
                    Elemental Architectural Monograph
                  </h3>
                  <p className="text-sm text-[#5B4E51] leading-relaxed">
                    Modular spatial documentation and component grammar engineered for clarity across multi-disciplinary teams.
                  </p>
                </div>
                <p className="text-xs font-semibold text-[#6B1D2F] pt-3 border-t border-[#E5DDD0] tabular-nums">
                  Measured Impact: -41% Spec Review Cycles across 120 Studios
                </p>
              </div>
            </article>

            <article className="bg-white border border-[#E5DDD0] rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#F3EDE2] overflow-hidden">
                {!case2Failed ? (
                  <img
                    src="/src/assets/images/portfolio_case_fintech_1797395802020.jpg"
                    alt="Arcadia institutional brand stationery and product case study"
                    referrerPolicy="no-referrer"
                    onError={() => setCase2Failed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#F3EDE2] text-[#6B1D2F] font-editorial text-xl">
                    Arcadia Institutional Treasury
                  </div>
                )}
              </div>
              <div className="p-6 space-y-2.5 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="text-xs text-[#8A692E] font-medium">
                    Fintech Product <span aria-hidden="true">·</span> 2025 <span aria-hidden="true">·</span> Bento Showcase
                  </div>
                  <h3 className="font-editorial text-2xl font-semibold text-[#1F181A]">
                    Arcadia Institutional Identity &amp; Treasury
                  </h3>
                  <p className="text-sm text-[#5B4E51] leading-relaxed">
                    End-to-end editorial identity and reporting workstation for private wealth stewardship and executive reporting.
                  </p>
                </div>
                <p className="text-xs font-semibold text-[#6B1D2F] pt-3 border-t border-[#E5DDD0] tabular-nums">
                  Measured Impact: 42,000 Active Analysts · 99.4% Task Completion
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* Interview Prep & Career Planning Capabilities */}
        <section id="interviews" className="bg-[#3E111C] text-[#FAF7F2] py-16">
          <div className="max-w-[1200px] mx-auto px-6 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-7 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D6B97D]">
                  03. Interview &amp; Career Architecture
                </p>
                <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-[#FAF7F2]" style={{ textWrap: 'balance' }}>
                  Deliberate interview rehearsal and long-horizon planning.
                </h2>
              </div>
              <p className="lg:col-span-5 text-sm text-[#FAF7F2]/80 leading-relaxed">
                Practice under realistic timeboxes, score your own responses against a structured 4-dimension rubric, and manage every job application, skill gap, and mentor relationship in one calm workspace.
              </p>
            </div>

            <div id="planning" className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  num: '01.',
                  title: 'Technical, HR & Behavioral Practice Studio',
                  body: 'Filter 18+ calibrated prompts or write custom company questions. Run 2-, 3-, or 5-minute countdown timers alongside an uncluttered answer drafting pane.',
                },
                {
                  num: '02.',
                  title: 'Rubric Self-Evaluation & Progress Logs',
                  body: 'Rate Clarity, Structure, Depth, and Relevance (1–5) after every rehearsal, save reflection notes, and inspect your historical scoring trends.',
                },
                {
                  num: '03.',
                  title: 'Skill Matrix, Roadmap & Learning Goals',
                  body: 'Benchmark current vs. target proficiency across competencies, map 0–3 month through 3-year milestones, and track active study resources.',
                },
                {
                  num: '04.',
                  title: 'Private Application, Company & Contact Ledger',
                  body: 'Manage pipeline stages from Saved to Offer, record company research dossiers, log networking follow-ups, and export clean CSV summaries.',
                },
              ].map((card) => (
                <div
                  key={card.num}
                  className="bg-[#4A111F] border border-[#D6B97D]/25 rounded-xl p-6 space-y-2.5"
                >
                  <div className="font-mono text-xs text-[#D6B97D]">{card.num}</div>
                  <h3 className="font-editorial text-xl font-semibold text-[#FAF7F2]">{card.title}</h3>
                  <p className="text-sm text-[#FAF7F2]/80 leading-relaxed">{card.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="max-w-[900px] mx-auto px-6 py-16 space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A692E]">
              Questions &amp; Privacy Transparency
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[#1F181A]">
              How CareerCraft handles your data
            </h2>
          </div>

          <div className="divide-y divide-[#E5DDD0] border-y border-[#E5DDD0]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 text-left py-1 cursor-pointer"
                  >
                    <span className="text-base font-semibold text-[#1F181A]">{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#6B1D2F] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#5B4E51] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm text-[#5B4E51] leading-relaxed pr-8">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E5DDD0] bg-[#F3EDE2]/60">
        <div className="max-w-[1200px] mx-auto px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="font-editorial text-lg font-bold text-[#6B1D2F]">CareerCraft</div>
            <p className="text-xs text-[#5B4E51]">
              Career Development Studio · Local IndexedDB &amp; Browser Storage · © {new Date().getFullYear()}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-sm text-[#5B4E51]">
            <a href="#resumes" className="hover:text-[#1F181A]">Resumes</a>
            <a href="#portfolio" className="hover:text-[#1F181A]">Portfolio</a>
            <a href="#interviews" className="hover:text-[#1F181A]">Interviews</a>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="font-medium text-[#6B1D2F] hover:underline cursor-pointer"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-4 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] hover:bg-[#4A111F] rounded-lg cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
