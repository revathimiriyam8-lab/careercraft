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
