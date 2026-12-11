import { useEffect, useMemo, useState } from 'react';
import {
  AppTab,
  BlendConfig,
  BlendDomain,
  BlendIngredientLine,
  PlantMonograph,
  PresetFormula,
  SavedBlendEntry,
} from './types';
import { PRESET_FORMULAS } from './data/presets';
import { PLANT_MONOGRAPHS } from './data/monographs';
import {
  detectActiveWarnings,
  generateExpertPrompt,
  normalizeTo100,
} from './utils/promptBuilder';
import { Header } from './components/Header';
import { EncyclopediaView } from './components/EncyclopediaView';
import { StudioWorkbench } from './components/StudioWorkbench';
import { PresetsGallery } from './components/PresetsGallery';
import { NotebookView } from './components/NotebookView';
import { DosageGuide } from './components/DosageGuide';
import { PWAInstallButton, OfflineIndicator } from './components/PWAInstallButton';

const STORAGE_KEY = 'atelier-botanique-carnet-v1';

function createInitialConfig(domain: BlendDomain = 'spices'): BlendConfig {
  const starter =
    PRESET_FORMULAS.find((p) => p.domain === domain) ?? PRESET_FORMULAS[0];

  return {
    domain,
    title: starter.configPatch.title ?? starter.name,
    jarWeightGrams: starter.configPatch.jarWeightGrams ?? 250,
    spice: starter.configPatch.spice ?? {
      dishType: 'Skoudehkaris & riz épicés de Djibouti',
      culinaryTradition: 'Xawaash djiboutien traditionnel',
      cookingMethod: 'Infusion lente dans le riz (Skoudehkaris)',
      heatLevel: 1,
      dietaryNotes: ['Sans sel ajouté'],
      customDishDetail: '',
    },
    tisane: starter.configPatch.tisane ?? {
      wellnessGoal: 'Immunité, Détox & Soutien du Microbiote',
      flavorProfile: 'Épicé doux, gingembre & agrumes',
      timeOfDay: 'Matin à jeun ou petit-déjeuner',
      preparationMethod: 'mixte',
      precautions: [],
      caffeineFreeOnly: true,
      customGoalDetail: '',
    },
    promptStyle: 'complet',
    promptMode: 'optimiser_formule',
    extraNotes: '',
  };
}

function getStarterIngredients(domain: BlendDomain): BlendIngredientLine[] {
  const starter = PRESET_FORMULAS.find((p) => p.domain === domain) ?? PRESET_FORMULAS[0];
  return starter.ingredients.map((item) => ({ ...item }));
}

function loadSavedEntries(): SavedBlendEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('encyclopedie');
  const [selectedMonographId, setSelectedMonographId] = useState<string>(
    PLANT_MONOGRAPHS[0]?.id ?? 'mono-moringa'
  );
  const [config, setConfig] = useState<BlendConfig>(() => createInitialConfig('tisanes'));
  const [ingredients, setIngredients] = useState<BlendIngredientLine[]>(() =>
    getStarterIngredients('tisanes')
  );
  const [savedEntries, setSavedEntries] = useState<SavedBlendEntry[]>(() =>
    loadSavedEntries()
  );

  const [copiedRecently, setCopiedRecently] = useState(false);
  const [savedRecently, setSavedRecently] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedEntries));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [savedEntries]);

  const activeWarnings = useMemo(
    () => detectActiveWarnings(config.domain, ingredients, config),
    [config, ingredients]
  );

  const generatedPrompt = useMemo(
    () => generateExpertPrompt(config, ingredients, activeWarnings),
    [config, ingredients, activeWarnings]
  );

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const copyToClipboard = async (text: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('Fallback copy');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedRecently(true);
    triggerToast('Prompt copié dans le presse-papiers.');
    window.setTimeout(() => setCopiedRecently(false), 2000);
  };

  const handleSwitchDomain = (nextDomain: BlendDomain) => {
    if (nextDomain === config.domain) return;
    const starter = PRESET_FORMULAS.find((p) => p.domain === nextDomain);
    setConfig((prev) => ({
      ...prev,
      domain: nextDomain,
      title: starter?.configPatch.title ?? starter?.name ?? prev.title,
      jarWeightGrams: starter?.configPatch.jarWeightGrams ?? prev.jarWeightGrams,
      spice: starter?.configPatch.spice ?? prev.spice,
      tisane: starter?.configPatch.tisane ?? prev.tisane,
    }));
    setIngredients(getStarterIngredients(nextDomain));
  };

  const handleNormalizeTo100 = () => {
    setIngredients((prev) => normalizeTo100(prev));
    triggerToast('Les ratios ont été équilibrés à 100 %.');
  };

  const handleLoadPreset = (preset: PresetFormula) => {
    setConfig((prev) => ({
      ...prev,
      domain: preset.domain,
      title: preset.configPatch.title ?? preset.name,
      jarWeightGrams: preset.configPatch.jarWeightGrams ?? prev.jarWeightGrams,
      spice: preset.configPatch.spice ?? prev.spice,
      tisane: preset.configPatch.tisane ?? prev.tisane,
    }));
    setIngredients(preset.ingredients.map((i) => ({ ...i })));
    setActiveTab('studio');
    triggerToast(`Modèle « ${preset.name} » chargé dans le Studio.`);
  };

  const handleAddMonographToStudio = (monograph: PlantMonograph) => {
    const suggestedPct = Math.round(
      (monograph.recommendedJarRatio[0] + monograph.recommendedJarRatio[1]) / 2
    );

    const newLine: BlendIngredientLine = {
      id: monograph.catalogId,
      name: monograph.frenchName,
      role: monograph.defaultRole,
      percentage: suggestedPct,
      botanicalOrOrigin: monograph.latinName,
      caution: monograph.precautions,
      flags: monograph.cautionFlags,
    };

    if (config.domain !== monograph.domain) {
      const starter = PRESET_FORMULAS.find((p) => p.domain === monograph.domain);
      const baseLines = starter ? starter.ingredients.map((i) => ({ ...i })) : [];
      const alreadyInBase = baseLines.some((l) => l.id === monograph.catalogId);
      setConfig((prev) => ({
        ...prev,
        domain: monograph.domain,
        title: starter?.configPatch.title ?? starter?.name ?? prev.title,
        jarWeightGrams: starter?.configPatch.jarWeightGrams ?? prev.jarWeightGrams,
        spice: starter?.configPatch.spice ?? prev.spice,
        tisane: starter?.configPatch.tisane ?? prev.tisane,
      }));
      setIngredients(alreadyInBase ? baseLines : [...baseLines, newLine]);
    } else {
      setIngredients((prev) => {
        if (prev.some((l) => l.id === monograph.catalogId)) {
          return prev;
        }
        return [...prev, newLine];
      });
    }

    setActiveTab('studio');
    triggerToast(`« ${monograph.frenchName} » ajouté au calculateur du Studio.`);
  };

  const handleOpenMonograph = (catalogId: string) => {
    const found = PLANT_MONOGRAPHS.find((m) => m.catalogId === catalogId);
    if (found) {
      setSelectedMonographId(found.id);
      setActiveTab('encyclopedie');
    }
  };

  const handleSaveToNotebook = () => {
    const now = new Date().toISOString();
    const newEntry: SavedBlendEntry = {
      id: `blend-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now,
      updatedAt: now,
      favorite: false,
      config: JSON.parse(JSON.stringify(config)),
      ingredients: ingredients.map((i) => ({ ...i })),
      generatedPrompt,
    };
    setSavedEntries((prev) => [newEntry, ...prev]);
    setSavedRecently(true);
    triggerToast('Formule et prompt enregistrés dans Mon Carnet.');
    window.setTimeout(() => setSavedRecently(false), 2000);
  };

  const handleLoadSavedEntry = (entry: SavedBlendEntry) => {
    setConfig(JSON.parse(JSON.stringify(entry.config)));
    setIngredients(entry.ingredients.map((i) => ({ ...i })));
    setActiveTab('studio');
    triggerToast(`« ${entry.config.title || 'Formule'} » ouverte dans le Studio.`);
  };

  const handleDuplicateEntry = (id: string) => {
    const target = savedEntries.find((e) => e.id === id);
    if (!target) return;
    const now = new Date().toISOString();
    const copy: SavedBlendEntry = {
      ...JSON.parse(JSON.stringify(target)),
      id: `blend-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now,
      updatedAt: now,
      favorite: false,
      config: {
        ...target.config,
        title: `${target.config.title || 'Formule'} (copie)`,
      },
    };
    setSavedEntries((prev) => [copy, ...prev]);
    triggerToast('Formule dupliquée dans Mon Carnet.');
  };

  const handleToggleFavorite = (id: string) => {
    setSavedEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, favorite: !e.favorite } : e))
    );
  };

  const handleDeleteEntry = (id: string) => {
    setSavedEntries((prev) => prev.filter((e) => e.id !== id));
    triggerToast('Formule supprimée du carnet.');
  };

  const handleImportEntries = (imported: SavedBlendEntry[]) => {
    setSavedEntries((prev) => {
      const existingIds = new Set(prev.map((e) => e.id));
      const fresh = imported.filter((e) => !existingIds.has(e.id));
      return [...fresh, ...prev];
    });
    triggerToast(`${imported.length} formule(s) importée(s) dans votre carnet.`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF9F5] text-[#1C1917]">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onCopyPrompt={() => copyToClipboard(generatedPrompt)}
        copiedRecently={copiedRecently}
        savedCount={savedEntries.length}
      />

      <main className="flex-1">
        {activeTab === 'encyclopedie' && (
          <EncyclopediaView
            selectedMonographId={selectedMonographId}
            onSelectMonograph={setSelectedMonographId}
            onAddMonographToStudio={handleAddMonographToStudio}
            onLoadPreset={handleLoadPreset}
          />
        )}

        {activeTab === 'studio' && (
          <StudioWorkbench
            config={config}
            ingredients={ingredients}
            generatedPrompt={generatedPrompt}
            onUpdateConfig={setConfig}
            onSwitchDomain={handleSwitchDomain}
            onUpdateIngredients={setIngredients}
            onNormalizeTo100={handleNormalizeTo100}
            onLoadPreset={handleLoadPreset}
            onCopyPrompt={() => copyToClipboard(generatedPrompt)}
            onSaveToNotebook={handleSaveToNotebook}
            copiedRecently={copiedRecently}
            savedRecently={savedRecently}
            onOpenMonograph={handleOpenMonograph}
          />
        )}

        {activeTab === 'formules' && (
          <PresetsGallery onLoadPreset={handleLoadPreset} />
        )}

        {activeTab === 'carnet' && (
          <NotebookView
            entries={savedEntries}
            onLoadEntry={handleLoadSavedEntry}
            onDuplicateEntry={handleDuplicateEntry}
            onToggleFavorite={handleToggleFavorite}
            onDeleteEntry={handleDeleteEntry}
            onImportEntries={handleImportEntries}
            onCopyText={copyToClipboard}
            onGoToStudio={() => setActiveTab('studio')}
          />
        )}

        {activeTab === 'guide' && <DosageGuide />}
      </main>

      <footer className="mt-12 border-t border-[#DFD8CA] bg-[#F3EFE6]/45">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-4 py-6 text-xs text-[#57534E] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-1">
            <p>
              Saveurs Antique · Djibouti &amp; Éthiopie · Modèle encyclopédique Larousse ·
              Sauvegarde locale
            </p>
            <p>
              Les repères d’herboristerie sont informatifs et ne remplacent pas un avis médical.
            </p>
          </div>
          <div className="shrink-0">
            <PWAInstallButton />
          </div>
        </div>
      </footer>

      <OfflineIndicator />

      {/* Subtle Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 border border-[#1C1917] bg-[#1C1917] px-4 py-2.5 text-xs font-medium text-[#FBF9F5] shadow-sm transition-opacity duration-150"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
