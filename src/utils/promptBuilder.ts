import { BlendConfig, BlendDomain, BlendIngredientLine, IngredientRole } from '../types';
import { PLANT_MONOGRAPHS } from '../data/monographs';

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function sumPercentages(lines: BlendIngredientLine[]): number {
  return round1(lines.reduce((acc, line) => acc + (Number(line.percentage) || 0), 0));
}

export function calculateGrams(percentage: number, jarWeightGrams: number): number {
  return round1((percentage / 100) * jarWeightGrams);
}

export function normalizeTo100(lines: BlendIngredientLine[]): BlendIngredientLine[] {
  if (lines.length === 0) return lines;
  const total = lines.reduce((acc, l) => acc + Math.max(0, Number(l.percentage) || 0), 0);

  if (total <= 0) {
    const equal = Math.floor((100 / lines.length) * 10) / 10;
    const normalized = lines.map((l) => ({ ...l, percentage: equal }));
    const remainder = round1(100 - sumPercentages(normalized));
    normalized[0].percentage = round1(normalized[0].percentage + remainder);
    return normalized;
  }

  const normalized = lines.map((l) => ({
    ...l,
    percentage: Math.round(((Math.max(0, l.percentage) / total) * 100) * 10) / 10,
  }));

  const currentTotal = sumPercentages(normalized);
  const diff = round1(100 - currentTotal);
  if (diff !== 0) {
    let maxIdx = 0;
    for (let i = 1; i < normalized.length; i++) {
      if (normalized[i].percentage > normalized[maxIdx].percentage) {
        maxIdx = i;
      }
    }
    normalized[maxIdx] = {
      ...normalized[maxIdx],
      percentage: Math.max(0, round1(normalized[maxIdx].percentage + diff)),
    };
  }
  return normalized;
}

export function roleLabel(role: IngredientRole): string {
  switch (role) {
    case 'base':
      return 'Base structurante';
    case 'coeur':
      return 'Cœur aromatique';
    case 'tete':
      return 'Note de tête';
  }
}

export function formatNumberFr(val: number, maxDecimals = 1): string {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(val);
}

export interface DosageSummary {
  usageRate: string;
  preparationProtocol: string;
  jarYield: string;
  conservation: string;
}

export function computeDosageGuide(config: BlendConfig): DosageSummary {
  const jar = Math.max(10, config.jarWeightGrams || 100);

  if (config.domain === 'spices') {
    const isDrink = config.spice.dishType.includes('Shaah') || config.spice.cookingMethod.includes('Shaah');
    const isFish = config.spice.dishType.includes('Poissons');
    const isGrill = config.spice.dishType.includes('Tibs') || config.spice.cookingMethod.includes('grillade');
    const isButter = config.spice.cookingMethod.includes('beurre clarifié');

    let gramsPerKg = 17;
    let rateRange = '15 à 20 g par kg de plat (environ 1,5 à 2 % du poids brut)';
    let prep =
      'Torréfier brièvement les graines entières à sec avant mouture, puis faire revenir doucement dans l’huile ou le Niter Kibbeh avant d’ajouter les liquides.';

    if (isDrink) {
      gramsPerKg = 4;
      rateRange = '3 à 5 g par litre de Shaah (thé épicé) ou cafetière Jebena';
      prep = 'Frémir 3 minutes avec l’eau puis laisser infuser 2 minutes avant de filtrer.';
    } else if (isButter) {
      gramsPerKg = 22;
      rateRange = '20 à 25 g par kg de beurre doux à clarifier';
      prep = 'Infuser à feu très doux pendant 35 minutes dans le beurre fondu puis filtrer.';
    } else if (isFish) {
      gramsPerKg = 14;
      rateRange = '12 à 16 g par kg de poisson entier ou filets (Mer Rouge)';
      prep = 'Mélanger avec huile et citron vert, puis masser le poisson 30 minutes avant cuisson.';
    } else if (isGrill) {
      gramsPerKg = 20;
      rateRange = '18 à 22 g par kg de viande ou légumes saisis';
      prep = 'Enrober juste avant saisie vive au wok ou laisser mariner à sec 45 minutes.';
    }

    const kgCovered = round1(jar / gramsPerKg);
    return {
      usageRate: rateRange,
      preparationProtocol: prep,
      jarYield: isDrink
        ? `Environ ${Math.floor(jar / 4)} litres de Shaah ou Qahwa par bocal de ${jar} g`
        : `Environ ${formatNumberFr(kgCovered, 1)} kg de plats assaisonnés par bocal de ${jar} g`,
      conservation: 'Bocal en verre ambré ou hermétique à l’abri de la chaleur et de la lumière : 6 à 9 mois (moulues) ou 18 mois (entières).',
    };
  }

  // Tisanes
  const method = config.tisane.preparationMethod;
  const gramsPerCup = method === 'decoction' ? 3 : 2.5;
  const cupsCount = Math.floor(jar / gramsPerCup);
  const litersCount = round1(cupsCount * 0.25);

  let prep = 'Infusion à couvert : eau frémissante à 85–90 °C, laisser infuser 7 à 10 minutes avant de filtrer.';
  if (method === 'decoction') {
    prep =
      'Décoction pour racines/écorces : démarrer à froid, porter à frémissement doux 10 minutes puis infuser hors du feu 5 minutes à couvert.';
  } else if (method === 'mixte') {
    prep =
      'Méthode mixte : infuser 10 minutes à couvert à 92–95 °C (ou décocter brièvement les racines avant d’ajouter fleurs et feuilles).';
  }

  return {
    usageRate: `${formatNumberFr(gramsPerCup, 1)} g par tasse de 250 ml (soit 10 à 12 g par litre d’eau)`,
    preparationProtocol: prep,
    jarYield: `Environ ${cupsCount} tasses (${formatNumberFr(litersCount, 1)} L d’infusion) par bocal de ${jar} g`,
    conservation:
      'Bocal hermétique opaque au sec : 9 à 12 mois. Bien secouer le bocal avant chaque prise pour homogénéiser graines et fleurs.',
  };
}

export function detectActiveWarnings(
  domain: BlendDomain,
  ingredients: BlendIngredientLine[],
  config: BlendConfig
): string[] {
  const warnings: string[] = [];

  for (const line of ingredients) {
    if (line.caution) {
      warnings.push(`${line.name} : ${line.caution}`);
    }
    if (domain === 'tisanes' && config.tisane.precautions.length > 0 && line.flags) {
      const pLower = config.tisane.precautions.join(' ').toLowerCase();
      if (line.flags.includes('grossesse') && pLower.includes('enceinte')) {
        warnings.push(
          `Alerte précaution (${line.name}) : plante généralement déconseillée durant la grossesse ou l’allaitement.`
        );
      }
      if (line.flags.includes('hypertension') && pLower.includes('hypertension')) {
        warnings.push(
          `Alerte précaution (${line.name}) : contre-indiquée en cas d’hypertension artérielle.`
        );
      }
      if (line.flags.includes('enfants') && pLower.includes('enfant')) {
        warnings.push(
          `Alerte précaution (${line.name}) : usage à vérifier ou éviter chez l’enfant de moins de 12 ans.`
        );
      }
      if (line.flags.includes('anticoagulant') && pLower.includes('anticoagulant')) {
        warnings.push(
          `Alerte précaution (${line.name}) : risque d’interaction avec un traitement anticoagulant.`
        );
      }
      if (line.flags.includes('reflux') && pLower.includes('reflux')) {
        warnings.push(
          `Alerte précaution (${line.name}) : peut accentuer le reflux gastro-œsophagien.`
        );
      }
    }
    if (domain === 'spices' && config.spice.dietaryNotes.length > 0 && line.flags) {
      const dLower = config.spice.dietaryNotes.join(' ').toLowerCase();
      if (line.flags.includes('sel') && dLower.includes('sans sel')) {
        warnings.push(`Contrainte « Sans sel ajouté » active, mais « ${line.name} » est présent dans la liste.`);
      }
      if (line.flags.includes('piquant') && dLower.includes('sans piment')) {
        warnings.push(`Contrainte « Sans piment fort » active, mais « ${line.name} » est présent dans la liste.`);
      }
      if ((line.flags.includes('ail') || line.flags.includes('oignon')) && dLower.includes('sans ail')) {
        warnings.push(`Contrainte « Sans ail ni oignon » active, mais « ${line.name} » est présent dans la liste.`);
      }
    }
  }

  return Array.from(new Set(warnings));
}

export function generateExpertPrompt(
  config: BlendConfig,
  ingredients: BlendIngredientLine[],
  warnings: string[]
): string {
  const totalPct = sumPercentages(ingredients);
  const jar = Math.max(10, config.jarWeightGrams || 100);
  const dosage = computeDosageGuide(config);

  const heatLabels = [
    '0/4 (Aucun piquant, très doux)',
    '1/4 (Chaleur douce et ronde)',
    '2/4 (Relevé équilibré)',
    '3/4 (Épicé prononcé)',
    '4/4 (Très piquant)',
  ];

  const prepLabels = {
    infusion: 'Infusion douce (feuilles & fleurs)',
    decoction: 'Décoction (racines, graines & écorces)',
    mixte: 'Méthode mixte (infusion + décoction)',
  };

  const formulaLines =
    ingredients.length > 0
      ? ingredients
          .map((l) => {
            const mono = PLANT_MONOGRAPHS.find((m) => m.catalogId === l.id);
            const botanicalMeta = mono ? ` — ${mono.latinName} (${mono.partsUsed})` : '';
            return `- ${l.name} (${roleLabel(l.role)}${botanicalMeta}) : ${formatNumberFr(
              l.percentage
            )} % → ${formatNumberFr(calculateGrams(l.percentage, jar))} g`;
          })
          .join('\n')
      : '- Aucun ingrédient présélectionné (propose la formule complète à 100 %).';

  const includeCurrentFormula =
    config.promptMode === 'optimiser_formule' && ingredients.length > 0;

  if (config.promptStyle === 'concis') {
    if (config.domain === 'spices') {
      return [
        `Agis comme un maître épicier formulateur spécialisé dans les cuisines de Djibouti et d’Éthiopie (Saveurs Antique). Je prépare un bocal de ${jar} g : "${config.title || 'Mélange culinaire sur mesure'}".`,
        ``,
        `Paramètres :`,
        `- Plat ciblé : ${config.spice.dishType}${config.spice.customDishDetail ? ` (${config.spice.customDishDetail})` : ''}`,
        `- Tradition aromatique : ${config.spice.culinaryTradition}`,
        `- Cuisson : ${config.spice.cookingMethod}`,
        `- Piquant : ${heatLabels[config.spice.heatLevel]}`,
        `- Contraintes : ${config.spice.dietaryNotes.length ? config.spice.dietaryNotes.join(', ') : 'Aucune'}`,
        config.extraNotes ? `- Notes : ${config.extraNotes}` : '',
        ``,
        includeCurrentFormula
          ? `Base actuelle (total ${formatNumberFr(totalPct)} % pour ${jar} g) à auditer, affiner et équilibrer à 100 % :\n${formulaLines}`
          : `Propose une composition exacte totalisant strictement 100 % (avec poids en grammes pour un bocal de ${jar} g).`,
        ``,
        `Donne uniquement : 1) le tableau final % + grammes (total = 100 % / ${jar} g), 2) le dosage exact en g par kg de plat et en cuillères, 3) le moment précis d’incorporation à la cuisson et 4) la durée de conservation.`,
      ]
        .filter(Boolean)
        .join('\n');
    }

    return [
      `Agis comme un herboriste formulateur connaissant les plantes de la Corne d’Afrique (Djibouti & Éthiopie). Je prépare un bocal de ${jar} g de tisane santé : "${config.title || 'Tisane botanique sur mesure'}".`,
      ``,
      `Paramètres :`,
      `- Objectif bien-être : ${config.tisane.wellnessGoal}${config.tisane.customGoalDetail ? ` (${config.tisane.customGoalDetail})` : ''}`,
      `- Profil aromatique : ${config.tisane.flavorProfile}`,
      `- Moment de prise : ${config.tisane.timeOfDay}`,
      `- Préparation : ${prepLabels[config.tisane.preparationMethod]}`,
      `- Sans théine/caféine : ${config.tisane.caffeineFreeOnly ? 'Oui (obligatoire)' : 'Indifférent'}`,
      `- Précautions à respecter : ${config.tisane.precautions.length ? config.tisane.precautions.join(', ') : 'Usage adulte standard'}`,
      config.extraNotes ? `- Notes : ${config.extraNotes}` : '',
      ``,
      includeCurrentFormula
        ? `Base botanique actuelle (total ${formatNumberFr(totalPct)} % pour ${jar} g) à vérifier, sécuriser et ajuster à 100 % :\n${formulaLines}`
        : `Propose une synergie de plantes totalisant strictement 100 % avec poids exacts en grammes pour ${jar} g.`,
      ``,
      `Donne uniquement : 1) la formule finale % + grammes (total = 100 % / ${jar} g), 2) le dosage par tasse de 250 ml et par litre, 3) température de l’eau et durée d’infusion/décoction, 4) contre-indications explicites et posologie journalière.`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (config.promptStyle === 'tableau') {
    const rolePrompt =
      config.domain === 'spices'
        ? `Tu es maître épicier formulateur spécialisé en mélanges secs pour bocaux.`
        : `Tu es herboriste formulateur spécialisé en synergies de plantes sèches pour bocaux.`;

    const contextLines =
      config.domain === 'spices'
        ? `Domaine : Épices culinaires | Titre : ${config.title || 'Mélange sur mesure'} | Bocal : ${jar} g | Plat : ${config.spice.dishType} (${config.spice.customDishDetail || 'standard'}) | Profil : ${config.spice.culinaryTradition} | Cuisson : ${config.spice.cookingMethod} | Piquant : ${heatLabels[config.spice.heatLevel]} | Contraintes : ${config.spice.dietaryNotes.join(', ') || 'Aucune'}.`
        : `Domaine : Tisane santé | Titre : ${config.title || 'Tisane sur mesure'} | Bocal : ${jar} g | Objectif : ${config.tisane.wellnessGoal} (${config.tisane.customGoalDetail || 'standard'}) | Goût : ${config.tisane.flavorProfile} | Moment : ${config.tisane.timeOfDay} | Méthode : ${prepLabels[config.tisane.preparationMethod]} | Sans théine : ${config.tisane.caffeineFreeOnly ? 'Oui' : 'Non'} | Précautions : ${config.tisane.precautions.join(', ') || 'Usage adulte standard'}.`;

    return [
      rolePrompt,
      contextLines,
      config.extraNotes ? `Précisions supplémentaires : ${config.extraNotes}` : '',
      ``,
      includeCurrentFormula
        ? `Formule de travail actuelle (total ${formatNumberFr(totalPct)} %) :\n${formulaLines}\n\nValide ou corrige ces ratios pour atteindre exactement 100 % (${jar} g).`
        : `Élabore la formule idéale en respectant strictement la somme de 100 % pour ${jar} g.`,
      ``,
      `Format de réponse exigé (tableaux Markdown stricts) :`,
      `1. Tableau « Composition du bocal (${jar} g) » avec colonnes : Ingrédient | Rôle (Base/Cœur/Tête) | Ratio (%) | Poids exact (g) | Justification.`,
      `2. Ligne de vérification finale : Total = 100 % | ${jar} g.`,
      `3. Tableau « Protocole d’utilisation & Dosage » : ${
        config.domain === 'spices'
          ? 'Dose g/kg de plat | Équivalent cuillères | Température/Moment d’ajout | Conservation.'
          : 'Dose g/tasse (250 ml) | Dose g/litre | Température eau (°C) | Durée (min) | Cures & Précautions.'
      }`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  // Style 'complet' (par défaut)
  if (config.domain === 'spices') {
    return [
      `Rôle : Agis comme un maître épicier et chef formulateur expert des traditions culinaires de Djibouti et d’Éthiopie (Xawaash, Berbéré, Niter Kibbeh, cuisine de la Mer Rouge).`,
      `Objectif : Concevoir et calibrer un mélange d’épices destiné à être préparé en bocal de ${jar} g pour « ${config.title || 'Mélange d’épices Saveurs Antique'} ».`,
      ``,
      `1. Cahier des charges culinaire :`,
      `- Plat cuisiné principal : ${config.spice.dishType}${config.spice.customDishDetail ? ` — précision : ${config.spice.customDishDetail}` : ''}`,
      `- Inspiration & profil aromatique : ${config.spice.culinaryTradition}`,
      `- Méthode de cuisson prévue : ${config.spice.cookingMethod}`,
      `- Intensité piquante souhaitée : ${heatLabels[config.spice.heatLevel]}`,
      `- Contraintes alimentaires / préparation : ${config.spice.dietaryNotes.length ? config.spice.dietaryNotes.join(' ; ') : 'Aucune restriction particulière'}`,
      config.extraNotes ? `- Notes complémentaires : ${config.extraNotes}` : '',
      ``,
      `2. Calibrage du bocal (${jar} g) :`,
      includeCurrentFormula
        ? `Voici ma formule actuelle (somme actuelle : ${formatNumberFr(totalPct)} %) :\n${formulaLines}\nAnalyse l’équilibre entre base, cœur aromatique et notes de tête, signale tout ingrédient surdosé ou manquant, puis propose une version finale ajustée à exactement 100 % (${jar} g).`
        : `Propose une formule originale structurée en 3 strates (Base structurante, Cœur aromatique, Notes de tête) dont la somme des pourcentages est strictement égale à 100 %, avec la conversion exacte en grammes pour un bocal de ${jar} g.`,
      warnings.length ? `\nPoints d’attention déjà relevés à vérifier :\n${warnings.map((w) => `- ${w}`).join('\n')}` : '',
      ``,
      `3. Livrables attendus dans ta réponse :`,
      `- Tableau complet : Ingrédient | Forme (entier/moulu) | Rôle | % | Grammes pour ${jar} g.`,
      `- Vérification mathématique explicite : Total = 100 % = ${jar} g.`,
      `- Guide de dosage précis à l’usage : grammes par kg de plat (repère atelier : ${dosage.usageRate}) et équivalent en cuillères à café / soupe rases.`,
      `- Protocole de fabrication du bocal : ordre de torréfaction à sec éventuelle, mouture, tamisage et durée de conservation optimale.`,
      `- Conseil d’incorporation pendant la cuisson pour éviter de brûler les épices fragiles.`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    `Rôle : Agis comme un herboriste praticien et formulateur expert en phytothérapie traditionnelle et botanique de Djibouti et d’Éthiopie (moringa, karkadé, gingembre, curcuma, plantes digestives et immunitaires).`,
    `Objectif : Concevoir et calibrer une tisane santé en vrac destinée à un bocal de ${jar} g pour « ${config.title || 'Tisane santé Saveurs Antique'} ».`,
    ``,
    `1. Cahier des charges bien-être & sensoriel :`,
    `- Objectif santé principal : ${config.tisane.wellnessGoal}${config.tisane.customGoalDetail ? ` — précision : ${config.tisane.customGoalDetail}` : ''}`,
    `- Profil gustatif recherché : ${config.tisane.flavorProfile}`,
    `- Moment de consommation privilégié : ${config.tisane.timeOfDay}`,
    `- Mode d’extraction : ${prepLabels[config.tisane.preparationMethod]}`,
    `- Exigence sans théine / sans caféine : ${config.tisane.caffeineFreeOnly ? 'Oui, strictement sans caféine ni théine' : 'Non imposé'}`,
    `- Profils sensibles & précautions à contrôler impérativement : ${config.tisane.precautions.length ? config.tisane.precautions.join(' ; ') : 'Usage adulte standard sans pathologie signalée'}`,
    config.extraNotes ? `- Notes complémentaires : ${config.extraNotes}` : '',
    ``,
    `2. Calibrage du bocal (${jar} g) :`,
    includeCurrentFormula
      ? `Voici ma base actuelle (somme actuelle : ${formatNumberFr(totalPct)} %) :\n${formulaLines}\nVérifie la compatibilité des plantes entre elles et avec les précautions mentionnées, ajuste si nécessaire la granulométrie (feuilles vs graines/racines), et fournis la formule définitive équilibrée à exactement 100 % (${jar} g).`
      : `Élabore une synergie équilibrée de 4 à 6 plantes (Base douce, Cœur fonctionnel, Note aromatique de tête) totalisant strictement 100 %, avec la pesée exacte en grammes pour préparer un bocal de ${jar} g.`,
    warnings.length ? `\nAlertes botaniques détectées à traiter en priorité :\n${warnings.map((w) => `- ${w}`).join('\n')}` : '',
    ``,
    `3. Livrables attendus dans ta réponse :`,
    `- Tableau complet : Plante (nom français + nom latin) | Partie utilisée | Rôle | % | Grammes pour ${jar} g.`,
    `- Vérification mathématique explicite : Total = 100 % = ${jar} g.`,
    `- Protocole d’extraction & dosage précis : grammes par tasse de 250 ml et par litre (repère atelier : ${dosage.usageRate}), température exacte de l’eau (°C), durée d’infusion ou de décoction à couvert.`,
    `- Posologie recommandée : nombre de tasses par jour, durée de cure et pause éventuelle.`,
    `- Section Sécurité & Précautions : contre-indications, interactions médicamenteuses connues et conseils d’homogénéisation du bocal avant chaque prise.`,
  ]
    .filter(Boolean)
    .join('\n');
}
