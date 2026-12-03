import React from 'react';

export type WorkspaceTab = 'assessment' | 'paths' | 'roadmap' | 'saved';

interface TopNavProps {
  activeTab: WorkspaceTab;
  onNavigate: (tab: WorkspaceTab) => void;
  hasActiveAnalysis: boolean;
  savedCount: number;
  onStartNew: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  onNavigate,
  hasActiveAnalysis,
  savedCount,
  onStartNew,
}) => {
  const navItems: Array<{ id: WorkspaceTab; label: string; disabled?: boolean }> = [
    { id: 'assessment', label: 'Assessment' },
    { id: 'paths', label: 'Career Paths', disabled: !hasActiveAnalysis },
    { id: 'roadmap', label: 'Roadmap', disabled: !hasActiveAnalysis },
    { id: 'saved', label: savedCount > 0 ? `Saved Plans (${savedCount})` : 'Saved Plans' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm no-print">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('assessment')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 cursor-pointer"
        >
          Meridian
        </button>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={item.disabled}
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:text-slate-300 ${
                  isActive
                    ? 'text-slate-950'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-blue-700"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onStartNew}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            New Assessment
          </button>
        </div>
      </div>

      {/* Mobile horizontal tab strip keeping total sticky height concise */}
      <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              disabled={item.disabled}
              onClick={() => onNavigate(item.id)}
              className={`text-xs font-medium py-1 whitespace-nowrap shrink-0 disabled:text-slate-300 ${
                isActive ? 'text-blue-700 underline underline-offset-4' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
};
