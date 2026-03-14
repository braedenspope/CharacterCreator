// ── Ability Scores ──────────────────────────────────────────────────────────

export interface AbilityScores {
  str: number;
  dex: number;
  con: number;
  int: number;
  wis: number;
  cha: number;
}

export interface AbilityScoreIncrease {
  id: number;
  ability: string;
  increase: number;
}

// ── Races ───────────────────────────────────────────────────────────────────

export interface Race {
  id: number;
  name: string;
  description: string;
  speed: number;
  size: string;
  abilityScoreIncreases: AbilityScoreIncrease[];
  traits: string[];
  languages: string[];
  subraces: Subrace[];
}

export interface Subrace {
  id: number;
  name: string;
  description: string;
  abilityScoreIncreases: AbilityScoreIncrease[];
  traits: string[];
}

// ── Classes ─────────────────────────────────────────────────────────────────

export interface CharacterClass {
  id: number;
  name: string;
  description: string;
  hitDie: number;
  primaryAbility: string;
  savingThrowProficiencies: string[];
  armorProficiencies: string[];
  weaponProficiencies: string[];
  skillChoices: string[];
  numSkillChoices: number;
  subclasses: Subclass[];
  features: ClassFeature[];
}

export interface Subclass {
  id: number;
  name: string;
  description: string;
  features: ClassFeature[];
}

export interface ClassFeature {
  id: number;
  name: string;
  description: string;
  level: number;
}

// ── Backgrounds ─────────────────────────────────────────────────────────────

export interface Background {
  id: number;
  name: string;
  description: string;
  skillProficiencies: string[];
  toolProficiencies: string[];
  languages: string[];
  equipment: string[];
  feature: string;
  featureDescription: string;
}

// ── Spells ──────────────────────────────────────────────────────────────────

export interface Spell {
  id: number;
  name: string;
  level: number;
  school: string;
  castingTime: string;
  range: string;
  components: string;
  duration: string;
  description: string;
  higherLevels: string;
  classes: string[];
  ritual: boolean;
  concentration: boolean;
}

export interface SpellFilter {
  classId?: number;
  level?: number;
  school?: string;
  search?: string;
}

// ── Feats ───────────────────────────────────────────────────────────────────

export interface Feat {
  id: number;
  name: string;
  description: string;
  prerequisite: string;
  abilityScoreIncrease: AbilityScoreIncrease[];
}

// ── Equipment ───────────────────────────────────────────────────────────────

export interface Equipment {
  id: number;
  name: string;
  category: string;
  cost: string;
  weight: number;
  description: string;
  properties: string[];
  damage: string;
  damageType: string;
  armorClass: string;
}

// ── Character CRUD DTOs ─────────────────────────────────────────────────────

export interface CharacterCreate {
  name: string;
  raceId: number;
  subraceId?: number;
  classId: number;
  subclassId?: number;
  backgroundId: number;
  level: number;
  abilityScores: AbilityScores;
  skillProficiencies: string[];
  spellIds: number[];
  featIds: number[];
  equipmentIds: number[];
  hitPoints: number;
  alignment: string;
  personalityTraits: string;
  ideals: string;
  bonds: string;
  flaws: string;
}

export interface CharacterUpdate {
  name?: string;
  level?: number;
  abilityScores?: AbilityScores;
  skillProficiencies?: string[];
  spellIds?: number[];
  featIds?: number[];
  equipmentIds?: number[];
  hitPoints?: number;
  alignment?: string;
  personalityTraits?: string;
  ideals?: string;
  bonds?: string;
  flaws?: string;
}

export interface CharacterResponse {
  id: number;
  userId: string;
  name: string;
  race: Race;
  subrace?: Subrace;
  characterClass: CharacterClass;
  subclass?: Subclass;
  background: Background;
  level: number;
  abilityScores: AbilityScores;
  skillProficiencies: string[];
  spells: Spell[];
  feats: Feat[];
  equipment: Equipment[];
  hitPoints: number;
  alignment: string;
  personalityTraits: string;
  ideals: string;
  bonds: string;
  flaws: string;
  createdAt: string;
  updatedAt: string;
}

// ── Roll20 Export ───────────────────────────────────────────────────────────

export interface Roll20Spell {
  name: string;
  level: number;
  school: string;
  castingTime: string;
  range: string;
  components: string;
  duration: string;
  description: string;
  concentration: boolean;
  ritual: boolean;
}

export interface Roll20Equipment {
  name: string;
  category: string;
  weight: number;
  description: string;
  properties: string[];
  damage: string;
  damageType: string;
}

export interface Roll20Export {
  characterName: string;
  race: string;
  className: string;
  level: number;
  background: string;
  abilityScores: AbilityScores;
  skillProficiencies: string[];
  spells: Roll20Spell[];
  equipment: Roll20Equipment[];
  hitPoints: number;
  alignment: string;
  personalityTraits: string;
  ideals: string;
  bonds: string;
  flaws: string;
}
