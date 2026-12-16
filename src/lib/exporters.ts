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
