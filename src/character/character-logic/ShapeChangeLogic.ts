import {
  Attribute,
  DieType,
  Skill,
  SkillLinkedAttribute,
  dieTypeToValue,
} from "../../utils/enums";
import {
  AnimalDie,
  AnimalFormDetailType,
} from "../../utils/types/AnimalFormDetailType";
import { Character } from "../../utils/types/Character";
import { getBaseModifier } from "./roll-logic/ModifierLogic";
import { getRoll } from "./roll-logic/RollLogic";

/*
 * Shape Change rules (Savage Worlds p. 134):
 * - The caster keeps their own Smarts, Spirit, and linked skills.
 * - They gain the animal's Agility, Strength, and linked skills.
 * - Vigor is the higher of the caster's or the creature's.
 * - Skills the animal lacks default to d4-2.
 */

export type ShapeChangeRoll = {
  dice: DieType;
  modifier: number;
  fromAnimal: boolean;
};

const ANIMAL_ATTRIBUTES = [Attribute.Agility, Attribute.Strength];

const isAnimalLinked = (skill: Skill) =>
  ANIMAL_ATTRIBUTES.includes(SkillLinkedAttribute[skill]);

const dieValue = (die: DieType, modifier: number) =>
  dieTypeToValue(die) + modifier;

const getAnimalRoll = (
  animalDie: AnimalDie,
  character: Character
): ShapeChangeRoll => ({
  dice: animalDie.die,
  // Wound and fatigue penalties still apply to the caster in animal form
  modifier:
    (animalDie.modifier ?? 0) +
    getBaseModifier(animalDie.die, character, false),
  fromAnimal: true,
});

const getCharacterRoll = (
  rollable: Attribute | Skill,
  character: Character
): ShapeChangeRoll => ({
  ...getRoll(rollable, character),
  fromAnimal: false,
});

const animalVigorIsHigher = (
  form: AnimalFormDetailType,
  character: Character
): boolean => {
  const casterVigor = getRoll(Attribute.Vigor, character, [], true);
  const animalVigor = form.attributes[Attribute.Vigor];
  return (
    dieValue(animalVigor.die, animalVigor.modifier ?? 0) >
    dieValue(casterVigor.dice, casterVigor.modifier)
  );
};

export const getShapeChangeAttribute = (
  attribute: Attribute,
  form: AnimalFormDetailType,
  character: Character
): ShapeChangeRoll => {
  if (ANIMAL_ATTRIBUTES.includes(attribute)) {
    return getAnimalRoll(form.attributes[attribute], character);
  }
  if (attribute === Attribute.Vigor && animalVigorIsHigher(form, character)) {
    return getAnimalRoll(form.attributes[attribute], character);
  }
  return getCharacterRoll(attribute, character);
};

export const getShapeChangeSkills = (
  form: AnimalFormDetailType,
  character: Character
): [Skill, ShapeChangeRoll][] => {
  const animalSkills = (Object.keys(form.skills) as Skill[])
    .filter(isAnimalLinked)
    .map((skill): [Skill, ShapeChangeRoll] => [
      skill,
      getAnimalRoll(form.skills[skill]!, character),
    ]);

  const characterSkills = (Object.keys(character.skills ?? {}) as Skill[])
    .filter((skill) => !isAnimalLinked(skill))
    .map((skill): [Skill, ShapeChangeRoll] => [
      skill,
      getCharacterRoll(skill, character),
    ]);

  return [...animalSkills, ...characterSkills];
};

// The bestiary Toughness is based on the animal's Vigor. If the caster's Vigor
// is higher it is used instead, which raises Toughness accordingly.
export const getShapeChangeToughness = (
  form: AnimalFormDetailType,
  character: Character
): number => {
  if (animalVigorIsHigher(form, character)) {
    return form.toughness;
  }
  const casterVigor = getRoll(Attribute.Vigor, character, [], true);
  const animalVigor = form.attributes[Attribute.Vigor];
  const difference =
    Math.floor(dieValue(casterVigor.dice, casterVigor.modifier) / 2) -
    Math.floor(dieValue(animalVigor.die, animalVigor.modifier ?? 0) / 2);
  return form.toughness + difference;
};

export const formatToughness = (toughness: number, armor: number) =>
  armor > 0 ? `${toughness} (${armor})` : `${toughness}`;
