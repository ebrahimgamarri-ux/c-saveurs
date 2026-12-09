import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowUpRight, BookOpen, Plus, Search } from 'lucide-react';
import { BotanicalPort, PlantMonograph, PresetFormula } from '../types';
import {
  BOTANICAL_PORT_LABELS,
  HEALTH_FOCUS_FILTERS,
  PLANT_MONOGRAPHS,
} from '../data/monographs';
import { PRESET_FORMULAS } from '../data/presets';
import { formatNumberFr, roleLabel } from '../utils/promptBuilder';
import { BotanicalImage } from './BotanicalImage';

interface EncyclopediaViewProps {
  selectedMonographId: string;
  onSelectMonograph: (id: string) => void;
  onAddMonographToStudio: (monograph: PlantMonograph) => void;
  onLoadPreset: (preset: PresetFormula) => void;
}

export function EncyclopediaView({
  selectedMonographId,
  onSelectMonograph,
  onAddMonographToStudio,
  onLoadPreset,
}: EncyclopediaViewProps) {
  const [portFilter, setPortFilter] = useState<'all' | BotanicalPort>('all');
  const [focusFilter, setFocusFilter] = useState<string>('all');
  const [query, setQuery] = useState('');

  const filteredMonographs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLANT_MONOGRAPHS.filter((m) => {
      if (portFilter !== 'all' && m.botanicalPort !== portFilter) return false;
      if (focusFilter !== 'all' && !m.healthFocusTags.includes(focusFilter)) return false;
      if (!q) return true;
      return (
        m.frenchName.toLowerCase().includes(q) ||
        m.latinName.toLowerCase().includes(q) ||
        m.localNames.toLowerCase().includes(q) ||
        m.botanicalFamily.toLowerCase().includes(q) ||
        m.activeConstituents.some((c) => c.toLowerCase().includes(q)) ||
        m.therapeuticProperties.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [portFilter, focusFilter, query]);

  const activeMonograph = useMemo(() => {
    return (
      filteredMonographs.find((m) => m.id === selectedMonographId) ??
      filteredMonographs[0] ??
      PLANT_MONOGRAPHS[0]
    );
  }, [filteredMonographs, selectedMonographId]);

  const matchingPresets = useMemo(() => {
    if (!activeMonograph) return [];
    return PRESET_FORMULAS.filter((preset) =>
      preset.ingredients.some((ing) => ing.id === activeMonograph.catalogId)
    );
  }, [activeMonograph]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Editorial Header */}
      <section className="grid grid-cols-1 gap-8 border-b border-[#DFD8CA] pb-8 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between gap-4 lg:col-span-8">
          <div>
            <p className="text-xs font-medium text-[#57534E]">
              Saveurs Antique · Répertoire monographique · Modèle encyclopédique
            </p>
            <h1 className="mt-2 font-serif text-4xl font-semibold leading-[1.1] text-[#1C1917] sm:text-5xl">
              Encyclopédie des Plantes Médicinales &amp; Épices
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#57534E]">
              Fiches botaniques et galéniques appliquées à Djibouti et à l’Éthiopie :
              identification, parties utilisées, constituants actifs, préparations en bocal et
              précautions d’emploi.
            </p>
          </div>

          {/* Index croisé par objectif santé & plat */}
          <div className="pt-2">
            <span className="block text-xs font-medium text-[#57534E]">
              Index par objectif santé ou cuisine :
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFocusFilter('all')}
                className={`min-h-[34px] cursor-pointer rounded border px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  focusFilter === 'all'
                    ? 'border-[#1C1917] bg-[#1C1917] text-[#FBF9F5]'
                    : 'border-[#DFD8CA] bg-[#FBF9F5] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Tous usages
              </button>
              {HEALTH_FOCUS_FILTERS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setFocusFilter(tag)}
                  className={`min-h-[34px] cursor-pointer rounded border px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    focusFilter === tag
                      ? 'border-[#14532D] bg-[#14532D] text-[#FBF9F5]'
                      : 'border-[#DFD8CA] bg-[#FBF9F5] text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4">
          <BotanicalImage
            src="/src/assets/images/herbal_tisane_infusion_1796487780760.jpg"
            alt="Plantes médicinales séchées et infusion botanique en théière de verre"
            caption="Planches d’herboristerie · Extraction par infusion et décoction."
            className="h-full"
            aspectClass="aspect-[4/3] lg:h-full"
          />
        </div>
      </section>

      {/* Classification par port botanique & Recherche */}
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex flex-wrap rounded-md border border-[#DFD8CA] bg-[#F3EFE6] p-1 self-start">
          <button
            type="button"
            onClick={() => setPortFilter('all')}
            className={`min-h-[36px] cursor-pointer rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              portFilter === 'all'
                ? 'bg-[#1C1917] text-[#FBF9F5]'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            Toutes ({PLANT_MONOGRAPHS.length})
          </button>
          {(Object.keys(BOTANICAL_PORT_LABELS) as BotanicalPort[]).map((port) => (
            <button
              key={port}
              type="button"
              onClick={() => setPortFilter(port)}
              className={`min-h-[36px] cursor-pointer rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                portFilter === port
                  ? 'bg-[#1C1917] text-[#FBF9F5]'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {BOTANICAL_PORT_LABELS[port]}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nom, latin, constituant, vertu..."
            className="w-full rounded border border-[#DFD8CA] bg-[#FBF9F5] py-2 pl-9 pr-3 text-sm text-[#1C1917] focus:border-[#14532D] focus:outline-none"
          />
        </div>
      </div>

      {/* Master-Detail Encyclopedia Grid */}
      {filteredMonographs.length === 0 ? (
        <div className="mt-8 border border-[#DFD8CA] bg-[#F3EFE6]/50 p-10 text-center">
          <p className="font-serif text-xl text-[#1C1917]">
            Aucune fiche botanique ne correspond à ces critères.
          </p>
          <button
            type="button"
            onClick={() => {
              setPortFilter('all');
              setFocusFilter('all');
              setQuery('');
            }}
            className="mt-4 min-h-[38px] cursor-pointer rounded border border-[#1C1917] px-4 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-[#EBE6DF]"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Index List */}
          <aside className="border border-[#DFD8CA] bg-[#F3EFE6]/55 lg:col-span-4">
            <div className="border-b border-[#DFD8CA] px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#1C1917]">
                Index des monographies
              </span>
              <span className="font-mono text-xs tabular-nums text-[#57534E]">
                {filteredMonographs.length} fiches
              </span>
            </div>
            <div className="max-h-[680px] overflow-y-auto divide-y divide-[#DFD8CA]">
              {filteredMonographs.map((item) => {
                const isSelected = activeMonograph?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectMonograph(item.id)}
                    className={`w-full cursor-pointer px-4 py-3.5 text-left transition-colors ${
                      isSelected
                        ? 'bg-[#1C1917] text-[#FBF9F5]'
                        : 'bg-[#FBF9F5]/70 text-[#1C1917] hover:bg-[#EBE6DF]'
                    }`}
                  >
                    <p className="font-serif text-lg font-semibold leading-snug">
                      {item.frenchName}
                    </p>
                    <p
                      className={`mt-0.5 text-xs italic ${
                        isSelected ? 'text-[#DFD8CA]' : 'text-[#57534E]'
                      }`}
                    >
                      {item.latinName} · {item.botanicalFamily}
                    </p>
                    <p
                      className={`mt-1 text-xs ${
                        isSelected ? 'text-[#EBE6DF]' : 'text-[#57534E]'
                      }`}
                    >
                      {item.domain === 'spices' ? 'Épice culinaire' : 'Plante médicinale'} ·{' '}
                      {BOTANICAL_PORT_LABELS[item.botanicalPort]}
                    </p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Monograph Sheet (Larousse 2001 Format) */}
          {activeMonograph && (
            <article className="border border-[#DFD8CA] bg-[#FBF9F5] p-6 sm:p-8 lg:col-span-8">
              {/* Monograph Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DFD8CA] pb-6">
                <div>
                  <p className="text-xs font-medium text-[#57534E]">
                    {activeMonograph.botanicalFamily} ·{' '}
                    {BOTANICAL_PORT_LABELS[activeMonograph.botanicalPort]} ·{' '}
                    {activeMonograph.domain === 'spices'
                      ? 'Épice culinaire & santé'
                      : 'Plante médicinale (tisane)'}
                  </p>
                  <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl">
                    {activeMonograph.frenchName}
                  </h2>
                  <p className="mt-1 font-serif text-lg italic text-[#57534E]">
                    {activeMonograph.latinName}
                  </p>
                  <p className="mt-2 text-xs text-[#57534E]">
                    <span className="font-semibold text-[#1C1917]">Noms locaux :</span>{' '}
                    {activeMonograph.localNames}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onAddMonographToStudio(activeMonograph)}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded bg-[#14532D] px-4 py-2 text-xs font-semibold text-[#FBF9F5] transition-colors hover:bg-[#0F3F22] whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ajouter au Studio (%)</span>
                </button>
              </div>

              {/* 01 & 02: Identification & Parties utilisées */}
              <dl className="mt-6 grid grid-cols-1 gap-6 border-b border-[#EBE6DF] pb-6 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                    01. Habitat &amp; Origine (Corne d’Afrique)
                  </dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-[#1C1917]">
                    {activeMonograph.habitatOrigin}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                    02. Parties utilisées
                  </dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-[#1C1917]">
                    {activeMonograph.partsUsed}
                  </dd>
                </div>
              </dl>

              {/* 03 & 04: Constituants & Propriétés */}
              <dl className="mt-6 grid grid-cols-1 gap-6 border-b border-[#EBE6DF] pb-6 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                    03. Constituants principaux
                  </dt>
                  <dd className="mt-2 text-sm leading-relaxed text-[#1C1917]">
                    {activeMonograph.activeConstituents.join(' · ')}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                    04. Propriétés &amp; Effets reconnus
                  </dt>
                  <dd className="mt-2 text-sm leading-relaxed text-[#1C1917]">
                    {activeMonograph.therapeuticProperties.join(' · ')}
                  </dd>
                </div>
              </dl>

              {/* 05: Usages traditionnels à Djibouti et en Éthiopie */}
              <section className="mt-6 border-b border-[#EBE6DF] pb-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                  05. Usages traditionnels (Djibouti &amp; Éthiopie)
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#1C1917]">
                  {activeMonograph.traditionalUsesHorn}
                </p>
              </section>

              {/* 06: Préparations galéniques & Ratio en bocal */}
              <section className="mt-6 border-b border-[#EBE6DF] pb-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                    06. Préparations &amp; Posologie galénique
                  </h3>
                  <span className="font-mono text-xs tabular-nums text-[#14532D]">
                    Ratio bocal conseillé :{' '}
                    {formatNumberFr(activeMonograph.recommendedJarRatio[0])}–
                    {formatNumberFr(activeMonograph.recommendedJarRatio[1])} % (
                    {roleLabel(activeMonograph.defaultRole)})
                  </span>
                </div>

                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#DFD8CA] text-xs font-medium text-[#57534E]">
                        <th className="py-2 pr-3">Forme galénique</th>
                        <th className="py-2 px-3">Posologie</th>
                        <th className="py-2 pl-3">Protocole</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EBE6DF]">
                      {activeMonograph.galenicPreparations.map((prep) => (
                        <tr key={prep.form}>
                          <td className="py-2.5 pr-3 font-medium text-[#1C1917]">
                            {prep.form}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-xs tabular-nums text-[#78350F]">
                            {prep.dosage}
                          </td>
                          <td className="py-2.5 pl-3 text-xs leading-relaxed text-[#57534E]">
                            {prep.protocol}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* 07: Précautions & Contre-indications */}
              <section className="mt-6 border border-[#DFD8CA] bg-[#F3EFE6]/65 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#9A3412]">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>07. Précautions &amp; Contre-indications</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#1C1917]">
                  {activeMonograph.precautions}
                </p>
              </section>

              {/* Related Preset Synergies */}
              {matchingPresets.length > 0 && (
                <section className="mt-6 border-t border-[#EBE6DF] pt-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1917]">
                    <BookOpen className="h-4 w-4 text-[#14532D]" aria-hidden="true" />
                    <span>Synergies Saveurs Antique incluant cette plante :</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {matchingPresets.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onLoadPreset(preset)}
                        className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded border border-[#DFD8CA] bg-[#F3EFE6] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#EBE6DF] whitespace-nowrap"
                      >
                        <span>{preset.name}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </article>
          )}
        </div>
      )}
    </div>
  );
}
