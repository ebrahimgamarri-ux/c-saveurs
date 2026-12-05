import { useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  CopyPlus,
  Download,
  Search,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { BlendDomain, SavedBlendEntry } from '../types';
import { formatNumberFr, sumPercentages } from '../utils/promptBuilder';

interface NotebookViewProps {
  entries: SavedBlendEntry[];
  onLoadEntry: (entry: SavedBlendEntry) => void;
  onDuplicateEntry: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteEntry: (id: string) => void;
  onImportEntries: (imported: SavedBlendEntry[]) => void;
  onCopyText: (text: string) => void;
  onGoToStudio: () => void;
}

export function NotebookView({
  entries,
  onLoadEntry,
  onDuplicateEntry,
  onToggleFavorite,
  onDeleteEntry,
  onImportEntries,
  onCopyText,
  onGoToStudio,
}: NotebookViewProps) {
  const [filter, setFilter] = useState<'all' | BlendDomain | 'favorites'>('all');
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filter === 'favorites' && !entry.favorite) return false;
      if ((filter === 'spices' || filter === 'tisanes') && entry.config.domain !== filter) {
        return false;
      }
      if (!q) return true;
      return (
        entry.config.title.toLowerCase().includes(q) ||
        entry.ingredients.some((i) => i.name.toLowerCase().includes(q)) ||
        entry.generatedPrompt.toLowerCase().includes(q)
      );
    });
  }, [entries, filter, query]);

  const handleCopyEntryPrompt = (entry: SavedBlendEntry) => {
    onCopyText(entry.generatedPrompt);
    setCopiedId(entry.id);
    window.setTimeout(() => {
      setCopiedId((curr) => (curr === entry.id ? null : curr));
    }, 2000);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(entries, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `carnet-saveurs-antique-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) {
        setImportError('Le fichier sélectionné ne contient pas une liste valide de formules.');
        return;
      }
      const valid = parsed.filter(
        (item): item is SavedBlendEntry =>
          item &&
          typeof item.id === 'string' &&
          item.config &&
          Array.isArray(item.ingredients) &&
          typeof item.generatedPrompt === 'string'
      );
      if (valid.length === 0) {
        setImportError('Aucune formule exploitable trouvée dans ce fichier JSON.');
        return;
      }
      onImportEntries(valid);
    } catch {
      setImportError('Impossible de lire le fichier JSON sélectionné.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const formatDateFr = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#DFD8CA] pb-8">
        <div>
          <p className="text-xs font-medium text-[#57534E]">
            Sauvegarde locale dans votre navigateur · {entries.length}{' '}
            {entries.length > 1 ? 'formules' : 'formule'}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#1C1917] sm:text-5xl">
            Mon Carnet Saveurs Antique
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#57534E]">
            Retrouvez vos mélanges enregistrés, rechargez-les dans le Studio pour recalculer un
            nouveau format de bocal ou copiez directement leur prompt associé.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportJson}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded border border-[#DFD8CA] bg-[#FBF9F5] px-3.5 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#EBE6DF] whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Importer (.json)</span>
          </button>
          {entries.length > 0 && (
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded border border-[#DFD8CA] bg-[#FBF9F5] px-3.5 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#EBE6DF] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exporter (.json)</span>
            </button>
          )}
        </div>
      </div>

      {importError && (
        <div className="mt-4 border border-[#9A3412]/40 bg-[#F3EFE6] px-4 py-3 text-xs text-[#9A3412]">
          {importError}
        </div>
      )}

      {/* Filter & Search */}
      {entries.length > 0 && (
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex flex-wrap rounded-md border border-[#DFD8CA] bg-[#F3EFE6] p-1 self-start">
            {(
              [
                { id: 'all', label: 'Tout le carnet' },
                { id: 'spices', label: 'Épices' },
                { id: 'tisanes', label: 'Tisanes' },
                { id: 'favorites', label: 'Favoris' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[36px] cursor-pointer rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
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
              placeholder="Rechercher dans mon carnet..."
              className="w-full rounded border border-[#DFD8CA] bg-[#FBF9F5] py-2 pl-9 pr-3 text-sm text-[#1C1917] focus:border-[#14532D] focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Empty State */}
      {entries.length === 0 ? (
        <div className="mt-10 border border-[#DFD8CA] bg-[#F3EFE6]/50 p-12 text-center">
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
            Votre carnet est encore vierge
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#57534E]">
            Composez un mélange dans le Studio puis cliquez sur « Sauvegarder » pour conserver
            vos ratios en pourcentage et votre prompt.
          </p>
          <button
            type="button"
            onClick={onGoToStudio}
            className="mt-6 inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded bg-[#14532D] px-5 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#0F3F22]"
          >
            <span>Ouvrir le Studio</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="mt-8 border border-[#DFD8CA] bg-[#F3EFE6]/50 p-10 text-center">
          <p className="text-sm text-[#57534E]">
            Aucune formule enregistrée ne correspond aux filtres actifs.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredEntries.map((entry) => {
            const isSpice = entry.config.domain === 'spices';
            const totalPct = sumPercentages(entry.ingredients);
            const isDeleting = confirmDeleteId === entry.id;

            return (
              <article
                key={entry.id}
                className="flex flex-col justify-between border border-[#DFD8CA] bg-[#FBF9F5] p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs font-medium text-[#57534E]">
                      {isSpice ? 'Épices culinaires' : 'Tisane santé'} · Bocal{' '}
                      <span className="font-mono tabular-nums">
                        {entry.config.jarWeightGrams} g
                      </span>{' '}
                      · {formatDateFr(entry.updatedAt)}
                    </p>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(entry.id)}
                      aria-label={
                        entry.favorite ? 'Retirer des favoris' : 'Marquer en favori'
                      }
                      className="cursor-pointer p-1 text-[#57534E] transition-colors hover:text-[#78350F]"
                    >
                      <Star
                        className="h-4 w-4"
                        fill={entry.favorite ? '#78350F' : 'none'}
                        stroke={entry.favorite ? '#78350F' : 'currentColor'}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#1C1917]">
                    {entry.config.title || 'Formule sans titre'}
                  </h2>

                  <p className="mt-1 text-xs text-[#57534E]">
                    {isSpice
                      ? `${entry.config.spice.dishType} · ${entry.config.spice.culinaryTradition}`
                      : `${entry.config.tisane.wellnessGoal} · ${entry.config.tisane.flavorProfile}`}
                  </p>

                  <div className="mt-4 border-t border-[#EBE6DF] pt-3">
                    <div className="flex items-center justify-between text-xs text-[#57534E]">
                      <span className="font-semibold text-[#1C1917]">
                        Ingrédients ({entry.ingredients.length})
                      </span>
                      <span className="font-mono tabular-nums">
                        Total : {formatNumberFr(totalPct)} %
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">
                      {entry.ingredients.length > 0
                        ? entry.ingredients
                            .map((i) => `${i.name} (${formatNumberFr(i.percentage)} %)`)
                            .join(' · ')
                        : 'Formule basée uniquement sur les critères de prompt.'}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#EBE6DF] pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadEntry(entry)}
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded bg-[#14532D] px-3.5 py-1.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#0F3F22] whitespace-nowrap"
                    >
                      <span>Ouvrir</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyEntryPrompt(entry)}
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded border border-[#DFD8CA] bg-[#F3EFE6] px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#EBE6DF] whitespace-nowrap"
                    >
                      {copiedId === entry.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#14532D]" aria-hidden="true" />
                          <span>Copié</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copier le prompt</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDuplicateEntry(entry.id)}
                      aria-label={`Dupliquer ${entry.config.title}`}
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded border border-[#DFD8CA] bg-[#FBF9F5] px-2.5 py-1.5 text-xs text-[#57534E] hover:text-[#1C1917] whitespace-nowrap"
                    >
                      <CopyPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Dupliquer</span>
                    </button>
                  </div>

                  {isDeleting ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteEntry(entry.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[36px] cursor-pointer rounded bg-[#9A3412] px-3 py-1 text-xs font-semibold text-[#FBF9F5]"
                      >
                        Confirmer
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[36px] cursor-pointer rounded border border-[#DFD8CA] px-2.5 py-1 text-xs text-[#57534E]"
                      >
                        Annuler
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(entry.id)}
                      aria-label={`Supprimer ${entry.config.title}`}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded text-[#57534E] hover:bg-[#EBE6DF] hover:text-[#9A3412]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
