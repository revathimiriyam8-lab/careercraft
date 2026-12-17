import React, { useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  FileJson,
  Globe,
  ImagePlus,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  exportPortfolioAsHtml,
  exportPortfolioAsJson,
  exportPortfolioAsPdf,
} from '../lib/exporters';
import {
  isValidEmail,
  isValidSafeUrlOrEmpty,
  sanitizeExternalUrl,
  validateImportedPortfolio,
} from '../lib/validation';
import {
  PortfolioAccentId,
  PortfolioLayoutId,
  PortfolioProject,
  PortfolioSurfaceId,
  UserWorkspaceData,
} from '../types/career';

interface PortfolioBuilderViewProps {
  workspace: UserWorkspaceData;
  onUpdateWorkspace: (updater: (prev: UserWorkspaceData) => UserWorkspaceData, logAction?: string) => void;
}

export const PortfolioBuilderView: React.FC<PortfolioBuilderViewProps> = ({
  workspace,
  onUpdateWorkspace,
}) => {
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [lightboxProject, setLightboxProject] = useState<PortfolioProject | null>(null);
  const [newSkill, setNewSkill] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const portfolio = workspace.portfolio;

  const updatePortfolio = (updater: (p: typeof portfolio) => typeof portfolio) => {
    onUpdateWorkspace((prev) => ({
      ...prev,
      portfolio: { ...updater(prev.portfolio), updatedAt: new Date().toISOString() },
    }));
  };

  const handleImageUpload = (file: File, onDataUrl: (url: string) => void) => {
    if (file.size > 2 * 1024 * 1024) {
      setStatusMessage({ type: 'error', text: 'Please select an image under 2 MB for local storage.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onDataUrl(reader.result);
        setStatusMessage({ type: 'ok', text: 'Image saved locally to your portfolio.' });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const res = validateImportedPortfolio(parsed);
        if (!res.valid) {
          setStatusMessage({ type: 'error', text: res.error });
          return;
        }
        onUpdateWorkspace(
          (prev) => ({ ...prev, portfolio: res.portfolio }),
          'Imported portfolio data from JSON'
        );
        setStatusMessage({ type: 'ok', text: 'Portfolio imported successfully.' });
      } catch {
        setStatusMessage({ type: 'error', text: 'Invalid portfolio JSON file.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const surfaceClass =
    portfolio.surface === 'ivory'
      ? 'bg-[#FAF7F2]'
      : portfolio.surface === 'parchment'
      ? 'bg-[#F3EDE2]'
      : 'bg-white';

  const accentTextClass =
    portfolio.accent === 'burgundy'
      ? 'text-[#6B1D2F]'
      : portfolio.accent === 'gold'
      ? 'text-[#8A692E]'
      : 'text-[#1F181A]';

  const accentBgClass =
    portfolio.accent === 'burgundy'
      ? 'bg-[#6B1D2F] text-[#FAF7F2]'
      : portfolio.accent === 'gold'
      ? 'bg-[#8A692E] text-[#FAF7F2]'
      : 'bg-[#1F181A] text-[#FAF7F2]';

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <section className="bg-white border border-[#E5DDD0] rounded-xl p-4 md:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-1 bg-[#F3EDE2] rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setMode('edit')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              mode === 'edit' ? 'bg-white text-[#1F181A] shadow-sm' : 'text-[#5B4E51]'
            }`}
          >
            Customize &amp; Edit
          </button>
          <button
            type="button"
            onClick={() => setMode('preview')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              mode === 'preview' ? 'bg-white text-[#1F181A] shadow-sm' : 'text-[#5B4E51]'
            }`}
          >
            Full Portfolio Preview
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportJson}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#E5DDD0] hover:border-[#B6914D] rounded-lg cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Import JSON
          </button>
          <button
            type="button"
            onClick={() => {
              exportPortfolioAsJson(portfolio);
              setStatusMessage({ type: 'ok', text: 'Exported portfolio JSON.' });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#E5DDD0] hover:border-[#B6914D] rounded-lg cursor-pointer"
          >
            <FileJson className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => {
              exportPortfolioAsPdf(portfolio);
              setStatusMessage({ type: 'ok', text: 'Exported portfolio PDF monograph.' });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#E5DDD0] hover:border-[#B6914D] rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export PDF
          </button>
          <button
            type="button"
            onClick={() => {
              exportPortfolioAsHtml(portfolio);
              onUpdateWorkspace((p) => p, 'Exported standalone HTML portfolio');
              setStatusMessage({ type: 'ok', text: 'Exported standalone HTML website.' });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] hover:bg-[#4A111F] rounded-lg cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            Export HTML Site
          </button>
        </div>
      </section>

      {statusMessage && (
        <div
          role="status"
          className={`px-4 py-2.5 rounded-lg text-xs font-medium border flex items-center justify-between gap-3 ${
            statusMessage.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-[#6B1D2F]/8 border-[#6B1D2F]/30 text-[#6B1D2F]'
          }`}
        >
          <span>{statusMessage.text}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {mode === 'edit' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Column: Identity + Theme + Skills/Achievements */}
          <div className="xl:col-span-5 space-y-6">
            <section className="bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-4">
              <h3 className="font-editorial text-xl font-semibold">Page Identity &amp; Portrait</h3>

              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F3EDE2] border border-[#E5DDD0] shrink-0 flex items-center justify-center">
                  {portfolio.avatarUrl ? (
                    <img
                      src={portfolio.avatarUrl}
                      alt={portfolio.displayName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-editorial text-xl text-[#6B1D2F]">
                      {(portfolio.displayName || 'C')[0]}
                    </span>
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF7F2] border border-[#E5DDD0] hover:border-[#B6914D] rounded-lg cursor-pointer">
                    <ImagePlus className="w-3.5 h-3.5" />
                    Upload Portrait
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleImageUpload(f, (url) => updatePortfolio((p) => ({ ...p, avatarUrl: url })));
                      }}
                    />
                  </label>
                  {portfolio.avatarUrl && (
                    <button
                      type="button"
                      onClick={() => updatePortfolio((p) => ({ ...p, avatarUrl: '' }))}
                      className="block text-[11px] text-[#6B1D2F] hover:underline cursor-pointer"
                    >
                      Remove portrait
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Display Name"
                  value={portfolio.displayName}
                  onChange={(e) => updatePortfolio((p) => ({ ...p, displayName: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Editorial Headline"
                  value={portfolio.headline}
                  onChange={(e) => updatePortfolio((p) => ({ ...p, headline: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                />
                <textarea
                  rows={3}
                  placeholder="Short Biography"
                  value={portfolio.bio}
