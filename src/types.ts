export type BlendDomain = 'spices' | 'tisanes';

export type IngredientRole = 'base' | 'coeur' | 'tete';

export type AppTab = 'encyclopedie' | 'studio' | 'formules' | 'carnet' | 'guide';

export type PromptStyle = 'complet' | 'concis' | 'tableau';

export type PromptMode = 'optimiser_formule' | 'creer_depuis_criteres';

export type BotanicalPort =
  | 'arbres_arbustes'
  | 'plantes_vivaces'
  | 'annuelles_graines'
  | 'rhizomes_fruits';

export interface PlantMonograph {
  id: string;
  catalogId: string;
  domain: BlendDomain;
  frenchName: string;
  latinName: string;
  botanicalFamily: string;
  botanicalPort: BotanicalPort;
  localNames: string;
  habitatOrigin: string;
  partsUsed: string;
  activeConstituents: string[];
  therapeuticProperties: string[];
  traditionalUsesHorn: string;
  galenicPreparations: {
    form: string;
    dosage: string;
    protocol: string;
  }[];
  recommendedJarRatio: [number, number];
  defaultRole: IngredientRole;
  healthFocusTags: string[];
  precautions: string;
  cautionFlags?: string[];
}

export interface CatalogIngredient {
  id: string;
  domain: BlendDomain;
  name: string;
  botanicalOrOrigin: string;
  category: string;
  note: string;
  role: IngredientRole;
  recommendedRange: [number, number];
  caution?: string;
  flags?: string[];
}

export interface BlendIngredientLine {
  id: string;
  name: string;
  role: IngredientRole;
  percentage: number;
  botanicalOrOrigin?: string;
  caution?: string;
  flags?: string[];
  isCustom?: boolean;
}

export interface SpiceConfig {
  dishType: string;
  culinaryTradition: string;
  cookingMethod: string;
  heatLevel: 0 | 1 | 2 | 3 | 4;
  dietaryNotes: string[];
  customDishDetail: string;
}

export interface TisaneConfig {
  wellnessGoal: string;
  flavorProfile: string;
  timeOfDay: string;
  preparationMethod: 'infusion' | 'decoction' | 'mixte';
  precautions: string[];
  caffeineFreeOnly: boolean;
  customGoalDetail: string;
}

export interface BlendConfig {
  domain: BlendDomain;
  title: string;
  jarWeightGrams: number;
  spice: SpiceConfig;
  tisane: TisaneConfig;
  promptStyle: PromptStyle;
  promptMode: PromptMode;
  extraNotes: string;
}

export interface PresetFormula {
  id: string;
  domain: BlendDomain;
  name: string;
  subtitle: string;
  description: string;
  usageRateLabel: string;
  preparationTip: string;
  configPatch: Partial<BlendConfig>;
  ingredients: BlendIngredientLine[];
}

export interface SavedBlendEntry {
  id: string;
  createdAt: string;
  updatedAt: string;
  favorite: boolean;
  config: BlendConfig;
  ingredients: BlendIngredientLine[];
  generatedPrompt: string;
}
