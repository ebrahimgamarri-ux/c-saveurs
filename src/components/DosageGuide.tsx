import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';

const SPICE_DOSAGE_ROWS = [
  {
    dish: 'Poissons de la Mer Rouge (grillés ou sauce)',
    ratio: '1,2 – 1,6 %',
    gramsPerKg: '12 – 16 g / kg',
    spoonHint: '1 c. à soupe rase / kg',
    timing: 'Marinade huile & citron 30 min avant grillade',
  },
  {
    dish: 'Skoudehkaris & riz épicés de Djibouti',
    ratio: '1,5 – 2,0 %',
    gramsPerKg: '15 – 20 g / kg',
    spoonHint: '1,5 c. à soupe / kg',
    timing: 'Revenir avec oignons et tomates avant le riz',
  },
  {
    dish: 'Wats mijotés (Doro Wat, Misir Wat, Maraq)',
    ratio: '1,8 – 2,5 %',
    gramsPerKg: '18 – 25 g / kg',
    spoonHint: '1,5 à 2 c. à soupe / kg',
    timing: 'Mijotage doux dans le Niter Kibbeh ou l’huile',
  },
  {
    dish: 'Tibs & viandes saisies aux épices',
    ratio: '1,8 – 2,2 %',
    gramsPerKg: '18 – 22 g / kg',
    spoonHint: '1,5 c. à soupe / kg',
    timing: 'Enrobage juste avant saisie vive au wok',
  },
  {
    dish: 'Niter Kibbeh (Beurre clarifié éthiopien)',
    ratio: '2,0 – 2,5 %',
    gramsPerKg: '20 – 25 g / kg beurre',
    spoonHint: '2 c. à soupe / kg',
    timing: 'Infusion douce 35 min puis filtrage',
  },
  {
    dish: 'Shaah & Qahwa (thé et café épicés)',
    ratio: '0,3 – 0,5 %',
    gramsPerKg: '3 – 5 g / litre',
    spoonHint: '1 c. à café rase / litre',
    timing: 'Frémir 3 min puis infuser 2 min',
  },
];

const TISANE_EXTRACTION_ROWS = [
  {
    part: 'Fleurs & feuilles fines (Karkadé, Moringa, Sureau, Mélisse)',
    method: 'Infusion à couvert',
    cupDose: '2,5 – 3,0 g / 250 ml',
    literDose: '10 – 12 g / L',
    tempTime: '85–90 °C · 7 à 9 min',
  },
  {
    part: 'Graines digestives & microbiote (Fenouil, Anis, Nigelle)',
    method: 'Infusion (graines concassées)',
    cupDose: '2,5 – 3,0 g / 250 ml',
    literDose: '10 – 12 g / L',
    tempTime: '95 °C · 10 min à couvert',
  },
  {
    part: 'Rhizomes & racines (Gingembre, Curcuma, Réglisse)',
    method: 'Décoction douce ou mixte',
    cupDose: '3,0 – 4,0 g / 250 ml',
    literDose: '12 – 15 g / L',
    tempTime: 'Frémissement 8 min + 5 min repos',
  },
  {
    part: 'Cure complète Immunité, Détox & Microbiote',
    method: 'Méthode mixte (graines + feuilles)',
    cupDose: '3,0 g / 250 ml',
    literDose: '12 g / L (cure 21 jours)',
    tempTime: '92–95 °C · 10 min à couvert',
  },
];

const JAR_SCALING_ROWS = [
  {
    jar: '50 g',
    label: 'Bocal découverte / test',
    spiceYield: '2,5 à 3,5 kg de plats',
    tisaneYield: '16 à 20 tasses (~4,5 L)',
  },
  {
    jar: '100 g',
    label: 'Bocal standard cuisine / herboristerie',
    spiceYield: '5 à 6,5 kg de plats',
    tisaneYield: '33 à 40 tasses (~9 L)',
  },
  {
    jar: '250 g',
    label: 'Grand bocal familial (cure 3 semaines)',
    spiceYield: '12 à 16 kg de plats',
    tisaneYield: '83 à 100 tasses (~21 L)',
  },
  {
    jar: '500 g',
    label: 'Bocal réserve Saveurs Antique',
    spiceYield: '25 à 33 kg de plats',
    tisaneYield: '165 à 200 tasses (~42 L)',
  },
];

const GLOSSARY_ENTRIES = [
  {
    term: 'Infusion',
    category: 'Préparation galénique',
    definition:
      'Verser de l’eau frémissante (85–95 °C) sur des fleurs, feuilles ou graines concassées, puis couvrir 7 à 10 min afin de retenir les huiles essentielles volatiles.',
  },
  {
    term: 'Décoction',
    category: 'Préparation galénique',
    definition:
      'Plonger les parties dures (racines, rhizomes de gingembre ou curcuma, écorces) dans l’eau froide, porter à léger frémissement 8 à 10 min puis laisser reposer à couvert.',
  },
  {
    term: 'Macération froide',
    category: 'Préparation galénique',
    definition:
      'Laisser les plantes (notamment le Karkadé ou les plantes à mucilages) tremper dans l’eau à température ambiante ou fraîche pendant 4 à 8 heures sans chauffer.',
  },
  {
    term: 'Adaptogène',
    category: 'Propriété phytothérapeutique',
    definition:
      'Se dit d’une plante (comme le Besobela / Basilic sacré) qui aide l’organisme à s’adapter au stress physique ou nerveux sans provoquer d’excitation.',
  },
  {
    term: 'Carminatif',
    category: 'Propriété digestive',
    definition:
      'Favorise l’expulsion des gaz intestinaux et réduit les ballonnements (ex. fenouil doux, cumin, anis vert, korarima).',
  },
  {
    term: 'Cholérétique',
    category: 'Propriété hépatique',
    definition:
      'Stimule la production de bile par le foie pour faciliter la digestion des graisses et soutenir la détoxification (ex. curcuma, pissenlit).',
  },
  {
    term: 'Dépuratif',
    category: 'Propriété métabolique',
    definition:
      'Soutient les organes d’élimination (foie, reins) pour drainer les déchets métaboliques lors de cures saisonnières (ex. ortie, pissenlit, hibiscus).',
  },
  {
    term: 'Mucilages',
    category: 'Constituant actif',
    definition:
      'Polysaccharides végétaux qui gonflent au contact de l’eau en formant un gel doux protecteur des muqueuses digestives et respiratoires (ex. fenugrec, hibiscus).',
  },
  {
    term: 'Prébiotique (Soutien du microbiote)',
    category: 'Action intestinale',
    definition:
      'Fibres solubles (inuline du pissenlit, pectines du cynorrhodon, galactomannanes du fenugrec) et polyphénols nourrissant sélectivement la flore intestinale bénéfique.',
  },
  {
    term: 'Immunomodulateur',
    category: 'Action immunitaire',
    definition:
      'Aide à équilibrer et soutenir la réponse des défenses naturelles de l’organisme (ex. moringa, nigelle noire, sureau, thym).',
  },
];

export function DosageGuide() {
  const [glossaryQuery, setGlossaryQuery] = useState('');

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return GLOSSARY_ENTRIES;
    return GLOSSARY_ENTRIES.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q)
    );
  }, [glossaryQuery]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <section className="border-b border-[#DFD8CA] pb-8">
        <p className="text-xs font-medium text-[#57534E]">
          Saveurs Antique · Djibouti &amp; Éthiopie · Glossaire &amp; Référentiel pondéral
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-[#1C1917] sm:text-5xl">
          Glossaire Botanique &amp; Guide des Dosages
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#57534E]">
          Repères de pesée pour les cuisines de Djibouti et d’Éthiopie, protocoles d’extraction
          et lexique des termes de phytothérapie et galénique.
        </p>
      </section>

      {/* Table 1: Spice Dosages */}
      <section className="mt-10 border border-[#DFD8CA] bg-[#FBF9F5] p-6">
        <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
          01. Dosages Culinaires selon le Plat Cuisiné
        </h2>
        <p className="mt-1 text-sm text-[#57534E]">
          Pour un assaisonnement juste, le ratio d’épices sèches se calcule par rapport au poids
          brut du plat (viande, poisson ou légumes parés).
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#DFD8CA] text-xs font-medium text-[#57534E]">
                <th className="py-2.5 pr-4">Type de plat</th>
                <th className="py-2.5 px-3 text-right">Ratio plat</th>
                <th className="py-2.5 px-3 text-right">Pesée exacte</th>
                <th className="py-2.5 px-3">Repère cuillère</th>
                <th className="py-2.5 pl-3">Moment d’incorporation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBE6DF]">
              {SPICE_DOSAGE_ROWS.map((row) => (
                <tr key={row.dish}>
                  <td className="py-3 pr-4 font-medium text-[#1C1917]">{row.dish}</td>
                  <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-[#78350F]">
                    {row.ratio}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-[#1C1917]">
                    {row.gramsPerKg}
                  </td>
                  <td className="py-3 px-3 text-xs text-[#57534E]">{row.spoonHint}</td>
                  <td className="py-3 pl-3 text-xs text-[#57534E]">{row.timing}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Table 2: Tisane Extraction */}
      <section className="mt-8 border border-[#DFD8CA] bg-[#FBF9F5] p-6">
        <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
          02. Protocoles d’Extraction des Tisanes Santé
        </h2>
        <p className="mt-1 text-sm text-[#57534E]">
          Couvrir systématiquement la tasse ou la théière durant l’extraction afin de retenir les
          huiles essentielles volatiles des plantes.
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#DFD8CA] text-xs font-medium text-[#57534E]">
                <th className="py-2.5 pr-4">Partie de plante</th>
                <th className="py-2.5 px-3">Méthode</th>
                <th className="py-2.5 px-3 text-right">Par tasse (250 ml)</th>
                <th className="py-2.5 px-3 text-right">Par litre</th>
                <th className="py-2.5 pl-3">Température &amp; durée</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBE6DF]">
              {TISANE_EXTRACTION_ROWS.map((row) => (
                <tr key={row.part}>
                  <td className="py-3 pr-4 font-medium text-[#1C1917]">{row.part}</td>
                  <td className="py-3 px-3 text-xs text-[#57534E]">{row.method}</td>
                  <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-[#14532D]">
                    {row.cupDose}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-[#1C1917]">
                    {row.literDose}
                  </td>
                  <td className="py-3 pl-3 font-mono text-xs tabular-nums text-[#57534E]">
                    {row.tempTime}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Table 3 & Rules */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section className="border border-[#DFD8CA] bg-[#FBF9F5] p-6 lg:col-span-7">
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
            03. Rendement selon la Taille du Bocal
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#DFD8CA] text-xs font-medium text-[#57534E]">
                  <th className="py-2 pr-3">Bocal</th>
                  <th className="py-2 px-3">Usage typique</th>
                  <th className="py-2 px-3">Épices</th>
                  <th className="py-2 pl-3">Tisanes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBE6DF]">
                {JAR_SCALING_ROWS.map((row) => (
                  <tr key={row.jar}>
                    <td className="py-3 pr-3 font-mono font-semibold tabular-nums text-[#1C1917]">
                      {row.jar}
                    </td>
                    <td className="py-3 px-3 text-xs text-[#57534E]">{row.label}</td>
                    <td className="py-3 px-3 font-mono text-xs tabular-nums text-[#78350F]">
                      {row.spiceYield}
                    </td>
                    <td className="py-3 pl-3 font-mono text-xs tabular-nums text-[#14532D]">
                      {row.tisaneYield}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="border border-[#DFD8CA] bg-[#F3EFE6]/60 p-6 lg:col-span-5">
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
            04. Règles d’Atelier &amp; Sécurité
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#57534E]">
            <li>
              <strong className="font-semibold text-[#1C1917]">Homogénéisation :</strong>{' '}
              les graines denses (fenouil, anis, coriandre) tombent au fond du bocal. Mélangez
              délicatement le bocal avant chaque prélèvement.
            </li>
            <li>
              <strong className="font-semibold text-[#1C1917]">Architecture 3 strates :</strong>{' '}
              équilibrez vos formules autour d’une Base (45–60 %), d’un Cœur aromatique (25–40 %)
              et de Notes de tête puissantes (5–15 %).
            </li>
            <li>
              <strong className="font-semibold text-[#1C1917]">Précautions santé :</strong>{' '}
              indiquez toujours dans vos prompts les situations particulières (grossesse,
              hypertension, traitements anticoagulants) pour vérifier chaque plante.
            </li>
          </ul>
        </section>
      </div>

      {/* 05. Glossaire Botanique & Phytothérapeutique */}
      <section className="mt-8 border border-[#DFD8CA] bg-[#FBF9F5] p-6">
        <div className="flex flex-col gap-4 border-b border-[#DFD8CA] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
              05. Glossaire Botanique &amp; Phytothérapeutique
            </h2>
            <p className="mt-1 text-sm text-[#57534E]">
              Définitions des formes de préparation et propriétés thérapeutiques inspirées de
              l’encyclopédie Larousse.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={glossaryQuery}
              onChange={(e) => setGlossaryQuery(e.target.value)}
              placeholder="Filtrer le glossaire..."
              className="w-full rounded border border-[#DFD8CA] bg-[#FBF9F5] py-2 pl-9 pr-3 text-xs text-[#1C1917] focus:border-[#14532D] focus:outline-none"
            />
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredGlossary.map((entry) => (
            <div key={entry.term} className="border-b border-[#EBE6DF] pb-4">
              <dt className="flex items-baseline justify-between gap-2">
                <span className="font-serif text-xl font-semibold text-[#1C1917]">
                  {entry.term}
                </span>
                <span className="text-xs text-[#57534E]">{entry.category}</span>
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                {entry.definition}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
