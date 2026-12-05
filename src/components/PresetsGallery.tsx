import { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { BlendDomain, PresetFormula } from '../types';
import { PRESET_FORMULAS } from '../data/presets';
import { calculateGrams, formatNumberFr } from '../utils/promptBuilder';
import { BotanicalImage } from './BotanicalImage';

interface PresetsGalleryProps {
  onLoadPreset: (preset: PresetFormula) => void;
}

export function PresetsGallery({ onLoadPreset }: PresetsGalleryProps) {
  const [domainFilter, setDomainFilter] = useState<'all' | BlendDomain>('all');
  const [query, setQuery] = useState('');

  const filteredPresets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRESET_FORMULAS.filter((p) => {
      if (domainFilter !== 'all' && p.domain !== domainFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.ingredients.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [domainFilter, query]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Header & Visual Pair */}
      <section className="border-b border-[#DFD8CA] pb-10">
        <p className="text-xs font-medium text-[#57534E]">
          Saveurs Antique · Djibouti &amp; Éthiopie · 12 bases étalonnées à 100 %
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-[#1C1917] sm:text-5xl">
          Formules de Base &amp; Synergies Santé
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#57534E]">
          Retrouvez les mélanges traditionnels de Djibouti et d’Éthiopie (Xawaash, Berbéré, Niter
          Kibbeh, Mer Rouge) ainsi que nos tisanes ciblées pour l’immunité, la détox et le
          microbiote.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <BotanicalImage
            src="/src/assets/images/spices_mortar_craft_1796487779814.jpg"
            alt="Coupelles d'épices entières et moulues autour d'un mortier en pierre"
            caption="Fig. 2 — Assemblages culinaires : graines torréfiées, rhizomes et baies."
          />
          <BotanicalImage
            src="/src/assets/images/herbal_tisane_infusion_1796487780760.jpg"
            alt="Plantes séchées de tisane santé et théière en verre ambré"
            caption="Fig. 3 — Synergies d’herboristerie : fleurs, feuilles et graines aromatiques."
          />
        </div>
      </section>

      {/* Filter & Search Bar */}
      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-md border border-[#DFD8CA] bg-[#F3EFE6] p-1 self-start">
          {(
            [
              { id: 'all', label: 'Toutes les formules' },
              { id: 'spices', label: 'Épices Culinaires' },
              { id: 'tisanes', label: 'Tisanes Santé' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDomainFilter(tab.id)}
              className={`min-h-[36px] cursor-pointer rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                domainFilter === tab.id
                  ? 'bg-[#1C1917] text-[#FBF9F5]'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrer par ingrédient ou usage..."
            className="w-full rounded border border-[#DFD8CA] bg-[#FBF9F5] py-2 pl-9 pr-3 text-sm text-[#1C1917] focus:border-[#14532D] focus:outline-none"
          />
        </div>
      </div>

      {/* Cards Grid */}
      {filteredPresets.length === 0 ? (
        <div className="mt-8 border border-[#DFD8CA] bg-[#F3EFE6]/50 p-10 text-center">
          <p className="font-serif text-xl text-[#1C1917]">
            Aucune formule ne correspond à votre recherche.
          </p>
          <button
            type="button"
            onClick={() => {
              setDomainFilter('all');
              setQuery('');
            }}
            className="mt-4 min-h-[38px] cursor-pointer rounded border border-[#1C1917] px-4 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-[#EBE6DF]"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPresets.map((preset) => {
            const jar = preset.configPatch.jarWeightGrams ?? 100;
            const isSpice = preset.domain === 'spices';
            return (
              <article
                key={preset.id}
                className="flex flex-col justify-between border border-[#DFD8CA] bg-[#FBF9F5] p-6"
              >
                <div>
                  <p className="text-xs font-medium text-[#57534E]">
                    {isSpice ? 'Épices culinaires' : 'Tisane santé'} · Bocal {jar} g ·{' '}
                    {preset.subtitle}
                  </p>
                  <h2 className="mt-2 font-serif text-2xl font-semibold leading-snug text-[#1C1917]">
                    {preset.name}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#57534E]">
                    {preset.description}
                  </p>

                  {/* Ratio Table Snippet */}
                  <div className="mt-4 border-t border-[#EBE6DF] pt-3">
                    <p className="text-xs font-semibold text-[#1C1917]">
                      Composition (pour {jar} g)
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-[#57534E]">
                      {preset.ingredients.map((ing) => (
                        <li
                          key={ing.id}
                          className="flex items-baseline justify-between gap-2"
                        >
                          <span className="truncate text-[#1C1917]">{ing.name}</span>
                          <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
                            {formatNumberFr(ing.percentage)} % ·{' '}
                            {formatNumberFr(calculateGrams(ing.percentage, jar))} g
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 border-t border-[#EBE6DF] pt-3 text-xs text-[#57534E]">
                    <p>
                      <span className="font-semibold text-[#1C1917]">Dosage :</span>{' '}
                      {preset.usageRateLabel}
                    </p>
                    <p className="mt-1">
                      <span className="font-semibold text-[#1C1917]">Préparation :</span>{' '}
                      {preset.preparationTip}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-2">
                  <button
                    type="button"
                    onClick={() => onLoadPreset(preset)}
                    className={`inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded px-4 py-2 text-xs font-semibold text-[#FBF9F5] transition-colors whitespace-nowrap ${
                      isSpice
                        ? 'bg-[#78350F] hover:bg-[#5E280B]'
                        : 'bg-[#14532D] hover:bg-[#0F3F22]'
                    }`}
                  >
                    <span>Charger dans le Studio</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
