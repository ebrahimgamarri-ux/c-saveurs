import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  Check,
  Copy,
  Download,
  Plus,
  Scale,
  Search,
  Trash2,
} from 'lucide-react';
import {
  BlendConfig,
  BlendDomain,
  BlendIngredientLine,
  CatalogIngredient,
  IngredientRole,
  PresetFormula,
  PromptMode,
  PromptStyle,
} from '../types';
import {
  COOKING_METHODS,
  CULINARY_TRADITIONS,
  SPICE_CATALOG,
  SPICE_DIETARY_NOTES,
  SPICE_DISH_TYPES,
  TISANE_CATALOG,
  TISANE_FLAVORS,
  TISANE_GOALS,
  TISANE_PRECAUTIONS,
  TISANE_TIMES,
} from '../data/catalog';
import { PRESET_FORMULAS } from '../data/presets';
import { PLANT_MONOGRAPHS } from '../data/monographs';
import {
  calculateGrams,
  computeDosageGuide,
  detectActiveWarnings,
  formatNumberFr,
  roleLabel,
  round1,
  sumPercentages,
} from '../utils/promptBuilder';
import { BotanicalImage } from './BotanicalImage';

interface StudioWorkbenchProps {
  config: BlendConfig;
  ingredients: BlendIngredientLine[];
  generatedPrompt: string;
  onUpdateConfig: (updater: (prev: BlendConfig) => BlendConfig) => void;
  onSwitchDomain: (domain: BlendDomain) => void;
  onUpdateIngredients: (next: BlendIngredientLine[]) => void;
  onNormalizeTo100: () => void;
  onLoadPreset: (preset: PresetFormula) => void;
  onCopyPrompt: () => void;
  onSaveToNotebook: () => void;
  copiedRecently: boolean;
  savedRecently: boolean;
  onOpenMonograph: (catalogId: string) => void;
}

const JAR_PRESETS = [50, 100, 250, 500];

export function StudioWorkbench({
  config,
  ingredients,
  generatedPrompt,
  onUpdateConfig,
  onSwitchDomain,
  onUpdateIngredients,
  onNormalizeTo100,
  onLoadPreset,
  onCopyPrompt,
  onSaveToNotebook,
  copiedRecently,
  savedRecently,
  onOpenMonograph,
}: StudioWorkbenchProps) {
  const [catalogSearch, setCatalogSearch] = useState('');
  const [showCatalogPicker, setShowCatalogPicker] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customRole, setCustomRole] = useState<IngredientRole>('coeur');

  const isSpices = config.domain === 'spices';
  const catalog = isSpices ? SPICE_CATALOG : TISANE_CATALOG;
  const domainPresets = useMemo(
    () => PRESET_FORMULAS.filter((p) => p.domain === config.domain),
    [config.domain]
  );

  const totalPct = useMemo(() => sumPercentages(ingredients), [ingredients]);
  const isBalanced = Math.abs(totalPct - 100) < 0.05;
  const remainingPct = round1(100 - totalPct);

  const dosageGuide = useMemo(() => computeDosageGuide(config), [config]);
  const warnings = useMemo(
    () => detectActiveWarnings(config.domain, ingredients, config),
    [config, ingredients]
  );

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    const existingIds = new Set(ingredients.map((i) => i.id));
    return catalog.filter((item) => {
      if (existingIds.has(item.id)) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.botanicalOrOrigin.toLowerCase().includes(q)
      );
    });
  }, [catalog, catalogSearch, ingredients]);

  const handleAddCatalogIngredient = (item: CatalogIngredient) => {
    const suggested = Math.max(
      2,
      Math.min(
        remainingPct > 0 ? remainingPct : 10,
        Math.round((item.recommendedRange[0] + item.recommendedRange[1]) / 2)
      )
    );
    const nextLine: BlendIngredientLine = {
      id: item.id,
      name: item.name,
      role: item.role,
      percentage: suggested,
      botanicalOrOrigin: item.botanicalOrOrigin,
      caution: item.caution,
      flags: item.flags,
    };
    onUpdateIngredients([...ingredients, nextLine]);
  };

  const handleAddCustomIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) return;
    const defaultPct = remainingPct > 0 ? Math.min(25, remainingPct) : 10;
    const nextLine: BlendIngredientLine = {
      id: `custom-${Date.now()}`,
      name: trimmed,
      role: customRole,
      percentage: defaultPct,
      isCustom: true,
    };
    onUpdateIngredients([...ingredients, nextLine]);
    setCustomName('');
  };

  const handleIngredientPctChange = (id: string, value: number) => {
    const clamped = Math.max(0, Math.min(100, round1(value)));
    onUpdateIngredients(
      ingredients.map((l) => (l.id === id ? { ...l, percentage: clamped } : l))
    );
  };

  const handleIngredientRoleChange = (id: string, role: IngredientRole) => {
    onUpdateIngredients(ingredients.map((l) => (l.id === id ? { ...l, role } : l)));
  };

  const handleRemoveIngredient = (id: string) => {
    onUpdateIngredients(ingredients.filter((l) => l.id !== id));
  };

  const handleDownloadPrompt = () => {
    const blob = new Blob([generatedPrompt], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const slug = (config.title || 'prompt-atelier')
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/(^-|-$)/g, '');
    link.href = url;
    link.download = `${slug || 'melange'}-${config.jarWeightGrams}g.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const toggleDietaryNote = (note: string) => {
    onUpdateConfig((prev) => {
      const exists = prev.spice.dietaryNotes.includes(note);
      return {
        ...prev,
        spice: {
          ...prev.spice,
          dietaryNotes: exists
            ? prev.spice.dietaryNotes.filter((n) => n !== note)
            : [...prev.spice.dietaryNotes, note],
        },
      };
    });
  };

  const togglePrecaution = (item: string) => {
    onUpdateConfig((prev) => {
      const exists = prev.tisane.precautions.includes(item);
      return {
        ...prev,
        tisane: {
          ...prev.tisane,
          precautions: exists
            ? prev.tisane.precautions.filter((p) => p !== item)
            : [...prev.tisane.precautions, item],
        },
      };
    });
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 gap-8 border-b border-[#DFD8CA] pb-10 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between gap-6 lg:col-span-7">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#57534E]">
              Saveurs Antique · Djibouti &amp; Éthiopie · Grands bocaux en %
            </p>
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.1] text-[#1C1917] sm:text-5xl">
              Épices de Djibouti &amp; d’Éthiopie, tisanes santé au gramme près
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#57534E]">
              Composez vos mélanges pour Skoudehkaris, Wats, Maraq ou vos cures santé
              (immunité, détox, microbiote), calibrez vos bocaux en pourcentage et copiez votre
              prompt expert.
            </p>
          </div>

          {/* Domain Switcher & Quick Starter Strip */}
          <div className="flex flex-col gap-4 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-medium text-[#57534E]">Univers de création :</span>
              <div
                role="tablist"
                aria-label="Choisir l'univers de formulation"
                className="inline-flex rounded-md border border-[#DFD8CA] bg-[#F3EFE6] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSpices}
                  onClick={() => onSwitchDomain('spices')}
                  className={`min-h-[38px] cursor-pointer rounded px-4 py-1.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    isSpices
                      ? 'bg-[#78350F] text-[#FBF9F5]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  Épices Culinaires
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isSpices}
                  onClick={() => onSwitchDomain('tisanes')}
                  className={`min-h-[38px] cursor-pointer rounded px-4 py-1.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    !isSpices
                      ? 'bg-[#14532D] text-[#FBF9F5]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  Tisanes Santé
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
              <span className="font-medium text-[#1C1917]">Charger un modèle :</span>
              {domainPresets.slice(0, 3).map((preset, idx) => (
                <span key={preset.id} className="inline-flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <button
                    type="button"
                    onClick={() => onLoadPreset(preset)}
                    className="cursor-pointer underline decoration-[#DFD8CA] underline-offset-4 transition-colors hover:text-[#1C1917] hover:decoration-[#1C1917]"
                  >
                    {preset.name}
                  </button>
                </span>
              ))}
              {isSpices && (
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => {
                      const healthBlend = PRESET_FORMULAS.find(
                        (p) => p.id === 'preset-immunite-detox-microbiote'
                      );
                      if (healthBlend) onLoadPreset(healthBlend);
                    }}
                    className="cursor-pointer font-medium text-[#14532D] underline decoration-[#14532D]/40 underline-offset-4 transition-colors hover:decoration-[#14532D]"
                  >
                    Tisane Immunité, Détox &amp; Microbiote
                  </button>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <BotanicalImage
            src="/src/assets/images/atelier_botanical_hero_1796487778952.jpg"
            alt="Établi d'herboristerie avec bocaux en verre ambré et balance en laiton"
            caption="Fig. 1 — Préparation en bocaux hermétiques par ratios pondéraux."
            className="h-full"
            aspectClass="aspect-[4/3] lg:h-full"
          />
        </div>
      </section>

      {/* Main 2-Column Workbench */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* LEFT COLUMN: Configuration & Ratio Calculator */}
        <div className="space-y-8 lg:col-span-7">
          {/* 01. Title & Jar Weight */}
          <section className="border border-[#DFD8CA] bg-[#F3EFE6]/55 p-6">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#DFD8CA] pb-3">
              <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                01. Intitulé & Contenance du Bocal
              </h2>
              <span className="font-mono text-xs tabular-nums text-[#57534E]">
                Cible : {config.jarWeightGrams} g
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <label
                  htmlFor="blend-title"
                  className="block text-xs font-medium text-[#57534E]"
                >
                  Nom du mélange ou de la tisane
                </label>
                <input
                  id="blend-title"
                  type="text"
                  value={config.title}
                  onChange={(e) =>
                    onUpdateConfig((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder={
                    isSpices
                      ? 'Ex : Xawaash doux pour Skoudehkaris'
                      : 'Ex : Synergie Immunité, Détox & Microbiote'
                  }
                  className="mt-1.5 w-full rounded border border-[#DFD8CA] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#57534E]/60 focus:border-[#14532D] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-5">
                <label
                  htmlFor="jar-weight"
                  className="block text-xs font-medium text-[#57534E]"
                >
                  Poids total du bocal (g)
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    id="jar-weight"
                    type="number"
                    min={10}
                    max={5000}
                    step={10}
                    value={config.jarWeightGrams}
                    onChange={(e) =>
                      onUpdateConfig((prev) => ({
                        ...prev,
                        jarWeightGrams: Math.max(10, Number(e.target.value) || 100),
                      }))
                    }
                    className="w-28 rounded border border-[#DFD8CA] bg-[#FBF9F5] px-3 py-2.5 font-mono text-sm tabular-nums text-[#1C1917] focus:border-[#14532D] focus:outline-none"
                  />
                  <span className="text-xs text-[#57534E]">grammes</span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#57534E] mr-1">Formats usuels :</span>
              {JAR_PRESETS.map((grams) => {
                const active = config.jarWeightGrams === grams;
                return (
                  <button
                    key={grams}
                    type="button"
                    onClick={() =>
                      onUpdateConfig((prev) => ({ ...prev, jarWeightGrams: grams }))
                    }
                    className={`min-h-[36px] cursor-pointer rounded border px-3 py-1 font-mono text-xs tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? isSpices
                          ? 'border-[#78350F] bg-[#78350F] text-[#FBF9F5]'
                          : 'border-[#14532D] bg-[#14532D] text-[#FBF9F5]'
                        : 'border-[#DFD8CA] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#EBE6DF]'
                    }`}
                  >
                    {grams} g
                  </button>
                );
              })}
            </div>
          </section>

          {/* 02. Domain Parameters */}
          <section className="border border-[#DFD8CA] bg-[#F3EFE6]/55 p-6">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#DFD8CA] pb-3">
              <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                {isSpices
                  ? '02. Plat Cuisiné & Profil Aromatique'
                  : '02. Objectif Santé & Extraction'}
              </h2>
              <span className="text-xs text-[#57534E]">
                {isSpices ? 'Paramètres culinaires' : 'Paramètres d’herboristerie'}
              </span>
            </div>

            {isSpices ? (
              <div className="mt-5 space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="spice-dish"
                      className="block text-xs font-medium text-[#57534E]"
                    >
                      Catégorie de plat cuisiné
                    </label>
                    <select
                      id="spice-dish"
                      value={config.spice.dishType}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          spice: { ...prev.spice, dishType: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded border border-[#DFD8CA] bg-[#FBF9F5] px-3 py-2.5 text-sm text-[#1C1917] focus:border-[#78350F] focus:outline-none"
                    >
                      {SPICE_DISH_TYPES.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="spice-tradition"
                      className="block text-xs font-medium text-[#57534E]"
                    >
                      Tradition & style aromatique
                    </label>
                    <select
                      id="spice-tradition"
                      value={config.spice.culinaryTradition}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          spice: { ...prev.spice, culinaryTradition: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded border border-[#DFD8CA] bg-[#FBF9F5] px-3 py-2.5 text-sm text-[#1C1917] focus:border-[#78350F] focus:outline-none"
                    >
                      {CULINARY_TRADITIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="spice-cooking"
                      className="block text-xs font-medium text-[#57534E]"
                    >
                      Mode de cuisson
                    </label>
                    <select
                      id="spice-cooking"
                      value={config.spice.cookingMethod}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          spice: { ...prev.spice, cookingMethod: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded border border-[#DFD8CA] bg-[#FBF9F5] px-3 py-2.5 text-sm text-[#1C1917] focus:border-[#78350F] focus:outline-none"
                    >
                      {COOKING_METHODS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-[#57534E]">
                      Intensité piquante (0 à 4)
                    </span>
                    <div className="mt-1.5 grid grid-cols-5 gap-1 rounded border border-[#DFD8CA] bg-[#FBF9F5] p-1">
                      {([0, 1, 2, 3, 4] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              spice: { ...prev.spice, heatLevel: lvl },
                            }))
                          }
                          className={`min-h-[34px] cursor-pointer rounded font-mono text-xs tabular-nums transition-colors ${
                            config.spice.heatLevel === lvl
                              ? 'bg-[#78350F] text-[#FBF9F5] font-semibold'
                              : 'text-[#57534E] hover:bg-[#EBE6DF]'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="spice-detail"
                    className="block text-xs font-medium text-[#57534E]"
                  >
                    Précision sur le plat (ingrédients, accompagnement)
                  </label>
                  <input
                    id="spice-detail"
                    type="text"
                    value={config.spice.customDishDetail}
                    onChange={(e) =>
                      onUpdateConfig((prev) => ({
                        ...prev,
                        spice: { ...prev.spice, customDishDetail: e.target.value },
                      }))
                    }
                    placeholder="Ex : Skoudehkaris d’agneau, Doro Wat ou poisson grillé de la Mer Rouge"
                    className="mt-1.5 w-full rounded border border-[#DFD8CA] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#78350F] focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#57534E]">
                    Contraintes & préférences
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {SPICE_DIETARY_NOTES.map((note) => {
                      const active = config.spice.dietaryNotes.includes(note);
                      return (
                        <button
                          key={note}
                          type="button"
                          onClick={() => toggleDietaryNote(note)}
                          className={`min-h-[36px] cursor-pointer rounded border px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'border-[#78350F] bg-[#78350F] text-[#FBF9F5]'
                              : 'border-[#DFD8CA] bg-[#FBF9F5] text-[#57534E] hover:text-[#1C1917]'
                          }`}
                        >
                          {note}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="tisane-goal"
                      className="block text-xs font-medium text-[#57534E]"
                    >
                      Objectif bien-être
                    </label>
                    <select
                      id="tisane-goal"
                      value={config.tisane.wellnessGoal}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          tisane: { ...prev.tisane, wellnessGoal: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded border border-[#DFD8CA] bg-[#FBF9F5] px-3 py-2.5 text-sm text-[#1C1917] focus:border-[#14532D] focus:outline-none"
                    >
                      {TISANE_GOALS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="tisane-flavor"
                      className="block text-xs font-medium text-[#57534E]"
                    >
                      Dominante aromatique en tasse
                    </label>
                    <select
                      id="tisane-flavor"
                      value={config.tisane.flavorProfile}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          tisane: { ...prev.tisane, flavorProfile: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded border border-[#DFD8CA] bg-[#FBF9F5] px-3 py-2.5 text-sm text-[#1C1917] focus:border-[#14532D] focus:outline-none"
                    >
                      {TISANE_FLAVORS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="tisane-time"
                      className="block text-xs font-medium text-[#57534E]"
                    >
                      Moment de consommation
                    </label>
                    <select
                      id="tisane-time"
                      value={config.tisane.timeOfDay}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          tisane: { ...prev.tisane, timeOfDay: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded border border-[#DFD8CA] bg-[#FBF9F5] px-3 py-2.5 text-sm text-[#1C1917] focus:border-[#14532D] focus:outline-none"
                    >
                      {TISANE_TIMES.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-[#57534E]">
                      Méthode d’extraction
                    </span>
                    <div className="mt-1.5 grid grid-cols-3 gap-1 rounded border border-[#DFD8CA] bg-[#FBF9F5] p-1">
                      {(
                        [
                          { id: 'infusion', label: 'Infusion' },
                          { id: 'decoction', label: 'Décoction' },
                          { id: 'mixte', label: 'Mixte' },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              tisane: { ...prev.tisane, preparationMethod: m.id },
                            }))
                          }
                          className={`min-h-[34px] cursor-pointer rounded px-2 text-xs font-medium transition-colors whitespace-nowrap ${
                            config.tisane.preparationMethod === m.id
                              ? 'bg-[#14532D] text-[#FBF9F5]'
                              : 'text-[#57534E] hover:bg-[#EBE6DF]'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="tisane-detail"
                    className="block text-xs font-medium text-[#57534E]"
                  >
                    Précision sur le besoin ou la cure
                  </label>
                  <input
                    id="tisane-detail"
                    type="text"
                    value={config.tisane.customGoalDetail}
                    onChange={(e) =>
                      onUpdateConfig((prev) => ({
                        ...prev,
                        tisane: { ...prev.tisane, customGoalDetail: e.target.value },
                      }))
                    }
                    placeholder="Ex : Cure douce de 21 jours après les repas du soir"
                    className="mt-1.5 w-full rounded border border-[#DFD8CA] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#14532D] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFD8CA] pt-4">
                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#1C1917]">
                    <input
                      type="checkbox"
                      checked={config.tisane.caffeineFreeOnly}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          tisane: { ...prev.tisane, caffeineFreeOnly: e.target.checked },
                        }))
                      }
                      className="h-4 w-4 accent-[#14532D]"
                    />
                    <span>Strictement sans caféine ni théine</span>
                  </label>
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#57534E]">
                    Précautions & profils sensibles à inclure dans le prompt
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {TISANE_PRECAUTIONS.map((item) => {
                      const active = config.tisane.precautions.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => togglePrecaution(item)}
                          className={`min-h-[36px] cursor-pointer rounded border px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'border-[#14532D] bg-[#14532D] text-[#FBF9F5]'
                              : 'border-[#DFD8CA] bg-[#FBF9F5] text-[#57534E] hover:text-[#1C1917]'
                          }`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-5">
              <label
                htmlFor="extra-notes"
                className="block text-xs font-medium text-[#57534E]"
              >
                Consignes complémentaires pour le prompt (optionnel)
              </label>
              <input
                id="extra-notes"
                type="text"
                value={config.extraNotes}
                onChange={(e) =>
                  onUpdateConfig((prev) => ({ ...prev, extraNotes: e.target.value }))
                }
                placeholder={
                  isSpices
                    ? 'Ex : Je dispose uniquement de graines entières à moudre au mortier'
                    : 'Ex : Plantes issues de cueillette sèche en gros morceaux'
                }
                className="mt-1.5 w-full rounded border border-[#DFD8CA] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#14532D] focus:outline-none"
              />
            </div>
          </section>

          {/* 03. Percentage Ratio Workbench */}
          <section className="border border-[#DFD8CA] bg-[#F3EFE6]/55 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFD8CA] pb-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  03. Calculateur de Ratios (%) pour le Bocal
                </h2>
                <p className="mt-0.5 text-xs text-[#57534E]">
                  Ajustez les pourcentages pour obtenir la pesée exacte de votre bocal de{' '}
                  {config.jarWeightGrams} g.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCatalogPicker((v) => !v)}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded border border-[#1C1917] bg-[#FBF9F5] px-3.5 py-1.5 text-xs font-semibold text-[#1C1917] transition-colors hover:bg-[#EBE6DF] whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showCatalogPicker ? 'Fermer le répertoire' : 'Ajouter un ingrédient'}</span>
              </button>
            </div>

            {/* Catalog Picker Drawer */}
            {showCatalogPicker && (
              <div className="mt-4 border border-[#DFD8CA] bg-[#FBF9F5] p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={catalogSearch}
                      onChange={(e) => setCatalogSearch(e.target.value)}
                      placeholder={
                        isSpices
                          ? 'Rechercher une épice, graine, aromate...'
                          : 'Rechercher une plante, fleur, racine...'
                      }
                      className="w-full rounded border border-[#DFD8CA] bg-[#FBF9F5] py-2 pl-9 pr-3 text-sm text-[#1C1917] focus:border-[#14532D] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-3 max-h-56 overflow-y-auto divide-y divide-[#EBE6DF] border-t border-b border-[#EBE6DF]">
                  {filteredCatalog.length > 0 ? (
                    filteredCatalog.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-2.5 pr-1"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#1C1917] truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#57534E] truncate">
                            {item.category} · {item.note} · Conseillé{' '}
                            <span className="font-mono tabular-nums">
                              {item.recommendedRange[0]}–{item.recommendedRange[1]} %
                            </span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddCatalogIngredient(item)}
                          className="min-h-[34px] cursor-pointer rounded border border-[#DFD8CA] bg-[#F3EFE6] px-3 py-1 text-xs font-medium text-[#1C1917] hover:bg-[#EBE6DF] whitespace-nowrap shrink-0"
                        >
                          Ajouter
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="py-4 text-center text-xs text-[#57534E]">
                      Aucun ingrédient disponible pour cette recherche.
                    </p>
                  )}
                </div>

                {/* Custom Ingredient Entry */}
                <form
                  onSubmit={handleAddCustomIngredient}
                  className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center"
                >
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Ou saisir un ingrédient libre..."
                    className="flex-1 rounded border border-[#DFD8CA] bg-[#FBF9F5] px-3 py-2 text-xs text-[#1C1917] focus:border-[#14532D] focus:outline-none"
                  />
                  <select
                    value={customRole}
                    onChange={(e) => setCustomRole(e.target.value as IngredientRole)}
                    aria-label="Rôle de l'ingrédient personnalisé"
                    className="rounded border border-[#DFD8CA] bg-[#FBF9F5] px-2.5 py-2 text-xs text-[#1C1917]"
                  >
                    <option value="base">Base structurante</option>
                    <option value="coeur">Cœur aromatique</option>
                    <option value="tete">Note de tête</option>
                  </select>
                  <button
                    type="submit"
                    className="min-h-[36px] cursor-pointer rounded bg-[#1C1917] px-3.5 py-1.5 text-xs font-medium text-[#FBF9F5] hover:bg-[#332E2A] whitespace-nowrap shrink-0"
                  >
                    Créer
                  </button>
                </form>
              </div>
            )}

            {/* Ingredient Rows */}
            <div className="mt-4 divide-y divide-[#DFD8CA]">
              {ingredients.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-[#57534E]">
                    Aucun ingrédient sélectionné dans votre formule.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowCatalogPicker(true)}
                    className="mt-3 inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded border border-[#14532D] px-4 py-1.5 text-xs font-semibold text-[#14532D] hover:bg-[#14532D] hover:text-[#FBF9F5]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Choisir des ingrédients</span>
                  </button>
                </div>
              ) : (
                ingredients.map((line) => {
                  const grams = calculateGrams(line.percentage, config.jarWeightGrams);
                  return (
                    <div key={line.id} className="py-4 first:pt-2 last:pb-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-baseline gap-2">
                            <span className="font-medium text-sm text-[#1C1917]">
                              {line.name}
                            </span>
                            {line.botanicalOrOrigin && (
                              <span className="text-xs italic text-[#57534E]">
                                {line.botanicalOrOrigin}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-xs text-[#57534E]">
                            <select
                              value={line.role}
                              aria-label={`Rôle pour ${line.name}`}
                              onChange={(e) =>
                                handleIngredientRoleChange(
                                  line.id,
                                  e.target.value as IngredientRole
                                )
                              }
                              className="cursor-pointer bg-transparent text-xs text-[#57534E] underline decoration-[#DFD8CA] underline-offset-2 focus:outline-none"
                            >
                              <option value="base">Base structurante</option>
                              <option value="coeur">Cœur aromatique</option>
                              <option value="tete">Note de tête</option>
                            </select>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums text-[#1C1917]">
                              {formatNumberFr(grams)} g pour ce bocal
                            </span>
                            {PLANT_MONOGRAPHS.some((m) => m.catalogId === line.id) && (
                              <>
                                <span aria-hidden="true">·</span>
                                <button
                                  type="button"
                                  onClick={() => onOpenMonograph(line.id)}
                                  className="cursor-pointer underline decoration-[#DFD8CA] underline-offset-2 hover:text-[#1C1917]"
                                >
                                  Fiche botanique
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="flex items-center rounded border border-[#DFD8CA] bg-[#FBF9F5]">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              step={0.5}
                              aria-label={`Pourcentage pour ${line.name}`}
                              value={line.percentage}
                              onChange={(e) =>
                                handleIngredientPctChange(
                                  line.id,
                                  parseFloat(e.target.value) || 0
                                )
                              }
                              className="w-16 bg-transparent px-2 py-1 text-right font-mono text-sm tabular-nums text-[#1C1917] focus:outline-none"
                            />
                            <span className="pr-2 font-mono text-xs text-[#57534E]">%</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveIngredient(line.id)}
                            aria-label={`Retirer ${line.name}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[#57534E] transition-colors hover:bg-[#EBE6DF] hover:text-[#9A3412]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center gap-3">
                        <input
                          type="range"
                          min={0}
                          max={60}
                          step={1}
                          aria-label={`Curseur pourcentage pour ${line.name}`}
                          value={Math.min(60, line.percentage)}
                          onChange={(e) =>
                            handleIngredientPctChange(line.id, parseFloat(e.target.value))
                          }
                          className={`apothecary-slider w-full ${
                            isSpices ? 'spice-slider' : ''
                          }`}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Sum Bar & Auto-Normalize */}
            {ingredients.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#DFD8CA] pt-4">
                <div className="flex items-center gap-2.5 text-sm">
                  {isBalanced ? (
                    <Check className="h-4 w-4 text-[#14532D]" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-[#9A3412]" aria-hidden="true" />
                  )}
                  <span
                    className={`font-mono font-medium tabular-nums ${
                      isBalanced ? 'text-[#14532D]' : 'text-[#9A3412]'
                    }`}
                  >
                    Total : {formatNumberFr(totalPct)} %
                  </span>
                  {!isBalanced && (
                    <span className="text-xs text-[#57534E]">
                      ({remainingPct > 0 ? `+${formatNumberFr(remainingPct)} % manquants` : `${formatNumberFr(Math.abs(remainingPct))} % en excès`})
                    </span>
                  )}
                </div>

                {!isBalanced && (
                  <button
                    type="button"
                    onClick={onNormalizeTo100}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded bg-[#1C1917] px-3.5 py-1.5 text-xs font-semibold text-[#FBF9F5] transition-colors hover:bg-[#332E2A] whitespace-nowrap shrink-0"
                  >
                    <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Équilibrer à 100 %</span>
                  </button>
                )}
              </div>
            )}

            {/* Active Warnings */}
            {warnings.length > 0 && (
              <div className="mt-5 border border-[#DFD8CA] bg-[#FBF9F5] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#9A3412]">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Points de vigilance relevés ({warnings.length})</span>
                </div>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#57534E]">
                  {warnings.map((w, idx) => (
                    <li key={idx}>• {w}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN: Jar Ledger, Usage Dosage & Prompt Generator */}
        <aside className="space-y-8 lg:col-span-5">
          {/* Jar Weighing Table */}
          <section className="border border-[#DFD8CA] bg-[#FBF9F5] p-6">
            <div className="flex items-baseline justify-between gap-2 border-b border-[#DFD8CA] pb-3">
              <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                Pesée du Bocal
              </h2>
              <span className="font-mono text-xs tabular-nums text-[#57534E]">
                {config.jarWeightGrams} g net
              </span>
            </div>

            {ingredients.length > 0 ? (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#DFD8CA] text-xs font-medium text-[#57534E]">
                      <th className="py-2 pr-3 font-medium">Ingrédient</th>
                      <th className="py-2 px-2 text-right font-medium">Ratio</th>
                      <th className="py-2 pl-2 text-right font-medium">Pesée</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBE6DF]">
                    {ingredients.map((line) => {
                      const g = calculateGrams(line.percentage, config.jarWeightGrams);
                      return (
                        <tr key={line.id}>
                          <td className="py-2.5 pr-3">
                            <p className="font-medium text-[#1C1917]">{line.name}</p>
                            <p className="text-xs text-[#57534E]">{roleLabel(line.role)}</p>
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono text-xs tabular-nums text-[#57534E]">
                            {formatNumberFr(line.percentage)} %
                          </td>
                          <td className="py-2.5 pl-2 text-right font-mono font-medium tabular-nums text-[#1C1917]">
                            {formatNumberFr(g)} g
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-[#1C1917] font-mono text-xs font-semibold tabular-nums text-[#1C1917]">
                      <td className="pt-3 pr-3">Total bocal</td>
                      <td className="pt-3 px-2 text-right">{formatNumberFr(totalPct)} %</td>
                      <td className="pt-3 pl-2 text-right">
                        {formatNumberFr(
                          round1((totalPct / 100) * config.jarWeightGrams)
                        )}{' '}
                        g
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ) : (
              <p className="mt-4 text-sm text-[#57534E]">
                Ajoutez des ingrédients à gauche pour afficher le tableau de pesée du bocal.
              </p>
            )}

            {/* Usage Dosage & Conservation */}
            <dl className="mt-6 space-y-3 border-t border-[#DFD8CA] pt-4 text-xs">
              <div>
                <dt className="font-semibold text-[#1C1917]">Dosage recommandé</dt>
                <dd className="mt-0.5 leading-relaxed text-[#57534E]">
                  {dosageGuide.usageRate}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#1C1917]">Rendement du bocal</dt>
                <dd className="mt-0.5 leading-relaxed text-[#57534E]">
                  {dosageGuide.jarYield}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#1C1917]">Protocole d’emploi</dt>
                <dd className="mt-0.5 leading-relaxed text-[#57534E]">
                  {dosageGuide.preparationProtocol}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#1C1917]">Conservation</dt>
                <dd className="mt-0.5 leading-relaxed text-[#57534E]">
                  {dosageGuide.conservation}
                </dd>
              </div>
            </dl>
          </section>

          {/* Ready-to-Copy Prompt Builder */}
          <section className="border border-[#DFD8CA] bg-[#F3EFE6] p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DFD8CA] pb-3">
              <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                Votre Prompt Prêt à Copier
              </h2>
              <span className="font-mono text-xs tabular-nums text-[#57534E]">
                {generatedPrompt.length} car.
              </span>
            </div>

            {/* Prompt Mode & Style Controls */}
            <div className="mt-4 space-y-3">
              <div>
                <span className="block text-xs font-medium text-[#57534E]">
                  Approche du prompt
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-1 rounded border border-[#DFD8CA] bg-[#FBF9F5] p-1">
                  {(
                    [
                      { id: 'optimiser_formule', label: 'Vérifier mes ratios (%)' },
                      { id: 'creer_depuis_criteres', label: 'Créer de zéro (100 %)' },
                    ] as { id: PromptMode; label: string }[]
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() =>
                        onUpdateConfig((prev) => ({ ...prev, promptMode: mode.id }))
                      }
                      className={`min-h-[36px] cursor-pointer rounded px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap truncate ${
                        config.promptMode === mode.id
                          ? 'bg-[#1C1917] text-[#FBF9F5]'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#57534E]">
                  Format de réponse souhaité
                </span>
                <div className="mt-1.5 grid grid-cols-3 gap-1 rounded border border-[#DFD8CA] bg-[#FBF9F5] p-1">
                  {(
                    [
                      { id: 'complet', label: 'Complet' },
                      { id: 'concis', label: 'Concis' },
                      { id: 'tableau', label: 'Tableau strict' },
                    ] as { id: PromptStyle; label: string }[]
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() =>
                        onUpdateConfig((prev) => ({ ...prev, promptStyle: st.id }))
                      }
                      className={`min-h-[36px] cursor-pointer rounded px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        config.promptStyle === st.id
                          ? isSpices
                            ? 'bg-[#78350F] text-[#FBF9F5]'
                            : 'bg-[#14532D] text-[#FBF9F5]'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Prompt Preview Box */}
            <div className="mt-4">
              <label htmlFor="prompt-output" className="sr-only">
                Texte du prompt généré
              </label>
              <textarea
                id="prompt-output"
                readOnly
                value={generatedPrompt}
                rows={13}
                className="w-full resize-y rounded border border-[#DFD8CA] bg-[#FBF9F5] p-3.5 font-mono text-xs leading-relaxed text-[#1C1917] focus:border-[#14532D] focus:outline-none"
              />
            </div>

            {/* Action Buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onCopyPrompt}
                className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-2 rounded bg-[#14532D] px-4 py-2 text-xs font-semibold text-[#FBF9F5] transition-colors hover:bg-[#0F3F22] whitespace-nowrap"
              >
                {copiedRecently ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Copié dans le presse-papiers</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copier le prompt</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onSaveToNotebook}
                className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded border border-[#1C1917] bg-[#FBF9F5] px-4 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:bg-[#EBE6DF] whitespace-nowrap shrink-0"
              >
                {savedRecently ? (
                  <>
                    <Check className="h-4 w-4 text-[#14532D]" aria-hidden="true" />
                    <span>Enregistré</span>
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
                    <span>Sauvegarder</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadPrompt}
                aria-label="Télécharger le prompt au format Markdown"
                className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded border border-[#DFD8CA] bg-[#FBF9F5] px-3 py-2 text-xs font-medium text-[#57534E] transition-colors hover:text-[#1C1917] whitespace-nowrap shrink-0"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>.md</span>
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
