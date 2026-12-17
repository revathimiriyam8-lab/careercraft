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
                  onChange={(e) => updatePortfolio((p) => ({ ...p, bio: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder="Location"
                    value={portfolio.location}
                    onChange={(e) => updatePortfolio((p) => ({ ...p, location: e.target.value }))}
                    className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                  />
                  <div>
                    <input
                      type="email"
                      placeholder="Public Contact Email"
                      value={portfolio.email}
                      onChange={(e) => updatePortfolio((p) => ({ ...p, email: e.target.value }))}
                      className={`w-full px-3 py-2 text-xs bg-[#FAF7F2] border rounded-lg ${
                        portfolio.email.trim() && !isValidEmail(portfolio.email)
                          ? 'border-[#6B1D2F]'
                          : 'border-[#E5DDD0]'
                      }`}
                    />
                    {portfolio.email.trim() && !isValidEmail(portfolio.email) && (
                      <p className="text-[11px] text-[#6B1D2F] mt-1">Enter a valid email address.</p>
                    )}
                  </div>
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Website / Domain (e.g. https://elenavance.studio)"
                    value={portfolio.website}
                    onChange={(e) => updatePortfolio((p) => ({ ...p, website: e.target.value }))}
                    className={`w-full px-3 py-2 text-xs bg-[#FAF7F2] border rounded-lg ${
                      !isValidSafeUrlOrEmpty(portfolio.website) ? 'border-[#6B1D2F]' : 'border-[#E5DDD0]'
                    }`}
                  />
                  {!isValidSafeUrlOrEmpty(portfolio.website) && (
                    <p className="text-[11px] text-[#6B1D2F] mt-1">Enter a valid URL (https://...).</p>
                  )}
                </div>
              </div>
            </section>

            {/* Colors & Layout Customization */}
            <section className="bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-4">
              <h3 className="font-editorial text-xl font-semibold">Layout &amp; Visual Theme</h3>
              <div className="grid grid-cols-3 gap-2">
                {(['bento', 'editorial', 'minimal'] as PortfolioLayoutId[]).map((lay) => (
                  <button
                    key={lay}
                    type="button"
                    onClick={() => updatePortfolio((p) => ({ ...p, layout: lay }))}
                    className={`py-2 text-xs font-medium capitalize rounded-lg border cursor-pointer ${
                      portfolio.layout === lay
                        ? 'bg-[#6B1D2F] text-[#FAF7F2] border-[#6B1D2F]'
                        : 'bg-[#FAF7F2] text-[#5B4E51] border-[#E5DDD0]'
                    }`}
                  >
                    {lay}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['burgundy', 'gold', 'espresso'] as PortfolioAccentId[]).map((acc) => (
                  <button
                    key={acc}
                    type="button"
                    onClick={() => updatePortfolio((p) => ({ ...p, accent: acc }))}
                    className={`py-2 text-xs font-medium capitalize rounded-lg border cursor-pointer ${
                      portfolio.accent === acc
                        ? 'border-[#1F181A] bg-[#F3EDE2] text-[#1F181A] font-semibold'
                        : 'bg-white text-[#5B4E51] border-[#E5DDD0]'
                    }`}
                  >
                    Accent: {acc}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['ivory', 'white', 'parchment'] as PortfolioSurfaceId[]).map((surf) => (
                  <button
                    key={surf}
                    type="button"
                    onClick={() => updatePortfolio((p) => ({ ...p, surface: surf }))}
                    className={`py-2 text-xs font-medium capitalize rounded-lg border cursor-pointer ${
                      portfolio.surface === surf
                        ? 'border-[#1F181A] bg-[#F3EDE2] text-[#1F181A] font-semibold'
                        : 'bg-white text-[#5B4E51] border-[#E5DDD0]'
                    }`}
                  >
                    Paper: {surf}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 pt-2 text-xs text-[#1F181A]">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={portfolio.showSkills}
                    onChange={(e) => updatePortfolio((p) => ({ ...p, showSkills: e.target.checked }))}
                  />
                  Show Skills Section
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={portfolio.showAchievements}
                    onChange={(e) =>
                      updatePortfolio((p) => ({ ...p, showAchievements: e.target.checked }))
                    }
                  />
                  Show Achievements
                </label>
              </div>
            </section>

            {/* Skills & Achievements */}
            <section className="bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-4">
              <h3 className="font-editorial text-xl font-semibold">Portfolio Skills &amp; Achievements</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newSkill.trim()) return;
                  updatePortfolio((p) => ({ ...p, skills: [...p.skills, newSkill.trim()] }));
                  setNewSkill('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Add capability (e.g. Design Systems)"
                  className="flex-1 px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
                >
                  Add
                </button>
              </form>
              <div className="flex flex-wrap gap-2">
                {portfolio.skills.map((s, idx) => (
                  <span
                    key={`${s}-${idx}`}
                    className="inline-flex items-center gap-1.5 text-xs text-[#1F181A] bg-[#FAF7F2] border border-[#E5DDD0] px-2.5 py-1 rounded-md"
                  >
                    {s}
                    <button
                      type="button"
                      onClick={() =>
                        updatePortfolio((p) => ({
                          ...p,
                          skills: p.skills.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label={`Remove ${s}`}
                      className="text-[#6B1D2F] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>

              <div className="pt-3 border-t border-[#E5DDD0] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Achievements ({portfolio.achievements.length})</span>
                  <button
                    type="button"
                    onClick={() =>
                      updatePortfolio((p) => ({
                        ...p,
                        achievements: [
                          ...p.achievements,
                          { id: `pach_${Date.now()}`, title: '', detail: '', year: '2026' },
                        ],
                      }))
                    }
                    className="text-xs font-semibold text-[#6B1D2F] hover:underline cursor-pointer"
                  >
                    + Add Recognition
                  </button>
                </div>
                {portfolio.achievements.length === 0 && (
                  <p className="text-xs text-[#5B4E51]">
                    No recognition entries yet. Click + Add Recognition to list awards or talks.
                  </p>
                )}
                {portfolio.achievements.map((a) => (
                  <div key={a.id} className="p-3 bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Title"
                        value={a.title}
                        onChange={(e) =>
                          updatePortfolio((p) => ({
                            ...p,
                            achievements: p.achievements.map((x) =>
                              x.id === a.id ? { ...x, title: e.target.value } : x
                            ),
                          }))
                        }
                        className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-[#E5DDD0] rounded"
                      />
                      <input
                        type="text"
                        placeholder="Year"
                        value={a.year}
                        onChange={(e) =>
                          updatePortfolio((p) => ({
                            ...p,
                            achievements: p.achievements.map((x) =>
                              x.id === a.id ? { ...x, year: e.target.value } : x
                            ),
                          }))
                        }
                        className="w-20 px-2.5 py-1.5 text-xs bg-white border border-[#E5DDD0] rounded"
                      />
                    </div>
                    <div className="flex gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Context or award detail"
                        value={a.detail}
                        onChange={(e) =>
                          updatePortfolio((p) => ({
                            ...p,
                            achievements: p.achievements.map((x) =>
                              x.id === a.id ? { ...x, detail: e.target.value } : x
                            ),
                          }))
                        }
                        className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-[#E5DDD0] rounded"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updatePortfolio((p) => ({
                            ...p,
                            achievements: p.achievements.filter((x) => x.id !== a.id),
                          }))
                        }
                        aria-label="Delete achievement"
                        className="text-[#6B1D2F] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Projects Manager */}
          <div className="xl:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-editorial text-xl font-semibold">Portfolio Projects ({portfolio.projects.length})</h3>
                <p className="text-xs text-[#5B4E51]">Add case studies, local images, and measured outcomes.</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updatePortfolio((p) => ({
                    ...p,
                    projects: [
                      ...p.projects,
                      {
                        id: `pproj_${Date.now()}`,
                        title: 'New Case Study',
                        category: 'Product Strategy',
                        year: '2026',
                        summary: '',
                        outcome: '',
                        imageUrl: '',
                        liveUrl: '',
                        featured: false,
                        tags: [],
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Project
              </button>
            </div>

            {portfolio.projects.length === 0 ? (
              <div className="bg-white border border-[#E5DDD0] rounded-xl p-10 text-center space-y-3">
                <p className="font-editorial text-xl text-[#1F181A]">Your portfolio has no projects yet</p>
                <p className="text-xs text-[#5B4E51]">Add your first case study with metrics and imagery.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {portfolio.projects.map((proj) => (
                  <article key={proj.id} className="bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                      <div className="w-full sm:w-44 aspect-[4/3] rounded-lg overflow-hidden bg-[#F3EDE2] border border-[#E5DDD0] shrink-0 relative flex items-center justify-center">
                        {proj.imageUrl ? (
                          <img
                            src={proj.imageUrl}
                            alt={proj.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-xs text-[#5B4E51]">No image</span>
                        )}
                      </div>

                      <div className="flex-1 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <input
                            type="text"
                            placeholder="Project Title"
                            value={proj.title}
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.map((x) =>
                                  x.id === proj.id ? { ...x, title: e.target.value } : x
                                ),
                              }))
                            }
                            className="flex-1 px-3 py-1.5 text-sm font-semibold bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.filter((x) => x.id !== proj.id),
                              }))
                            }
                            className="p-2 text-[#6B1D2F] hover:bg-[#FAF7F2] rounded-lg cursor-pointer"
                            aria-label="Delete project"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            placeholder="Category"
                            value={proj.category}
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.map((x) =>
                                  x.id === proj.id ? { ...x, category: e.target.value } : x
                                ),
                              }))
                            }
                            className="px-2.5 py-1.5 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                          />
                          <input
                            type="text"
                            placeholder="Year"
                            value={proj.year}
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.map((x) =>
                                  x.id === proj.id ? { ...x, year: e.target.value } : x
                                ),
                              }))
                            }
                            className="px-2.5 py-1.5 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                          />
                          <label className="inline-flex items-center gap-1.5 text-xs text-[#1F181A] px-2">
                            <input
                              type="checkbox"
                              checked={proj.featured}
                              onChange={(e) =>
                                updatePortfolio((p) => ({
                                  ...p,
                                  projects: p.projects.map((x) =>
                                    x.id === proj.id ? { ...x, featured: e.target.checked } : x
                                  ),
                                }))
                              }
                            />
                            Featured
                          </label>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF7F2] border border-[#E5DDD0] hover:border-[#B6914D] rounded-lg cursor-pointer">
                            <ImagePlus className="w-3.5 h-3.5" />
                            Upload Image
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f)
                                  handleImageUpload(f, (url) =>
                                    updatePortfolio((p) => ({
                                      ...p,
                                      projects: p.projects.map((x) =>
                                        x.id === proj.id ? { ...x, imageUrl: url } : x
                                      ),
                                    }))
                                  );
                              }}
                            />
                          </label>
                          <div className="flex-1 min-w-[160px]">
                            <input
                              type="text"
                              placeholder="External URL (optional)"
                              value={proj.liveUrl}
                              onChange={(e) =>
                                updatePortfolio((p) => ({
                                  ...p,
                                  projects: p.projects.map((x) =>
                                    x.id === proj.id ? { ...x, liveUrl: e.target.value } : x
                                  ),
                                }))
                              }
                              className={`w-full px-2.5 py-1.5 text-xs bg-[#FAF7F2] border rounded-lg ${
                                !isValidSafeUrlOrEmpty(proj.liveUrl) ? 'border-[#6B1D2F]' : 'border-[#E5DDD0]'
                              }`}
                            />
                            {!isValidSafeUrlOrEmpty(proj.liveUrl) && (
                              <p className="text-[11px] text-[#6B1D2F] mt-1">Enter a valid external URL.</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <textarea
                      rows={2}
                      placeholder="Case study summary & problem solved..."
                      value={proj.summary}
                      onChange={(e) =>
                        updatePortfolio((p) => ({
                          ...p,
                          projects: p.projects.map((x) =>
                            x.id === proj.id ? { ...x, summary: e.target.value } : x
                          ),
                        }))
                      }
                      className="w-full px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        placeholder="Measured Outcome (e.g. +34% conversion)"
                        value={proj.outcome}
                        onChange={(e) =>
                          updatePortfolio((p) => ({
                            ...p,
                            projects: p.projects.map((x) =>
                              x.id === proj.id ? { ...x, outcome: e.target.value } : x
                            ),
                          }))
                        }
                        className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                      />
                      <input
                        type="text"
                        placeholder="Tags (comma-separated)"
                        value={proj.tags.join(', ')}
                        onChange={(e) =>
                          updatePortfolio((p) => ({
                            ...p,
                            projects: p.projects.map((x) =>
                              x.id === proj.id
                                ? {
                                    ...x,
                                    tags: e.target.value
                                      .split(',')
                                      .map((t) => t.trim())
                                      .filter(Boolean),
                                  }
                                : x
                            ),
                          }))
                        }
                        className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
                      />
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Full Portfolio Preview Mode */
        <div className={`${surfaceClass} border border-[#E5DDD0] rounded-2xl p-6 md:p-12 space-y-12`}>
          <header className="border-b border-[#E5DDD0] pb-8 flex flex-col md:flex-row md:items-center gap-6 justify-between">
            <div className="flex items-center gap-5">
              {portfolio.avatarUrl && (
                <img
                  src={portfolio.avatarUrl}
                  alt={portfolio.displayName}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-xl object-cover border border-[#E5DDD0] shrink-0"
                />
              )}
              <div className="space-y-1.5">
                <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-[#1F181A]">
                  {portfolio.displayName || 'Your Name'}
                </h2>
                <p className={`text-base font-medium ${accentTextClass}`}>{portfolio.headline}</p>
                <p className="text-xs text-[#5B4E51]">
                  {[portfolio.location, portfolio.email, portfolio.website].filter(Boolean).join(' · ')}
                </p>
              </div>
            </div>
            {portfolio.email && (
              <a
                href={`mailto:${portfolio.email}`}
                className={`px-5 py-2.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${accentBgClass}`}
              >
                Contact
              </a>
            )}
          </header>

          {portfolio.bio && (
            <p className="text-base text-[#2C2325] leading-relaxed max-w-3xl">{portfolio.bio}</p>
          )}

          {/* Projects Layout */}
          <section className="space-y-5">
            <h3 className="font-editorial text-2xl font-semibold text-[#1F181A]">Selected Work</h3>
            {portfolio.projects.length === 0 ? (
              <div className="bg-white border border-[#E5DDD0] rounded-xl p-8 text-center space-y-3">
                <p className="text-sm text-[#5B4E51]">No projects published in your portfolio yet.</p>
                <button
                  type="button"
                  onClick={() => setMode('edit')}
                  className="px-4 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
                >
                  Add First Project
                </button>
              </div>
            ) : (
            <div
              className={
                portfolio.layout === 'minimal'
                  ? 'divide-y divide-[#E5DDD0] border-y border-[#E5DDD0]'
                  : portfolio.layout === 'bento'
                  ? 'grid grid-cols-1 md:grid-cols-3 gap-6'
                  : 'grid grid-cols-1 md:grid-cols-2 gap-8'
              }
            >
              {portfolio.projects.map((proj, idx) =>
                portfolio.layout === 'minimal' ? (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => setLightboxProject(proj)}
                    className="w-full py-5 text-left flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-black/[0.02] px-2 transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="text-xs text-[#8A692E]">
                        {proj.category} · {proj.year}
                      </div>
                      <div className="font-editorial text-xl font-semibold text-[#1F181A]">
                        {proj.title}
                      </div>
                    </div>
                    <div className={`text-xs font-semibold ${accentTextClass}`}>{proj.outcome}</div>
                  </button>
                ) : (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => setLightboxProject(proj)}
                    className={`text-left bg-white border border-[#E5DDD0] rounded-xl overflow-hidden flex flex-col hover:border-[#B6914D] transition-colors cursor-pointer ${
                      portfolio.layout === 'bento' && (proj.featured || idx === 0) ? 'md:col-span-2' : ''
                    }`}
                  >
                    <div className="aspect-[16/10] bg-[#F3EDE2] overflow-hidden w-full">
                      {proj.imageUrl ? (
                        <img
                          src={proj.imageUrl}
                          alt={proj.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-editorial text-xl text-[#6B1D2F]">
                          {proj.title}
                        </div>
                      )}
                    </div>
                    <div className="p-6 space-y-2">
                      <div className="text-xs text-[#8A692E]">
                        {proj.category} · {proj.year}
                        {proj.tags.length > 0 ? ` · ${proj.tags.join(' / ')}` : ''}
                      </div>
                      <h4 className="font-editorial text-2xl font-semibold text-[#1F181A]">{proj.title}</h4>
                      <p className="text-sm text-[#5B4E51] leading-relaxed">{proj.summary}</p>
                      {proj.outcome && (
                        <p className={`text-xs font-semibold pt-2 ${accentTextClass}`}>{proj.outcome}</p>
                      )}
                    </div>
                  </button>
                )
              )}
            </div>
            )}
          </section>

          {portfolio.showSkills && portfolio.skills.length > 0 && (
            <section className="space-y-3 pt-4 border-t border-[#E5DDD0]">
              <h3 className="font-editorial text-xl font-semibold text-[#1F181A]">Core Capabilities</h3>
              <p className="text-sm text-[#2C2325] leading-relaxed">{portfolio.skills.join(' · ')}</p>
            </section>
          )}

          {portfolio.showAchievements && portfolio.achievements.length > 0 && (
            <section className="space-y-3 pt-4 border-t border-[#E5DDD0]">
              <h3 className="font-editorial text-xl font-semibold text-[#1F181A]">Recognition</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {portfolio.achievements.map((a) => (
                  <div key={a.id} className="bg-white border border-[#E5DDD0] rounded-lg p-4 space-y-1">
                    <div className="font-mono text-xs text-[#8A692E] tabular-nums">{a.year}</div>
                    <div className="font-semibold text-sm text-[#1F181A]">{a.title}</div>
                    <div className="text-xs text-[#5B4E51]">{a.detail}</div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Lightbox Project Modal */}
      {lightboxProject && (
        <div
          className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E5DDD0] rounded-2xl max-w-2xl w-full overflow-hidden shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5DDD0]">
              <div className="text-xs text-[#8A692E] font-medium">
                {lightboxProject.category} · {lightboxProject.year}
              </div>
              <button
                type="button"
                onClick={() => setLightboxProject(null)}
                aria-label="Close project preview"
                className="p-1.5 rounded-lg hover:bg-[#FAF7F2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {lightboxProject.imageUrl && (
              <div className="aspect-[16/9] bg-[#F3EDE2]">
                <img
                  src={lightboxProject.imageUrl}
                  alt={lightboxProject.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-6 space-y-3">
              <h4 className="font-editorial text-2xl font-semibold text-[#1F181A]">{lightboxProject.title}</h4>
              <p className="text-sm text-[#5B4E51] leading-relaxed">{lightboxProject.summary}</p>
              {lightboxProject.outcome && (
                <p className="text-sm font-semibold text-[#6B1D2F]">Impact: {lightboxProject.outcome}</p>
              )}
              {sanitizeExternalUrl(lightboxProject.liveUrl) && (
                <a
                  href={sanitizeExternalUrl(lightboxProject.liveUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B1D2F] hover:underline pt-2"
                >
                  Open Case Study URL
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
