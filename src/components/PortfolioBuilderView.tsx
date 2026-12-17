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

