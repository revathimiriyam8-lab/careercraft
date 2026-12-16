import { jsPDF } from 'jspdf';
import {
  JobApplication,
  PortfolioData,
  ResumeData,
  ResumeSectionKey,
  UserWorkspaceData,
} from '../types/career';
import { sanitizeExternalUrl, sanitizeImageSrc } from './validation';

function triggerDownload(filename: string, content: string | Blob, mimeType: string) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'export'
  );
}

export function exportResumeAsJson(resume: ResumeData): void {
  triggerDownload(
    `${slugify(resume.title || resume.personal.fullName)}-resume.json`,
    JSON.stringify(resume, null, 2),
    'application/json'
  );
}

export function exportPortfolioAsJson(portfolio: PortfolioData): void {
  triggerDownload(
    `${slugify(portfolio.displayName || 'portfolio')}-portfolio.json`,
    JSON.stringify(portfolio, null, 2),
    'application/json'
  );
}

export function exportWorkspaceBackup(workspace: UserWorkspaceData): void {
  triggerDownload(
    `careercraft-backup-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify(workspace, null, 2),
    'application/json'
  );
}

export function exportApplicationsCsv(applications: JobApplication[]): void {
  const headers = ['Company', 'Role', 'Location', 'Compensation', 'Stage', 'Applied Date', 'Follow-Up Date', 'Resume Version', 'URL', 'Notes'];
  const escapeCsv = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
  const rows = applications.map((app) =>
    [
      app.company,
      app.role,
      app.location,
      app.compensation,
      app.stage,
      app.appliedDate,
      app.followUpDate,
      app.resumeTitle,
      app.url,
      app.notes,
    ]
      .map(escapeCsv)
      .join(',')
  );
  triggerDownload(
    `careercraft-applications-${new Date().toISOString().slice(0, 10)}.csv`,
    [headers.join(','), ...rows].join('\n'),
    'text/csv;charset=utf-8'
  );
}

export function exportResumeAsPdf(resume: ResumeData, includeContact = true): void {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 52;

  const palette =
    resume.template === 'editorial-burgundy'
      ? { accent: [107, 29, 47] as [number, number, number], rule: [182, 145, 77] as [number, number, number], ink: [31, 24, 26] as [number, number, number], muted: [91, 78, 81] as [number, number, number] }
      : resume.template === 'ivory-classic'
      ? { accent: [138, 105, 46] as [number, number, number], rule: [182, 145, 77] as [number, number, number], ink: [31, 24, 26] as [number, number, number], muted: [91, 78, 81] as [number, number, number] }
      : { accent: [30, 41, 59] as [number, number, number], rule: [148, 163, 184] as [number, number, number], ink: [15, 23, 42] as [number, number, number], muted: [71, 85, 105] as [number, number, number] };

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const drawWrapped = (text: string, fontSize: number, color: [number, number, number], fontStyle: 'normal' | 'bold' | 'italic' = 'normal', indent = 0, lineHeight = 1.38) => {
    if (!text.trim()) return;
    doc.setFont('helvetica', fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxWidth - indent) as string[];
    for (const line of lines) {
      ensureSpace(fontSize * lineHeight + 2);
      doc.text(line, margin + indent, y);
      y += fontSize * lineHeight;
    }
  };

  // Header
  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...palette.ink);
  doc.text(resume.personal.fullName || 'Untitled Resume', margin, y);
  y += 22;

  if (resume.personal.jobTitle) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...palette.accent);
    doc.text(resume.personal.jobTitle, margin, y);
    y += 16;
  }

  if (includeContact) {
    const contactParts = [
      resume.personal.email,
      resume.personal.phone,
      resume.personal.location,
      resume.personal.website,
      resume.personal.linkedin,
    ].filter(Boolean);

    if (contactParts.length > 0) {
      drawWrapped(contactParts.join('  ·  '), 9, palette.muted, 'normal', 0, 1.35);
      y += 4;
    }
  }

  doc.setDrawColor(...palette.rule);
  doc.setLineWidth(1.2);
  doc.line(margin, y, pageWidth - margin, y);
  y += 18;

  const drawSectionHeading = (title: string) => {
    ensureSpace(34);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...palette.accent);
    doc.text(title.toUpperCase(), margin, y);
    y += 5;
    doc.setDrawColor(229, 221, 208);
    doc.setLineWidth(0.75);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
  };

  const renderSection = (key: ResumeSectionKey) => {
    switch (key) {
      case 'summary':
        if (!resume.summary.trim()) return;
        drawSectionHeading('Professional Summary');
        drawWrapped(resume.summary, 10, palette.ink);
        y += 10;
        break;

      case 'experience':
        if (resume.experience.length === 0) return;
        drawSectionHeading('Work Experience');
        for (const exp of resume.experience) {
          ensureSpace(44);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(10.5);
          doc.setTextColor(...palette.ink);
          doc.text(`${exp.role} — ${exp.company}`, margin, y);
          const dateLabel = `${exp.startDate || ''} – ${exp.current ? 'Present' : exp.endDate || ''}`.trim();
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9);
          doc.setTextColor(...palette.muted);
          doc.text([exp.location, dateLabel].filter(Boolean).join(' · '), pageWidth - margin, y, { align: 'right' });
          y += 14;
          for (const h of exp.highlights) {
            if (h.trim()) {
              drawWrapped(`•  ${h.trim()}`, 9.5, palette.ink, 'normal', 8, 1.35);
            }
          }
          y += 8;
        }
        break;

      case 'education':
        if (resume.education.length === 0) return;
        drawSectionHeading('Education');
        for (const edu of resume.education) {
          ensureSpace(32);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(10);
          doc.setTextColor(...palette.ink);
          doc.text(`${edu.degree} — ${edu.institution}`, margin, y);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9);
          doc.setTextColor(...palette.muted);
          doc.text([edu.location, `${edu.startDate} – ${edu.endDate}`].filter(Boolean).join(' · '), pageWidth - margin, y, { align: 'right' });
          y += 14;
          if (edu.honors) {
            drawWrapped(edu.honors, 9.2, palette.muted, 'italic', 0, 1.3);
          }
          y += 6;
        }
        break;

      case 'skills':
        if (resume.skills.length === 0) return;
        drawSectionHeading('Skills & Capabilities');
        drawWrapped(
          resume.skills.map((s) => `${s.name} (${s.level})`).join('  ·  '),
          9.5,
          palette.ink,
          'normal',
          0,
          1.45
        );
        y += 10;
        break;

      case 'projects':
        if (resume.projects.length === 0) return;
        drawSectionHeading('Selected Projects');
        for (const p of resume.projects) {
          ensureSpace(36);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(10);
          doc.setTextColor(...palette.ink);
          doc.text([p.name, p.role].filter(Boolean).join(' — '), margin, y);
          y += 13;
          if (p.summary) drawWrapped(p.summary, 9.5, palette.ink);
          if (p.impact) drawWrapped(`Outcome: ${p.impact}`, 9.2, palette.accent, 'bold');
          y += 6;
        }
        break;

      case 'certifications':
        if (resume.certifications.length === 0) return;
        drawSectionHeading('Certifications');
        for (const cert of resume.certifications) {
          drawWrapped(
            `${cert.name} · ${cert.issuer}${cert.year ? ` (${cert.year})` : ''}${cert.credentialId ? ` · ID: ${cert.credentialId}` : ''}`,
            9.5,
            palette.ink
          );
        }
        y += 8;
        break;

      case 'achievements':
        if (resume.achievements.length === 0) return;
        drawSectionHeading('Achievements & Recognition');
        for (const a of resume.achievements) {
          drawWrapped(`${a.title}${a.year ? ` (${a.year})` : ''} — ${a.context}`, 9.5, palette.ink);
        }
        y += 8;
        break;

      case 'languages':
        if (resume.languages.length === 0) return;
        drawSectionHeading('Languages');
        drawWrapped(
          resume.languages.map((l) => `${l.name} (${l.proficiency})`).join('  ·  '),
          9.5,
          palette.ink
        );
        y += 8;
        break;
    }
  };

  for (const key of resume.sectionOrder) {
    renderSection(key);
  }

  doc.save(`${slugify(resume.title || resume.personal.fullName)}-resume.pdf`);
}

export function exportPortfolioAsPdf(portfolio: PortfolioData): void {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 56;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  doc.setFont('times', 'bold');
  doc.setFontSize(24);
  doc.setTextColor(31, 24, 26);
  doc.text(portfolio.displayName || 'Portfolio', margin, y);
  y += 22;

  if (portfolio.headline) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(107, 29, 47);
    const lines = doc.splitTextToSize(portfolio.headline, maxWidth) as string[];
    doc.text(lines, margin, y);
    y += lines.length * 15 + 6;
  }

  const meta = [portfolio.location, portfolio.email, portfolio.website].filter(Boolean).join('  ·  ');
  if (meta) {
    doc.setFontSize(9.5);
    doc.setTextColor(91, 78, 81);
    doc.text(meta, margin, y);
    y += 16;
  }

  doc.setDrawColor(182, 145, 77);
  doc.setLineWidth(1);
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;

  if (portfolio.bio) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(31, 24, 26);
    const bioLines = doc.splitTextToSize(portfolio.bio, maxWidth) as string[];
    doc.text(bioLines, margin, y);
    y += bioLines.length * 14 + 18;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(107, 29, 47);
  doc.text('SELECTED WORK', margin, y);
  y += 16;

  for (const proj of portfolio.projects) {
    ensureSpace(72);
    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(31, 24, 26);
    doc.text(`${proj.title} (${proj.year})`, margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(138, 105, 46);
    doc.text([proj.category, ...proj.tags].filter(Boolean).join(' · '), margin, y);
    y += 14;
    doc.setFontSize(10);
    doc.setTextColor(31, 24, 26);
    const sumLines = doc.splitTextToSize(proj.summary, maxWidth) as string[];
    doc.text(sumLines, margin, y);
    y += sumLines.length * 13.5 + 4;
    if (proj.outcome) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(107, 29, 47);
      doc.text(`Impact: ${proj.outcome}`, margin, y);
      y += 14;
    }
    const safeProjectUrl = sanitizeExternalUrl(proj.liveUrl);
    if (safeProjectUrl) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(91, 78, 81);
      doc.text(safeProjectUrl, margin, y);
      y += 12;
    }
    y += 10;
  }

  if (portfolio.showSkills && portfolio.skills.length > 0) {
    ensureSpace(48);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(107, 29, 47);
    doc.text('CORE CAPABILITIES', margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(31, 24, 26);
    const skillLines = doc.splitTextToSize(portfolio.skills.join('  ·  '), maxWidth) as string[];
    doc.text(skillLines, margin, y);
    y += skillLines.length * 14 + 14;
  }

  if (portfolio.showAchievements && portfolio.achievements.length > 0) {
    ensureSpace(48);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(107, 29, 47);
    doc.text('RECOGNITION & ACHIEVEMENTS', margin, y);
    y += 14;
    for (const ach of portfolio.achievements) {
      ensureSpace(28);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(31, 24, 26);
      doc.text(`${ach.title}${ach.year ? ` (${ach.year})` : ''}`, margin, y);
      y += 13;
      if (ach.detail) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(91, 78, 81);
        const detailLines = doc.splitTextToSize(ach.detail, maxWidth) as string[];
        doc.text(detailLines, margin, y);
        y += detailLines.length * 13 + 6;
      }
    }
  }

  doc.save(`${slugify(portfolio.displayName || 'portfolio')}-monograph.pdf`);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function exportPortfolioAsHtml(portfolio: PortfolioData): void {
  const accentHex =
    portfolio.accent === 'burgundy' ? '#6B1D2F' : portfolio.accent === 'gold' ? '#8A692E' : '#1F181A';
  const bgHex =
    portfolio.surface === 'ivory' ? '#FAF7F2' : portfolio.surface === 'parchment' ? '#F3EDE2' : '#FFFFFF';
  const safeAvatar = sanitizeImageSrc(portfolio.avatarUrl);

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
