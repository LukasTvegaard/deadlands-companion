import { Attribute, DieType, Rank, Skill } from "../enums";
import { AnimalForm } from "../enums/AnimalForm";

// Bestiary creatures often exceed d12+2 (e.g. d12+9), which DieType cannot
// express, so we store the die and its flat bonus separately.
export type AnimalDie = {
  die: DieType;
  modifier?: number;
};

export type AnimalSpecialAbility = {
  name: string;
  description: string;
};

export interface AnimalFormDetailType {
  key: AnimalForm;
  name: string;
  description: string;
  rank: Rank; // Minimum rank required to take this form with Shape Change
  powerPointCost: number;
  attributes: Record<Attribute, AnimalDie>;
  skills: Partial<Record<Skill, AnimalDie>>;
  pace: number | null; // null = no land movement (e.g. sharks)
  parry: number;
  toughness: number; // Includes armor
  armor: number;
  specialAbilities: AnimalSpecialAbility[];
}
