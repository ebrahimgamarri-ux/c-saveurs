import { Copy, Check } from 'lucide-react';
import { AppTab } from '../types';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onCopyPrompt: () => void;
  copiedRecently: boolean;
  savedCount: number;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'studio', label: 'Studio' },
  { id: 'formules', label: 'Formules de Base' },
  { id: 'carnet', label: 'Mon Carnet' },
  { id: 'guide', label: 'Guide des Dosages' },
];

function SpiceEmblemLogo() {
  return (
    <svg
      width="86"
      height="16"
      viewBox="0 0 86 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="mt-1 block"
    >
      {/* Left ornamental hairline */}
      <line x1="2" y1="8" x2="24" y2="8" stroke="#DFD8CA" strokeWidth="1" />

      {/* Left cardamom / seed */}
      <path
        d="M29 8C29 6.3 31 5 33 5C34.2 5 35 6.2 35 8C35 9.8 34.2 11 33 11C31 11 29 9.7 29 8Z"
        stroke="#14532D"
        strokeWidth="1.1"
      />

      {/* Central star anise / spice bowl emblem */}
      <circle cx="43" cy="8" r="1.4" fill="#78350F" />
      <path
        d="M43 2.2V4.8M43 11.2V13.8M37.2 8H39.8M46.2 8H48.8M38.9 3.9L40.8 5.8M45.2 10.2L47.1 12.1M47.1 3.9L45.2 5.8M40.8 10.2L38.9 12.1"
        stroke="#78350F"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Right spice pod / clove silhouette */}
      <path
        d="M57 8C57 6.3 55 5 53 5C51.8 5 51 6.2 51 8C51 9.8 51.8 11 53 11C55 11 57 9.7 57 8Z"
        stroke="#14532D"
        strokeWidth="1.1"
      />

      {/* Right ornamental hairline */}
      <line x1="62" y1="8" x2="84" y2="8" stroke="#DFD8CA" strokeWidth="1" />
    </svg>
  );
}

export function Header({
  activeTab,
  onSelectTab,
  onCopyPrompt,
  copiedRecently,
  savedCount,
}: HeaderProps) {
  return (
    <header className="border-b border-[#DFD8CA] bg-[#FBF9F5]">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark + bespoke spice logo directly underneath */}
        <button
          type="button"
          onClick={() => onSelectTab('studio')}
          className="flex cursor-pointer flex-col items-center text-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D]"
        >
          <span className="font-serif text-xl font-semibold leading-none tracking-tight text-[#1C1917] sm:text-2xl">
            Saveurs Antique
          </span>
          <SpiceEmblemLogo />
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative cursor-pointer py-1 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D] ${
                  isActive
                    ? 'text-[#1C1917] font-semibold'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {item.id === 'carnet' && savedCount > 0
                  ? `${item.label} (${savedCount})`
                  : item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#14532D]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onCopyPrompt}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold text-[#FBF9F5] transition-colors duration-150 hover:bg-[#0F3F22] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            {copiedRecently ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Prompt copié</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copier le prompt</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Navigation mobile"
        className="flex md:hidden items-center gap-5 overflow-x-auto border-t border-[#EBE6DF] px-4 py-2.5 text-xs font-medium text-[#57534E]"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`min-h-[36px] cursor-pointer whitespace-nowrap shrink-0 border-b-2 px-1 py-1 transition-colors ${
                isActive
                  ? 'border-[#14532D] text-[#1C1917] font-semibold'
                  : 'border-transparent text-[#57534E]'
              }`}
            >
              {item.id === 'carnet' && savedCount > 0
                ? `${item.label} (${savedCount})`
                : item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
