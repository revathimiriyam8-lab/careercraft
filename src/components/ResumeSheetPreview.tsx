import React from 'react';
import { ResumeData, ResumeSectionKey } from '../types/career';
import { sanitizeExternalUrl } from '../lib/validation';

interface ResumeSheetPreviewProps {
  resume: ResumeData;
  compact?: boolean;
  includeContact?: boolean;
}

const SECTION_LABELS: Record<ResumeSectionKey, string> = {
  summary: 'Professional Summary',
  experience: 'Work Experience',
  education: 'Education',
  skills: 'Skills & Capabilities',
  projects: 'Selected Projects',
  certifications: 'Certifications',
  achievements: 'Achievements',
  languages: 'Languages',
};

export const ResumeSheetPreview: React.FC<ResumeSheetPreviewProps> = ({
  resume,
  compact = false,
  includeContact = true,
}) => {
  const isBurgundy = resume.template === 'editorial-burgundy';
  const isIvory = resume.template === 'ivory-classic';

  const sheetBg = isIvory ? 'bg-[#FAF7F2]' : 'bg-white';
  const accentText = isBurgundy
    ? 'text-[#6B1D2F]'
    : isIvory
    ? 'text-[#8A692E]'
    : 'text-slate-800';
  const ruleBorder = isBurgundy
    ? 'border-[#B6914D]'
    : isIvory
    ? 'border-[#B6914D]'
    : 'border-slate-300';
  const headingStyle = isBurgundy
    ? 'font-editorial text-[#1F181A]'
    : isIvory
    ? 'font-editorial text-[#1F181A]'
    : 'font-sans tracking-tight text-slate-900';

  const contactItems = includeContact
    ? [
        resume.personal.email,
        resume.personal.phone,
        resume.personal.location,
        resume.personal.website,
        resume.personal.linkedin,
      ].filter(Boolean)
    : [];

  const renderSection = (key: ResumeSectionKey) => {
    switch (key) {
      case 'summary':
        if (!resume.summary.trim()) return null;
        return (
          <section key={key} className="space-y-1.5">
            <h3 className={`text-[11px] font-semibold uppercase tracking-[0.14em] border-b border-[#E5DDD0] pb-1 ${accentText}`}>
              {SECTION_LABELS[key]}
            </h3>
            <p className={`${compact ? 'text-[12px]' : 'text-[13px]'} leading-relaxed text-[#2C2325]`}>
              {resume.summary}
            </p>
          </section>
        );

      case 'experience':
        if (resume.experience.length === 0) return null;
        return (
          <section key={key} className="space-y-2.5">
            <h3 className={`text-[11px] font-semibold uppercase tracking-[0.14em] border-b border-[#E5DDD0] pb-1 ${accentText}`}>
              {SECTION_LABELS[key]}
            </h3>
            <div className="space-y-3">
              {resume.experience.map((exp) => (
                <div key={exp.id} className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className={`${compact ? 'text-[12.5px]' : 'text-[13.5px]'} font-semibold text-[#1F181A]`}>
                      {exp.role || 'Role'} <span className="font-normal text-[#5B4E51]">· {exp.company || 'Company'}</span>
                    </div>
                    <div className="font-mono text-[11px] tabular-nums text-[#5B4E51]">
                      {[exp.location, `${exp.startDate || ''} – ${exp.current ? 'Present' : exp.endDate || ''}`.trim()]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                  </div>
                  {exp.highlights.filter((h) => h.trim()).length > 0 && (
                    <ul className="list-disc pl-4 space-y-1">
                      {exp.highlights
                        .filter((h) => h.trim())
                        .map((h, i) => (
                          <li key={i} className={`${compact ? 'text-[11.5px]' : 'text-[12.5px]'} leading-snug text-[#2C2325]`}>
                            {h}
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        );

      case 'education':
        if (resume.education.length === 0) return null;
        return (
          <section key={key} className="space-y-2">
            <h3 className={`text-[11px] font-semibold uppercase tracking-[0.14em] border-b border-[#E5DDD0] pb-1 ${accentText}`}>
              {SECTION_LABELS[key]}
            </h3>
            <div className="space-y-2">
              {resume.education.map((edu) => (
                <div key={edu.id} className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className={`${compact ? 'text-[12px]' : 'text-[13px]'} font-semibold text-[#1F181A]`}>
                      {edu.degree}
                    </div>
                    <div className="text-[12px] text-[#5B4E51]">
                      {edu.institution}
                      {edu.honors ? ` · ${edu.honors}` : ''}
                    </div>
                  </div>
                  <div className="font-mono text-[11px] tabular-nums text-[#5B4E51]">
                    {[edu.location, [edu.startDate, edu.endDate].filter(Boolean).join('–')].filter(Boolean).join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'skills':
        if (resume.skills.length === 0) return null;
        return (
          <section key={key} className="space-y-1.5">
            <h3 className={`text-[11px] font-semibold uppercase tracking-[0.14em] border-b border-[#E5DDD0] pb-1 ${accentText}`}>
              {SECTION_LABELS[key]}
            </h3>
            <p className={`${compact ? 'text-[11.5px]' : 'text-[12.5px]'} leading-relaxed text-[#2C2325]`}>
              {resume.skills.map((s) => `${s.name} (${s.level})`).join(' · ')}
            </p>
          </section>
        );

      case 'projects':
        if (resume.projects.length === 0) return null;
        return (
          <section key={key} className="space-y-2">
            <h3 className={`text-[11px] font-semibold uppercase tracking-[0.14em] border-b border-[#E5DDD0] pb-1 ${accentText}`}>
              {SECTION_LABELS[key]}
            </h3>
            <div className="space-y-2">
              {resume.projects.map((p) => {
                const safeHref = sanitizeExternalUrl(p.url);
                return (
                  <div key={p.id} className="space-y-0.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className={`${compact ? 'text-[12px]' : 'text-[13px]'} font-semibold text-[#1F181A]`}>
                        {p.name}
                        {p.role ? <span className="font-normal text-[#5B4E51]"> · {p.role}</span> : null}
                      </span>
                      {safeHref && (
                        <span className="font-mono text-[10.5px] text-[#5B4E51]">{p.url}</span>
                      )}
                    </div>
                    {p.summary && (
                      <p className={`${compact ? 'text-[11.5px]' : 'text-[12.5px]'} text-[#2C2325]`}>{p.summary}</p>
                    )}
                    {p.impact && (
                      <p className={`text-[11.5px] font-medium ${accentText}`}>Outcome: {p.impact}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );

      case 'certifications':
        if (resume.certifications.length === 0) return null;
        return (
          <section key={key} className="space-y-1.5">
            <h3 className={`text-[11px] font-semibold uppercase tracking-[0.14em] border-b border-[#E5DDD0] pb-1 ${accentText}`}>
              {SECTION_LABELS[key]}
            </h3>
            <ul className="space-y-1">
              {resume.certifications.map((c) => (
                <li key={c.id} className="text-[12px] text-[#2C2325]">
                  <span className="font-medium text-[#1F181A]">{c.name}</span> · {c.issuer}
                  {c.year ? ` (${c.year})` : ''}
                  {c.credentialId ? ` · ID: ${c.credentialId}` : ''}
                </li>
              ))}
            </ul>
          </section>
        );

      case 'achievements':
        if (resume.achievements.length === 0) return null;
        return (
          <section key={key} className="space-y-1.5">
            <h3 className={`text-[11px] font-semibold uppercase tracking-[0.14em] border-b border-[#E5DDD0] pb-1 ${accentText}`}>
              {SECTION_LABELS[key]}
            </h3>
            <ul className="space-y-1">
              {resume.achievements.map((a) => (
                <li key={a.id} className="text-[12px] text-[#2C2325]">
                  <span className="font-medium text-[#1F181A]">{a.title}</span>
                  {a.year ? ` (${a.year})` : ''} — {a.context}
                </li>
              ))}
            </ul>
          </section>
        );

      case 'languages':
        if (resume.languages.length === 0) return null;
        return (
          <section key={key} className="space-y-1.5">
            <h3 className={`text-[11px] font-semibold uppercase tracking-[0.14em] border-b border-[#E5DDD0] pb-1 ${accentText}`}>
              {SECTION_LABELS[key]}
            </h3>
            <p className="text-[12px] text-[#2C2325]">
              {resume.languages.map((l) => `${l.name} (${l.proficiency})`).join(' · ')}
            </p>
          </section>
        );
    }
  };

  return (
    <div
      className={`${sheetBg} border border-[#E5DDD0] shadow-sm rounded-lg ${
        compact ? 'p-6 space-y-4' : 'p-8 md:p-10 space-y-5'
      } text-[#1F181A]`}
    >
      <header className={`border-b-2 ${ruleBorder} pb-4 space-y-1.5`}>
        <h2 className={`${compact ? 'text-2xl' : 'text-3xl'} font-semibold leading-tight ${headingStyle}`}>
          {resume.personal.fullName || 'Your Name'}
        </h2>
        {resume.personal.jobTitle && (
          <p className={`text-sm font-medium ${accentText}`}>{resume.personal.jobTitle}</p>
        )}
        {contactItems.length > 0 && (
          <p className="text-[11.5px] text-[#5B4E51] leading-relaxed">
            {contactItems.join(' · ')}
          </p>
        )}
      </header>

      <div className="space-y-4">
        {resume.sectionOrder.map((key) => renderSection(key))}
      </div>
    </div>
  );
};
