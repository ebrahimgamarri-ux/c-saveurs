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
  { id: 'encyclopedie', label: 'Encyclopédie' },
  { id: 'studio', label: 'Studio' },
  { id: 'formules', label: 'Formules' },
  { id: 'carnet', label: 'Mon Carnet' },
  { id: 'guide', label: 'Glossaire' },
];

function SpiceEmblemLogo() {
  return (
    <svg
      width="136"
      height="24"
      viewBox="0 0 136 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="mt-1 block"
    >
      {/* Left & Right tapered archival flourishes */}
      <path
        d="M4 12H30M106 12H132"
        stroke="#C9BFA9"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <path d="M4 12L7 10.4L10 12L7 13.6L4 12Z" fill="#C9BFA9" />
      <path d="M132 12L129 10.4L126 12L129 13.6L132 12Z" fill="#C9BFA9" />

      {/* Left botanical leaf sprig + ribbed cardamom pod + peppercorns */}
      <path
        d="M34 12C39 12 43 9.5 46 6.2C43.5 9.8 40 12 34 12Z"
        fill="#14532D"
      />
      <path
        d="M35 12C40 12 44 14.5 47 17.6C44.2 14.4 40.4 12 35 12Z"
        fill="#14532D"
        fillOpacity="0.85"
      />
      {/* Left cardamom pod */}
      <path
        d="M46.5 12C46.5 9.6 49.3 8 52.2 8.8C54 9.3 55 10.6 55 12C55 13.4 54 14.7 52.2 15.2C49.3 16 46.5 14.4 46.5 12Z"
        fill="#F3EFE6"
        stroke="#78350F"
        strokeWidth="1.15"
      />
      <path
        d="M48.5 12H53.2M49.4 10.2C50.8 10.7 51.8 10.7 53 10.3M49.4 13.8C50.8 13.3 51.8 13.3 53 13.7"
        stroke="#92400E"
        strokeWidth="0.75"
        strokeLinecap="round"
      />
      {/* Left peppercorn triad */}
      <circle cx="32.5" cy="9.2" r="1.1" fill="#78350F" />
      <circle cx="32.5" cy="14.8" r="1.1" fill="#78350F" />

      {/* Central sculpted 8-lobe star anise (Badiane) */}
      <g transform="translate(68, 12)">
        {/* Diagonal carpels */}
        <g transform="rotate(45)">
          <path
            d="M0 -9.2C1.7 -6.6 2 -3.4 0 -1.5C-2 -3.4 -1.7 -6.6 0 -9.2Z"
            fill="#F3EFE6"
            stroke="#78350F"
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
          <path
            d="M0 9.2C1.7 6.6 2 3.4 0 1.5C-2 3.4 -1.7 6.6 0 9.2Z"
            fill="#F3EFE6"
            stroke="#78350F"
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
          <path
            d="M-9.2 0C-6.6 -1.7 -3.4 -2 -1.5 0C-3.4 2 -6.6 1.7 -9.2 0Z"
            fill="#F3EFE6"
            stroke="#78350F"
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
          <path
            d="M9.2 0C6.6 -1.7 3.4 -2 1.5 0C3.4 2 6.6 1.7 9.2 0Z"
            fill="#F3EFE6"
            stroke="#78350F"
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
        </g>

        {/* Cardinal carpels */}
        <path
          d="M0 -10.2C2 -7.2 2.2 -3.6 0 -1.6C-2.2 -3.6 -2 -7.2 0 -10.2Z"
          fill="#FBF9F5"
          stroke="#78350F"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M0 10.2C2 7.2 2.2 3.6 0 1.6C-2.2 3.6 -2 7.2 0 10.2Z"
          fill="#FBF9F5"
          stroke="#78350F"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M-10.2 0C-7.2 -2 -3.6 -2.2 -1.6 0C-3.6 2.2 -7.2 2 -10.2 0Z"
          fill="#FBF9F5"
          stroke="#78350F"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M10.2 0C7.2 -2 3.6 -2.2 1.6 0C3.6 2.2 7.2 2 10.2 0Z"
          fill="#FBF9F5"
          stroke="#78350F"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />

        {/* Inner star anise seeds */}
        <circle cx="0" cy="-5.2" r="0.85" fill="#92400E" />
        <circle cx="0" cy="5.2" r="0.85" fill="#92400E" />
        <circle cx="-5.2" cy="0" r="0.85" fill="#92400E" />
        <circle cx="5.2" cy="0" r="0.85" fill="#92400E" />

        {/* Central botanical pistil */}
        <circle cx="0" cy="0" r="2.1" fill="#14532D" />
        <circle cx="0" cy="0" r="0.8" fill="#FBF9F5" />
      </g>

      {/* Right cardamom pod + botanical leaf sprig + peppercorns */}
      <path
        d="M89.5 12C89.5 9.6 86.7 8 83.8 8.8C82 9.3 81 10.6 81 12C81 13.4 82 14.7 83.8 15.2C86.7 16 89.5 14.4 89.5 12Z"
        fill="#F3EFE6"
        stroke="#78350F"
        strokeWidth="1.15"
      />
      <path
        d="M87.5 12H82.8M86.6 10.2C85.2 10.7 84.2 10.7 83 10.3M86.6 13.8C85.2 13.3 84.2 13.3 83 13.7"
        stroke="#92400E"
        strokeWidth="0.75"
        strokeLinecap="round"
      />
      <path
        d="M102 12C97 12 93 9.5 90 6.2C92.5 9.8 96 12 102 12Z"
        fill="#14532D"
      />
      <path
        d="M101 12C96 12 92 14.5 89 17.6C91.8 14.4 95.6 12 101 12Z"
        fill="#14532D"
        fillOpacity="0.85"
      />
      {/* Right peppercorn triad */}
      <circle cx="103.5" cy="9.2" r="1.1" fill="#78350F" />
      <circle cx="103.5" cy="14.8" r="1.1" fill="#78350F" />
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
        {/* Zone 1: Brand wordmark + engraved spice crest directly underneath */}
        <button
          type="button"
          onClick={() => onSelectTab('encyclopedie')}
          className="flex cursor-pointer flex-col items-center text-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D]"
        >
          <span className="font-serif text-xl font-semibold leading-none tracking-tight text-[#1C1917] sm:text-2xl">
            Saveurs Antique
          </span>
          <SpiceEmblemLogo />
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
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
                    className="absolute inset-x-0 -bottom-1 h-[2px] bg-[#14532D]"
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
